"use client";

import Link from "next/link";
import { useState } from "react";
import { unresolvedWrong } from "@/lib/analysis";
import { useStore } from "@/lib/store";
import { TYPES, typeName, type TypeId } from "@/lib/types";
import { card, Loading, primary, Title } from "../_components/shell";

export default function ReviewPage() {
  const store = useStore();
  const [filter, setFilter] = useState<TypeId | "">("");

  if (!store)
    return (
      <>
        <Title>오답 노트</Title>
        <Loading />
      </>
    );

  const { attempts, byId } = store;
  const unresolved = unresolvedWrong(attempts);
  // 문제마다 가장 최근 오답 하나만 보여줍니다.
  const latest = new Map(
    attempts
      .filter((a) => !a.correct && byId.has(a.questionId))
      .map((a) => [a.questionId, a])
  );
  const rows = [...latest.values()]
    .map((attempt) => ({ attempt, question: byId.get(attempt.questionId)! }))
    .sort((a, b) => b.attempt.createdAt.localeCompare(a.attempt.createdAt));
  const types = TYPES.filter((t) => rows.some((r) => r.question.type === t.id));
  const shown = rows.filter((r) => !filter || r.question.type === filter);

  return (
    <>
      <Title sub="다시 맞힌 문제에는 ‘극복’ 표시가 붙습니다.">오답 노트</Title>

      {rows.length === 0 ? (
        <div className={`${card} text-center`}>
          <p className="text-lg font-bold">아직 저장된 오답이 없습니다.</p>
          <Link href="/scan" className={`mt-5 ${primary}`}>
            오답 스캔하기
          </Link>
        </div>
      ) : (
        <>
          <select
            aria-label="유형 필터"
            value={filter}
            onChange={(e) => setFilter(e.target.value as TypeId | "")}
            className="mb-4 w-full rounded-xl border border-slate-300 bg-white p-3"
          >
            <option value="">전체 유형 ({rows.length})</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} (
                {rows.filter((r) => r.question.type === t.id).length})
              </option>
            ))}
          </select>

          <div className="space-y-4">
            {shown.map(({ attempt, question }) => (
              <article key={attempt.id} className={card}>
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-lg bg-orange-100 px-3 py-1 font-semibold text-orange-700">
                    {typeName(question.type)}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-3 py-1 text-slate-600">
                    {attempt.source === "scan" ? "문제집" : "앱"}
                  </span>
                  {!unresolved.has(question.id) && (
                    <span className="rounded-lg bg-green-100 px-3 py-1 font-semibold text-green-700">
                      극복
                    </span>
                  )}
                  <span className="ml-auto text-slate-500">
                    {new Date(attempt.createdAt).toLocaleDateString("ko-KR")}
                  </span>
                </div>
                <p className="text-lg font-semibold">{question.sentence}</p>
                <p className="mt-3 text-sm text-slate-600">
                  {question.choices
                    .map((c, i) => `(${"ABCD"[i]}) ${c}`)
                    .join("  ")}
                </p>
                <p className="mt-3 text-sm text-red-600">
                  내 답변:{" "}
                  {attempt.selected === null
                    ? "기록 없음"
                    : question.choices[attempt.selected]}
                </p>
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold text-indigo-600">
                    정답과 해설
                  </summary>
                  <div className="mt-3 rounded-xl bg-slate-50 p-4">
                    <p className="font-semibold text-green-700">
                      정답: {question.choices[question.answer]}
                    </p>
                    <p className="mt-2 text-slate-700">
                      {question.explanation}
                    </p>
                    {attempt.mistake && (
                      <p className="mt-2 text-slate-700">
                        틀린 원인: {attempt.mistake}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-slate-500">
                      해석: {question.translation}
                    </p>
                  </div>
                </details>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );
}
