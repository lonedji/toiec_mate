"use client";

import { useState } from "react";
import {
  isMastered,
  previewLabel,
  schedule,
  type Grade,
  type WordProgress,
} from "@/lib/vocab/srs";
import {
  getVocabStore,
  NEW_PER_DAY_OPTIONS,
  saveProgress,
  saveSettings,
  summarize,
  useVocabStore,
} from "@/lib/vocab/store";
import {
  DAY_THEMES,
  DAYS,
  POS_LABEL,
  WORD_BY_ID,
  WORDS,
  type Word,
} from "@/lib/vocab/words";
import { card, Loading, primary, secondary, Title } from "../_components/shell";

export default function VocabPage() {
  const store = useVocabStore();
  const [session, setSession] = useState<{ id: number; ids: string[] } | null>(
    null
  );

  if (!store)
    return (
      <>
        <Title>단어 암기</Title>
        <Loading />
      </>
    );

  if (session)
    return (
      <Session
        key={session.id}
        initial={session.ids}
        onExit={() => setSession(null)}
      />
    );

  const { due, fresh, newToday, learned, mastered } = summarize(store);
  const total = due.length + fresh.length;

  function start() {
    // 시작하는 순간의 기록으로 다시 계산합니다.
    const s = summarize(getVocabStore());
    setSession({
      id: (session ?? { id: 0 }).id + 1,
      ids: [...s.due.map((p) => p.wordId), ...s.fresh.map((w) => w.id)],
    });
  }

  return (
    <>
      <Title sub="잊어버릴 때쯤 다시 보여 드려요. 매일 조금씩 복습하세요.">
        단어 암기
      </Title>

      <section className="rounded-3xl bg-indigo-600 p-6 text-white md:p-8">
        <h2 className="text-xl font-bold md:text-2xl">
          {total > 0
            ? `오늘 학습할 단어 ${total}개`
            : "오늘 학습을 모두 마쳤어요 🎉"}
        </h2>
        <p className="mt-3 text-indigo-100">
          복습 {due.length}개 · 새 단어 {fresh.length}개
          {newToday > 0 && ` (오늘 ${newToday}개 배움)`}
        </p>
        <button
          disabled={total === 0}
          onClick={start}
          className="mt-6 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
        >
          {total > 0 ? "학습 시작" : "내일 다시 만나요"}
        </button>
      </section>

      <section className="mt-5 grid grid-cols-3 gap-3">
        {[
          ["배운 단어", `${learned} / ${WORDS.length}`],
          ["익힌 단어", mastered],
          ["오늘 복습", due.length],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4"
          >
            <p className="text-xs text-slate-500 md:text-sm">{label}</p>
            <p className="mt-2 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </section>

      <section className={`mt-5 ${card}`}>
        <label className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-semibold">하루 새 단어 수</span>
          <select
            value={store.settings.newPerDay}
            onChange={(e) => saveSettings({ newPerDay: Number(e.target.value) })}
            className="rounded-xl border border-slate-300 bg-white p-3"
          >
            {NEW_PER_DAY_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}개
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-sm text-slate-500">
          ‘익힌 단어’는 복습 간격이 3주 이상으로 늘어난 단어입니다.
        </p>
      </section>

      <section className={`mt-5 ${card}`}>
        <h2 className="mb-4 text-lg font-bold">📖 단어장</h2>
        <div className="space-y-3">
          {DAYS.map((day) => (
            <DayList key={day} day={day} progress={store.progress} />
          ))}
        </div>
      </section>
    </>
  );
}

function status(p: WordProgress | undefined) {
  if (!p) return { label: "새 단어", style: "bg-slate-100 text-slate-500" };
  if (p.state === "learning")
    return { label: "학습 중", style: "bg-amber-100 text-amber-700" };
  if (isMastered(p))
    return { label: "익힘", style: "bg-green-100 text-green-700" };
  return {
    label: `${p.intervalDays}일 간격`,
    style: "bg-indigo-50 text-indigo-600",
  };
}

function DayList({
  day,
  progress,
}: {
  day: number;
  progress: Map<string, WordProgress>;
}) {
  const words = WORDS.filter((w) => w.day === day);
  const seen = words.filter((w) => progress.has(w.id)).length;
  return (
    <details className="rounded-xl border border-slate-200">
      <summary className="flex cursor-pointer items-center justify-between p-4">
        <span className="font-semibold">
          Day {day} · {DAY_THEMES[day]}
        </span>
        <span className="text-sm text-slate-500">
          {seen} / {words.length}
        </span>
      </summary>
      <ul className="divide-y divide-slate-100 border-t border-slate-200">
        {words.map((w) => {
          const s = status(progress.get(w.id));
          return (
            <li key={w.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {w.word}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    {POS_LABEL[w.pos]}
                  </span>
                </p>
                <p className="truncate text-sm text-slate-500">{w.meaning}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${s.style}`}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

const GRADES: { grade: Grade; label: string; style: string }[] = [
  {
    grade: "again",
    label: "모르겠어요",
    style: "border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
  },
  {
    grade: "hard",
    label: "헷갈려요",
    style: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100",
  },
  {
    grade: "good",
    label: "알아요",
    style: "border-green-200 bg-green-50 text-green-700 hover:bg-green-100",
  },
];

/** 아직 익히는 중인 단어를 몇 장 뒤에 다시 보여 줄지 */
const REQUEUE_GAP: Record<Grade, number> = { again: 3, hard: 5, good: 8 };

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function Session({
  initial,
  onExit,
}: {
  initial: string[];
  onExit: () => void;
}) {
  const [queue, setQueue] = useState(initial);
  const [progress, setProgress] = useState(
    () => new Map(getVocabStore().progress)
  );
  /** 뜻을 펼친 시각. 버튼의 다음 간격을 이 시각 기준으로 보여 줍니다. */
  const [revealedAt, setRevealedAt] = useState<number | null>(null);
  const [done, setDone] = useState(0);
  const [results, setResults] = useState<Record<Grade, number>>({
    again: 0,
    hard: 0,
    good: 0,
  });
  const [error, setError] = useState<string | null>(null);

  const word = queue.length ? WORD_BY_ID.get(queue[0]) : undefined;

  if (!word) {
    return (
      <section className={`${card} text-center`}>
        <h1 className="text-2xl font-bold">오늘 학습 완료!</h1>
        <p className="mt-4 text-5xl font-bold text-indigo-600">{done}</p>
        <p className="mt-2 text-slate-500">번 확인했어요</p>
        <p className="mt-4 text-slate-600">
          알아요 {results.good} · 헷갈려요 {results.hard} · 모르겠어요{" "}
          {results.again}
        </p>
        <button onClick={onExit} className={`mt-8 w-full ${primary}`}>
          돌아가기
        </button>
      </section>
    );
  }

  const prev = progress.get(word.id);

  function grade(g: Grade, now: number) {
    if (!word) return;
    const next = schedule(word.id, prev, g, now);
    try {
      saveProgress([next]);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
    setProgress(new Map(progress).set(word.id, next));
    const rest = queue.slice(1);
    if (next.state === "learning") {
      const at = Math.min(rest.length, REQUEUE_GAP[g]);
      rest.splice(at, 0, word.id);
    }
    setQueue(rest);
    setDone(done + 1);
    setResults({ ...results, [g]: results[g] + 1 });
    setRevealedAt(null);
  }

  return (
    <section className={card}>
      <div className="mb-4 flex items-center justify-between text-sm">
        <button onClick={onExit} className="text-slate-500">
          ← 그만하기
        </button>
        <span className="text-slate-500">남은 카드 {queue.length}장</span>
      </div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${(done / (done + queue.length)) * 100}%` }}
        />
      </div>

      <WordFace word={word} isNew={!prev} />

      {revealedAt === null ? (
        <button
          onClick={() => setRevealedAt(Date.now())}
          className={`mt-8 w-full ${primary}`}
        >
          뜻 보기
        </button>
      ) : (
        <>
          <WordDetail word={word} />
          <p className="mt-6 text-center text-sm text-slate-500">
            얼마나 알고 있었나요?
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {GRADES.map((b) => (
              <button
                key={b.grade}
                onClick={() => grade(b.grade, Date.now())}
                className={`rounded-xl border-2 px-2 py-3 font-semibold ${b.style}`}
              >
                {b.label}
                <span className="mt-1 block text-xs font-normal opacity-80">
                  {previewLabel(word.id, prev, b.grade, revealedAt)} 뒤
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="mt-4 text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}

function WordFace({ word, isNew }: { word: Word; isNew: boolean }) {
  return (
    <div className="text-center">
      {isNew && (
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
          새 단어
        </span>
      )}
      <h1 className="mt-4 text-4xl font-bold">{word.word}</h1>
      <p className="mt-2 text-slate-500">{POS_LABEL[word.pos]}</p>
      <button
        onClick={() => speak(word.word)}
        aria-label="발음 듣기"
        className={`mt-4 ${secondary} px-4 py-2 text-sm`}
      >
        🔊 발음
      </button>
    </div>
  );
}

function WordDetail({ word }: { word: Word }) {
  return (
    <div role="status" className="mt-6 rounded-2xl bg-slate-50 p-5">
      <p className="text-xl font-bold text-indigo-700">{word.meaning}</p>
      <p className="mt-4 leading-relaxed">{word.example}</p>
      <p className="mt-1 text-sm text-slate-500">{word.exampleKo}</p>
      <p className="mt-4 text-sm font-semibold text-slate-600">자주 쓰는 표현</p>
      <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
        {word.collocations.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </div>
  );
}
