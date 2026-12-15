import { TYPE_IDS, type Attempt, type Question, type TypeId } from "./types";

const HALF_LIFE_DAYS = 14;
const DAY = 86_400_000;

export type TypeStat = {
  type: TypeId;
  /** 문제집에서 틀린 수 */
  scanWrong: number;
  appTotal: number;
  appCorrect: number;
  /** 앱 정답률. 스캔은 오답만 들어오므로 정답률에 섞지 않습니다. */
  accuracy: number | null;
  /** 취약 점수: 최근에, 자주, 높은 비율로 틀릴수록 큽니다. 맞히면 내려갑니다. */
  priority: number;
};

export function analyze(
  attempts: Attempt[],
  byId: Map<string, Question>,
  now: number
): TypeStat[] {
  const acc = new Map(
    TYPE_IDS.map((type) => [
      type,
      { type, scanWrong: 0, appTotal: 0, appCorrect: 0, wrong: 0, right: 0 },
    ])
  );
  for (const a of attempts) {
    const row = acc.get(byId.get(a.questionId)?.type as TypeId);
    if (!row) continue;
    const age = Math.max(0, now - Date.parse(a.createdAt)) / DAY;
    const weight = 0.5 ** (age / HALF_LIFE_DAYS);
    if (a.correct) row.right += weight;
    else row.wrong += weight;
    if (a.source === "scan") {
      row.scanWrong++;
    } else {
      row.appTotal++;
      if (a.correct) row.appCorrect++;
    }
  }
  return [...acc.values()]
    .map(({ wrong, right, ...r }) => ({
      ...r,
      accuracy: r.appTotal
        ? Math.round((r.appCorrect / r.appTotal) * 100)
        : null,
      priority: (wrong * (wrong + 1)) / (wrong + right + 2),
    }))
    .sort((a, b) => b.priority - a.priority);
}

export const weakTypes = (stats: TypeStat[]) =>
  stats.filter((s) => s.priority > 0);

/** 문제의 80%를 취약 점수에 비례해 배분하고, 20%는 나머지 유형 점검에 씁니다. */
export function planQuota(
  stats: TypeStat[],
  total: number,
  random: () => number = Math.random
): Map<TypeId, number> {
  const quota = new Map<TypeId, number>();
  const add = (t: TypeId, n = 1) => quota.set(t, (quota.get(t) ?? 0) + n);
  const weak = weakTypes(stats);
  const others = shuffle(
    stats.filter((s) => s.priority === 0).map((s) => s.type),
    random
  );
  let explore = Math.round(total * 0.2);
  if (weak.length === 0) explore = total;
  if (others.length === 0) explore = 0;
  for (let i = 0; i < explore; i++) add(others[i % others.length]);

  const focus = total - explore;
  const sum = weak.reduce((s, w) => s + w.priority, 0);
  const shares = weak.map((w) => ({
    type: w.type,
    exact: (w.priority / sum) * focus,
  }));
  let left = focus;
  for (const s of shares) {
    const n = Math.floor(s.exact);
    if (n) add(s.type, n);
    left -= n;
  }
  shares.sort((a, b) => (b.exact % 1) - (a.exact % 1));
  for (const s of shares.slice(0, left)) add(s.type);
  return quota;
}

/** 마지막 기록이 오답인 문제 = 아직 극복하지 못한 문제 */
export function unresolvedWrong(attempts: Attempt[]): Set<string> {
  const last = new Map<string, boolean>();
  for (const a of attempts) last.set(a.questionId, a.correct);
  return new Set([...last].filter(([, ok]) => !ok).map(([id]) => id));
}

export function shuffle<T>(items: T[], random: () => number = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 아직 안 푼 문제를 유형별 할당량만큼 고르고, 모자란 수를 함께 돌려줍니다. */
export function pickFromBank(
  quota: Map<TypeId, number>,
  questions: Question[],
  attempts: Attempt[]
) {
  const seen = new Set(attempts.map((a) => a.questionId));
  const picked: Question[] = [];
  const missing: { type: TypeId; count: number }[] = [];
  for (const [type, count] of quota) {
    const fresh = shuffle(
      questions.filter((q) => q.type === type && !seen.has(q.id))
    ).slice(0, count);
    picked.push(...fresh);
    if (fresh.length < count)
      missing.push({ type, count: count - fresh.length });
  }
  return { picked, missing };
}
