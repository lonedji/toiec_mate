"use client";

import Link from "next/link";
import { useState } from "react";
import {
  analyze,
  pickFromBank,
  planQuota,
  shuffle,
  unresolvedWrong,
  weakTypes,
} from "@/lib/analysis";
import { postJson } from "@/lib/api";
import { getStore, newId, save, useStore } from "@/lib/store";
import {
  TYPES,
  typeName,
  type Question,
  type TypeId,
} from "@/lib/types";
import { card, Loading, primary, secondary, Title } from "../_components/shell";

const SET_SIZE = 10;

/** 유형별 할당량만큼 문제를 준비합니다. 모자라면 AI가 새로 출제합니다. */
async function prepare(quota: Map<TypeId, number>) {
  const { questions, attempts, byId } = getStore();
  const { picked, missing } = pickFromBank(quota, questions, attempts);
  let notice: string | null = null;

  if (missing.length > 0) {
    const plan = missing.map(({ type, count }) => ({
      type,
      count,
      mistakes: attempts
        .filter((a) => a.mistake && byId.get(a.questionId)?.type === type)
        .slice(-3)
        .map((a) => a.mistake!.slice(0, 500)),
    }));
    try {
      const { questions: made } = await postJson<{
        questions: Omit<Question, "id">[];
      }>("/api/generate", { plan });
      const fresh = made.map((q): Question => ({ ...q, id: `ai-${newId()}` }));
      picked.push(...fresh);
      // 저장에 실패해도 만든 문제는 이번에 풀 수 있게 합니다.
      try {
        save({ questions: fresh });
      } catch (e) {
        notice = (e as Error).message;
      }
    } catch (e) {
      notice = (e as Error).message;
    }
  }

  // 새 문제가 하나도 없으면 같은 유형에서 이미 푼 문제로 채웁니다.
  if (picked.length === 0) {
    const old = questions.filter((q) => quota.has(q.type));
    picked.push(...shuffle(old).slice(0, SET_SIZE));
    if (picked.length > 0)
      notice = `새 문제를 준비하지 못해 풀었던 문제를 다시 냅니다. (${notice ?? "알 수 없는 오류"})`;
  }
  return { questions: shuffle(picked).slice(0, SET_SIZE), notice };
}

export default function PracticePage() {
  const store = useStore();
  const [set, setSet] = useState<{ id: number; questions: Question[] } | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState<TypeId>("word-form");

  if (!store)
    return (
      <>
        <Title>문제 풀기</Title>
        <Loading />
      </>
    );

  if (set)
    return (
      <Session
        key={set.id}
        questions={set.questions}
        notice={notice}
        onExit={() => {
          setSet(null);
          setNotice(null);
        }}
      />
    );

  const stats = analyze(store.attempts, store.byId, store.loadedAt);
  const weak = weakTypes(stats);
  const wrongIds = unresolvedWrong(store.attempts);
  const wrong = store.questions.filter((q) => wrongIds.has(q.id));

  const begin = (questions: Question[]) =>
    setSet({ id: (set ?? { id: 0 }).id + 1, questions });

  async function start(quota: Map<TypeId, number>) {
    setBusy(true);
    setNotice(null);
    const result = await prepare(quota);
    setBusy(false);
    setNotice(result.notice);
    if (result.questions.length > 0) begin(result.questions);
  }

  return (
    <>
      <Title>문제 풀기</Title>
      <div role="status">
        {busy && (
          <p className="mb-5 animate-pulse font-semibold text-indigo-600">
            새 문제를 출제하고 검수하는 중… 1~2분 걸릴 수 있어요.
          </p>
        )}
      </div>
      {notice && (
        <p role="alert" className="mb-5 text-red-600">
          {notice}
        </p>
      )}

      <div className="space-y-5">
        <section className={card}>
          <h2 className="text-lg font-bold">🎯 취약 유형 맞춤 학습</h2>
          <p className="mt-2 text-slate-500">
            {weak.length
              ? `${weak
                  .slice(0, 3)
                  .map((s) => typeName(s.type))
                  .join(", ")} 위주로 최대 ${SET_SIZE}문제를 냅니다.`
              : "아직 오답 기록이 없어 여러 유형을 골고루 냅니다."}
          </p>
          <button
            disabled={busy}
            onClick={() => start(planQuota(stats, SET_SIZE))}
            className={`mt-5 ${primary}`}
          >
            시작하기
          </button>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">🔁 틀린 문제 다시 풀기</h2>
          <p className="mt-2 text-slate-500">
            아직 다시 맞히지 못한 문제가 {wrong.length}개 있습니다.
          </p>
          <button
            disabled={busy || wrong.length === 0}
            onClick={() => {
              setNotice(null);
              begin(shuffle(wrong).slice(0, SET_SIZE));
            }}
            className={`mt-5 ${secondary}`}
          >
            다시 풀기
          </button>
        </section>

        <section className={card}>
          <h2 className="text-lg font-bold">📖 유형 골라 풀기</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <select
              aria-label="문제 유형"
              value={type}
              onChange={(e) => setType(e.target.value as TypeId)}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white p-3"
            >
              {TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.group}] {t.name}
                </option>
              ))}
            </select>
            <button
              disabled={busy}
              onClick={() => start(new Map([[type, 5]]))}
              className={secondary}
            >
              5문제 풀기
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

function Session({
  questions,
  notice,
  onExit,
}: {
  questions: Question[];
  notice: string | null;
  onExit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [error, setError] = useState<string | null>(null);

  const question = questions[index];

  if (!question) {
    const missed = new Map<TypeId, number>();
    questions.forEach((q, i) => {
      if (!results[i]) missed.set(q.type, (missed.get(q.type) ?? 0) + 1);
    });
    return (
      <section className={`${card} text-center`}>
        <h1 className="text-2xl font-bold">학습 완료!</h1>
        <p className="mt-4 text-5xl font-bold text-indigo-600">
          {results.filter(Boolean).length} / {questions.length}
        </p>
        <p className="mt-4 text-slate-600">
          {missed.size
            ? `틀린 유형: ${[...missed].map(([t, n]) => `${typeName(t)} ${n}개`).join(", ")}`
            : "모두 맞혔습니다!"}
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <button onClick={onExit} className={primary}>
            계속 풀기
          </button>
          <Link href="/analysis" className={secondary}>
            분석 보기
          </Link>
        </div>
      </section>
    );
  }

  function submit() {
    if (selected === null || submitted) return;
    const correct = selected === question.answer;
    try {
      save({
        attempts: [
          {
            id: newId(),
            questionId: question.id,
            selected,
            correct,
            createdAt: new Date().toISOString(),
            source: "app",
          },
        ],
      });
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
    setResults((prev) => [...prev, correct]);
    setSubmitted(true);
  }

  function next() {
    setIndex(index + 1);
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <section className={card}>
      <div className="mb-4 flex items-center justify-between text-sm">
        <button onClick={onExit} className="text-slate-500">
          ← 그만하기
        </button>
        <span className="text-slate-500">
          {index + 1} / {questions.length}
        </span>
      </div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>
      {notice && <p className="mb-4 text-sm text-amber-700">{notice}</p>}

      <h1 className="mb-6 text-lg leading-relaxed font-semibold md:text-xl">
        {question.sentence}
      </h1>

      <div className="space-y-3">
        {question.choices.map((choice, i) => {
          let style = "border-slate-200 hover:border-indigo-400";
          if (submitted && i === question.answer)
            style = "border-green-500 bg-green-50";
          else if (submitted && i === selected)
            style = "border-red-500 bg-red-50";
          else if (i === selected) style = "border-indigo-500 bg-indigo-50";
          return (
            <button
              key={i}
              disabled={submitted}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={`flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left ${style}`}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-semibold">
                {"ABCD"[i]}
              </span>
              {choice}
            </button>
          );
        })}
      </div>

      {submitted && (
        <div role="status" className="mt-6 rounded-2xl bg-slate-50 p-5">
          <p className="text-lg font-bold">
            {selected === question.answer ? "✅ 정답입니다!" : "❌ 오답입니다."}
          </p>
          <p className="mt-2 text-sm font-semibold text-indigo-600">
            유형: {typeName(question.type)}
          </p>
          <p className="mt-3 font-semibold">
            정답: {question.choices[question.answer]}
          </p>
          <p className="mt-2 text-slate-700">{question.explanation}</p>
          <p className="mt-2 text-sm text-slate-500">
            해석: {question.translation}
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-4 text-red-600">
          {error}
        </p>
      )}

      <button
        onClick={submitted ? next : submit}
        disabled={selected === null}
        className={`mt-6 w-full ${primary}`}
      >
        {!submitted
          ? "정답 제출하기"
          : index === questions.length - 1
            ? "결과 확인하기"
            : "다음 문제 →"}
      </button>
    </section>
  );
}
