/**
 * 단어 암기용 간격 반복(SM-2를 단순화한 방식).
 *
 * - 처음 보는 단어와 틀린 단어는 "learning" 상태로, 같은 학습 중에 다시 나옵니다.
 * - 익힌 단어는 "review" 상태가 되고, 맞힐 때마다 복습 간격이 늘어납니다.
 * - 복습 날짜는 그날 0시(기기 시간대) 기준으로 잡아, 하루 중 언제 공부해도 같은 날 복습이 뜹니다.
 *
 * 이 파일은 순수 함수만 둡니다. 저장은 lib/vocab/store.ts 가 맡습니다.
 */

export type Grade = "again" | "hard" | "good";

export type CardState = "learning" | "review";

/**
 * 단어 하나의 학습 상태. 한 행 = 한 단어이고, 그대로 DB 행으로 옮길 수 있게 평평하게 둡니다.
 * 시각은 모두 ISO 문자열입니다.
 */
export type WordProgress = {
  wordId: string;
  state: CardState;
  /** learning 상태에서 현재 단계 (LEARNING_STEPS_MIN 의 인덱스) */
  step: number;
  /** review 상태의 복습 간격(일). learning 이면 졸업 후 쓸 간격 */
  intervalDays: number;
  /** 간격을 늘리는 배수 */
  ease: number;
  /** 다음에 보여 줄 시각 */
  due: string;
  /** 맞힌 횟수 (good/hard) */
  reps: number;
  /** review 상태에서 틀린 횟수 */
  lapses: number;
  /** 처음 학습한 시각. 하루 새 단어 수를 셀 때 씁니다. */
  firstSeenAt: string;
  lastReviewedAt: string;
  /** 서버와 합칠 때 최신 기록을 고르는 기준 */
  updatedAt: string;
};

/** learning 단계 간격(분) */
export const LEARNING_STEPS_MIN = [1, 10];
export const START_EASE = 2.5;
export const MIN_EASE = 1.3;
export const MAX_INTERVAL_DAYS = 365;
/** 처음 본 단어를 바로 "알아요" 하면 이 간격으로 졸업합니다. */
export const KNOWN_ON_FIRST_SIGHT_DAYS = 4;
/** 이 간격 이상이면 "익힌 단어"로 셉니다. */
export const MASTERED_DAYS = 21;

const MINUTE = 60_000;

/** 기기 시간대의 그날 0시 */
export function startOfDay(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** 0시 기준으로 n일 뒤. 서머타임이 있어도 날짜가 밀리지 않게 Date로 더합니다. */
function addDays(t: number, n: number): number {
  const d = new Date(startOfDay(t));
  d.setDate(d.getDate() + n);
  return d.getTime();
}

const clampInterval = (days: number) =>
  Math.min(MAX_INTERVAL_DAYS, Math.max(1, Math.round(days)));

/** 다음 학습 상태를 계산합니다. prev가 없으면 처음 보는 단어입니다. */
export function schedule(
  wordId: string,
  prev: WordProgress | undefined,
  grade: Grade,
  now: number
): WordProgress {
  const iso = new Date(now).toISOString();
  const base: WordProgress = prev ?? {
    wordId,
    state: "learning",
    step: 0,
    intervalDays: 1,
    ease: START_EASE,
    due: iso,
    reps: 0,
    lapses: 0,
    firstSeenAt: iso,
    lastReviewedAt: iso,
    updatedAt: iso,
  };
  const next: WordProgress = {
    ...base,
    reps: grade === "again" ? base.reps : base.reps + 1,
    lastReviewedAt: iso,
    updatedAt: iso,
  };

  const learnAt = (step: number): WordProgress => ({
    ...next,
    state: "learning",
    step,
    due: new Date(now + LEARNING_STEPS_MIN[step] * MINUTE).toISOString(),
  });
  const reviewIn = (days: number): WordProgress => {
    const intervalDays = clampInterval(days);
    return {
      ...next,
      state: "review",
      step: 0,
      intervalDays,
      due: new Date(addDays(now, intervalDays)).toISOString(),
    };
  };

  if (base.state === "learning") {
    if (grade === "again") return learnAt(0);
    if (grade === "hard") return learnAt(base.step);
    // 처음 보자마자 안다고 한 단어는 learning 단계를 건너뜁니다.
    if (!prev) return reviewIn(KNOWN_ON_FIRST_SIGHT_DAYS);
    if (base.step + 1 < LEARNING_STEPS_MIN.length) return learnAt(base.step + 1);
    return reviewIn(base.intervalDays);
  }

  // review
  if (grade === "again") {
    return {
      ...learnAt(0),
      lapses: base.lapses + 1,
      ease: Math.max(MIN_EASE, base.ease - 0.2),
      // 다시 익히면 이전 간격의 절반부터 시작합니다.
      intervalDays: clampInterval(base.intervalDays / 2),
    };
  }
  if (grade === "hard") {
    return {
      ...reviewIn(Math.max(base.intervalDays + 1, base.intervalDays * 1.2)),
      ease: Math.max(MIN_EASE, base.ease - 0.15),
    };
  }
  return reviewIn(Math.max(base.intervalDays + 1, base.intervalDays * base.ease));
}

/** 버튼에 보여 줄 다음 간격. 예: "10분", "3일" */
export function previewLabel(
  wordId: string,
  prev: WordProgress | undefined,
  grade: Grade,
  now: number
): string {
  const next = schedule(wordId, prev, grade, now);
  if (next.state === "learning") {
    return `${LEARNING_STEPS_MIN[next.step]}분`;
  }
  const days = next.intervalDays;
  if (days < 30) return `${days}일`;
  if (days < 365) return `${Math.round(days / 30)}개월`;
  return "1년";
}

/**
 * 이번 학습에 넣을 단어인지. learning 단어는 아직 익히는 중이므로 항상 넣고,
 * review 단어는 복습 날짜(그날 0시)가 지났으면 넣습니다.
 */
export const isDue = (p: WordProgress, now: number) =>
  p.state === "learning" || Date.parse(p.due) <= now;

export const isMastered = (p: WordProgress) =>
  p.state === "review" && p.intervalDays >= MASTERED_DAYS;
