"use client";

import { useSyncExternalStore } from "react";
import { isDue, isMastered, startOfDay, type WordProgress } from "./srs";
import { WORDS } from "./words";

/**
 * 단어 학습 기록 저장소. 지금은 localStorage에 둡니다.
 *
 * Supabase로 옮길 때: WordProgress 한 개가 (user_id, word_id) 를 키로 하는 행 하나입니다.
 * 서버와 합칠 때는 updatedAt이 더 최근인 쪽을 남기면 됩니다 (mergeProgress).
 */

const PROGRESS_KEY = "toeic-mate-vocab-progress";
const SETTINGS_KEY = "toeic-mate-vocab-settings";

export const NEW_PER_DAY_OPTIONS = [5, 10, 20, 30] as const;

export type VocabSettings = {
  /** 하루에 새로 배울 단어 수 */
  newPerDay: number;
};

const DEFAULT_SETTINGS: VocabSettings = { newPerDay: 10 };

export type VocabStore = {
  progress: Map<string, WordProgress>;
  settings: VocabSettings;
  /** 이 스냅샷을 읽은 시각. 렌더 중에 시계를 읽지 않기 위해 보관합니다. */
  loadedAt: number;
};

function isProgress(raw: unknown): raw is WordProgress {
  if (typeof raw !== "object" || raw === null) return false;
  const p = raw as Partial<WordProgress>;
  return (
    typeof p.wordId === "string" &&
    (p.state === "learning" || p.state === "review") &&
    typeof p.intervalDays === "number" &&
    typeof p.ease === "number" &&
    typeof p.due === "string" &&
    !Number.isNaN(Date.parse(p.due))
  );
}

function readProgress(): Map<string, WordProgress> {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(PROGRESS_KEY) ?? "[]"
    );
    const list = Array.isArray(parsed) ? parsed.filter(isProgress) : [];
    return new Map(list.map((p) => [p.wordId, p]));
  } catch {
    return new Map();
  }
}

function readSettings(): VocabSettings {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
    const newPerDay = Number(parsed?.newPerDay);
    return {
      newPerDay:
        Number.isInteger(newPerDay) && newPerDay > 0
          ? newPerDay
          : DEFAULT_SETTINGS.newPerDay,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

let cache: VocabStore | null = null;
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

export const getVocabStore = (): VocabStore =>
  (cache ??= {
    progress: readProgress(),
    settings: readSettings(),
    loadedAt: Date.now(),
  });

/** 서버 렌더링과 첫 hydration 동안에는 null입니다. */
export const useVocabStore = () =>
  useSyncExternalStore<VocabStore | null>(subscribe, getVocabStore, () => null);

/** updatedAt이 더 최근인 기록을 남깁니다. 서버 기록과 합칠 때도 씁니다. */
export function mergeProgress(
  base: Map<string, WordProgress>,
  incoming: WordProgress[]
): Map<string, WordProgress> {
  const merged = new Map(base);
  for (const p of incoming) {
    const old = merged.get(p.wordId);
    if (!old || Date.parse(p.updatedAt) >= Date.parse(old.updatedAt))
      merged.set(p.wordId, p);
  }
  return merged;
}

/** 실패하면 예외를 던집니다. */
export function saveProgress(records: WordProgress[]) {
  const merged = mergeProgress(readProgress(), records);
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...merged.values()]));
  } catch {
    throw new Error("저장 공간이 부족해 학습 기록을 저장하지 못했습니다.");
  } finally {
    refresh();
  }
}

export function saveSettings(settings: VocabSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  refresh();
}

export type VocabSummary = {
  /** 지금 복습할 단어 (learning 포함) */
  due: WordProgress[];
  /** 오늘 더 배울 수 있는 새 단어 */
  fresh: typeof WORDS;
  newToday: number;
  learned: number;
  mastered: number;
};

/** 오늘 학습할 목록. 새 단어는 단어장 순서(Day 1부터)대로 냅니다. */
export function summarize(store: VocabStore): VocabSummary {
  const { progress, settings, loadedAt } = store;
  const today = startOfDay(loadedAt);
  const known = WORDS.filter((w) => progress.has(w.id)).map(
    (w) => progress.get(w.id)!
  );
  const newToday = known.filter(
    (p) => Date.parse(p.firstSeenAt) >= today
  ).length;
  const room = Math.max(0, settings.newPerDay - newToday);
  return {
    due: known
      .filter((p) => isDue(p, loadedAt))
      .sort((a, b) => Date.parse(a.due) - Date.parse(b.due)),
    fresh: WORDS.filter((w) => !progress.has(w.id)).slice(0, room),
    newToday,
    learned: known.length,
    mastered: known.filter(isMastered).length,
  };
}
