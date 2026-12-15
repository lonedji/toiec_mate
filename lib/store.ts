"use client";

import { useSyncExternalStore } from "react";
import { questions as builtin } from "./questions";
import type { Attempt, Question } from "./types";

const ATTEMPTS_KEY = "toeic-mate-attempts";
const BANK_KEY = "toeic-mate-bank";

export type Store = {
  attempts: Attempt[];
  /** 기본 문제 + 스캔한 문제 + AI 문제 */
  questions: Question[];
  byId: Map<string, Question>;
  /** 이 스냅샷을 읽은 시각. 렌더 중에 시계를 읽지 않기 위해 보관합니다. */
  loadedAt: number;
};

// 휴대폰에서 http://192.168.x.x 로 접속하면 crypto.randomUUID가 없습니다.
export const newId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

function readArray(key: string): unknown[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** 이전 버전 기록은 questionId가 숫자이고 source가 없습니다. */
function normalizeAttempt(raw: unknown): Attempt | null {
  if (typeof raw !== "object" || raw === null) return null;
  const a = raw as Omit<Attempt, "questionId"> & {
    questionId: string | number;
  };
  if (typeof a.correct !== "boolean" || Number.isNaN(Date.parse(a.createdAt)))
    return null;
  return {
    ...a,
    questionId:
      typeof a.questionId === "number"
        ? `builtin-${a.questionId}`
        : a.questionId,
    source: a.source ?? "app",
  };
}

function read(): Store {
  const questions = [...builtin, ...(readArray(BANK_KEY) as Question[])];
  return {
    attempts: readArray(ATTEMPTS_KEY)
      .map(normalizeAttempt)
      .filter((a) => a !== null),
    questions,
    byId: new Map(questions.map((q) => [q.id, q])),
    loadedAt: Date.now(),
  };
}

let cache: Store | null = null;
const listeners = new Set<() => void>();

function refresh() {
  cache = null;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", refresh);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", refresh);
  };
}

export const getStore = (): Store => (cache ??= read());

/** 서버 렌더링과 첫 hydration 동안에는 null입니다. */
export const useStore = () =>
  useSyncExternalStore<Store | null>(subscribe, getStore, () => null);

export type Records = { questions: Question[]; attempts: Attempt[] };

/** 이 기기에 저장된 사용자 문제(기본 문제 제외)와 기록 */
export function localRecords(): Records {
  return {
    questions: readArray(BANK_KEY) as Question[],
    attempts: readArray(ATTEMPTS_KEY)
      .map(normalizeAttempt)
      .filter((a) => a !== null),
  };
}

/** 계정에서 받아 온 기록 중 이 기기에 없는 것만 더합니다. */
export function mergeRecords(remote: Records) {
  const local = localRecords();
  const haveQ = new Set(local.questions.map((q) => q.id));
  const haveA = new Set(local.attempts.map((a) => a.id));
  const questions = remote.questions.filter((q) => !haveQ.has(q.id));
  const attempts = remote.attempts.filter((a) => !haveA.has(a.id));
  if (!questions.length && !attempts.length) return;
  // 계정에 이미 있는 기록이므로 다시 올리지 않습니다.
  write({ questions, attempts });
}

/** 다른 계정으로 바꾸거나 로그아웃할 때 이 기기의 기록을 지웁니다. */
export function clearRecords() {
  localStorage.removeItem(BANK_KEY);
  localStorage.removeItem(ATTEMPTS_KEY);
  refresh();
}

let onSaved: ((added: Records) => void) | null = null;
/** 새로 저장한 기록을 계정에도 올리도록 sync.ts가 등록합니다. */
export const setOnSaved = (fn: typeof onSaved) => {
  onSaved = fn;
};

/** 문제와 기록은 함께 저장되거나 함께 실패합니다. 실패하면 예외를 던집니다. */
export function save(add: { questions?: Question[]; attempts?: Attempt[] }) {
  write(add);
  onSaved?.({ questions: add.questions ?? [], attempts: add.attempts ?? [] });
}

function write(add: { questions?: Question[]; attempts?: Attempt[] }) {
  const oldBank = localStorage.getItem(BANK_KEY);
  try {
    if (add.questions?.length) {
      localStorage.setItem(
        BANK_KEY,
        JSON.stringify([...readArray(BANK_KEY), ...add.questions])
      );
    }
    if (add.attempts?.length) {
      localStorage.setItem(
        ATTEMPTS_KEY,
        JSON.stringify([...readArray(ATTEMPTS_KEY), ...add.attempts])
      );
    }
  } catch {
    if (oldBank === null) localStorage.removeItem(BANK_KEY);
    else localStorage.setItem(BANK_KEY, oldBank);
    throw new Error("브라우저 저장 공간이 부족해 저장하지 못했습니다.");
  } finally {
    refresh();
  }
}
