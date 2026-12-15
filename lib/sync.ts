"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import {
  clearRecords,
  localRecords,
  mergeRecords,
  setOnSaved,
  type Records,
} from "./store";
import { getSupabase } from "./supabase";
import type { Attempt, Question, TypeId } from "./types";

// 기록은 먼저 이 기기(localStorage)에 저장하고, 로그인 상태면 계정(Supabase)에도 올립니다.
// 인터넷이 끊겨 못 올린 기록은 다음 동기화 때 id를 비교해 다시 올립니다.

/** 이 기기의 기록이 어느 계정 것인지. 다른 계정이 로그인하면 섞이지 않게 지웁니다. */
const OWNER_KEY = "toeic-mate-owner";
const PAGE = 1000;

type QuestionRow = {
  id: string;
  type: string;
  sentence: string;
  choices: string[];
  answer: number;
  explanation: string;
  translation: string;
  source: "scan" | "ai";
};

type AttemptRow = {
  id: string;
  question_id: string;
  selected: number | null;
  correct: boolean;
  source: "scan" | "app";
  mistake: string | null;
  created_at: string;
};

const toQuestionRow = (q: Question): QuestionRow => ({
  id: q.id,
  type: q.type,
  sentence: q.sentence,
  choices: q.choices,
  answer: q.answer,
  explanation: q.explanation,
  translation: q.translation,
  source: q.source === "scan" ? "scan" : "ai",
});

const fromQuestionRow = (r: QuestionRow): Question => ({
  ...r,
  type: r.type as TypeId,
});

const toAttemptRow = (a: Attempt): AttemptRow => ({
  id: a.id,
  question_id: a.questionId,
  selected: a.selected,
  correct: a.correct,
  source: a.source,
  mistake: a.mistake ?? null,
  created_at: a.createdAt,
});

const fromAttemptRow = (r: AttemptRow): Attempt => ({
  id: r.id,
  questionId: r.question_id,
  selected: r.selected,
  correct: r.correct,
  source: r.source,
  createdAt: r.created_at,
  ...(r.mistake !== null && { mistake: r.mistake }),
});

async function fetchAll<T>(
  supabase: SupabaseClient,
  table: string,
  columns: string
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data as T[]));
    if (data.length < PAGE) return rows;
  }
}

async function push(supabase: SupabaseClient, records: Records) {
  // 기본 문제는 앱에 들어 있으므로 올리지 않습니다.
  const questions = records.questions
    .filter((q) => q.source !== "builtin")
    .map(toQuestionRow);
  const attempts = records.attempts.map(toAttemptRow);
  await upload(supabase, "user_questions", questions);
  await upload(supabase, "attempts", attempts);
}

async function upload(
  supabase: SupabaseClient,
  table: string,
  rows: (QuestionRow | AttemptRow)[]
) {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await supabase
      .from(table)
      .upsert(rows.slice(i, i + 500), {
        onConflict: "user_id,id",
        ignoreDuplicates: true,
      });
    if (error) throw error;
  }
}

type Status = { state: "idle" | "syncing" | "error"; at: number | null };
let status: Status = { state: "idle", at: null };
const listeners = new Set<() => void>();
const setStatus = (next: Status) => {
  status = next;
  listeners.forEach((l) => l());
};

export const useSyncStatus = () =>
  useSyncExternalStore<Status>(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => status,
    () => status
  );

let running: Promise<void> | null = null;

/** 계정의 기록을 받아 오고, 이 기기에만 있는 기록을 올립니다. 실패하면 예외를 던집니다. */
export function syncAccount(userId: string): Promise<void> {
  return (running ??= run(userId).finally(() => (running = null)));
}

async function run(userId: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner && owner !== userId) clearRecords();
  localStorage.setItem(OWNER_KEY, userId);

  setStatus({ ...status, state: "syncing" });
  try {
    const [questions, attempts] = await Promise.all([
      fetchAll<QuestionRow>(
        supabase,
        "user_questions",
        "id,type,sentence,choices,answer,explanation,translation,source"
      ),
      fetchAll<AttemptRow>(
        supabase,
        "attempts",
        "id,question_id,selected,correct,source,mistake,created_at"
      ),
    ]);
    const haveQ = new Set(questions.map((q) => q.id));
    const haveA = new Set(attempts.map((a) => a.id));
    const local = localRecords();
    await push(supabase, {
      questions: local.questions.filter((q) => !haveQ.has(q.id)),
      attempts: local.attempts.filter((a) => !haveA.has(a.id)),
    });
    mergeRecords({
      questions: questions.map(fromQuestionRow),
      attempts: attempts.map(fromAttemptRow),
    });
    setStatus({ state: "idle", at: Date.now() });
  } catch (e) {
    setStatus({ ...status, state: "error" });
    throw e;
  }
}

/** 새로 저장한 기록을 바로 올립니다. 실패해도 다음 동기화 때 다시 올라갑니다. */
export function startAutoUpload() {
  setOnSaved((added) => {
    const supabase = getSupabase();
    if (!supabase || !localStorage.getItem(OWNER_KEY)) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user.id !== localStorage.getItem(OWNER_KEY)) return;
      push(supabase, added).catch(() => setStatus({ ...status, state: "error" }));
    });
  });
}

/** 못 올린 기록을 먼저 올린 뒤 로그아웃하고, 이 기기의 기록을 지웁니다. */
export async function signOutAndClear(userId: string) {
  try {
    await syncAccount(userId);
  } catch {
    throw new Error(
      "아직 계정에 올리지 못한 기록이 있습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요."
    );
  }
  await getSupabase()?.auth.signOut();
  localStorage.removeItem(OWNER_KEY);
  clearRecords();
}
