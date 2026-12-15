"use client";

import Link from "next/link";
import { analyze, weakTypes } from "@/lib/analysis";
import { useStore } from "@/lib/store";
import { typeName } from "@/lib/types";
import { card, Loading, primary, Title } from "../_components/shell";
import { WeakList } from "../_components/weak-list";

export default function AnalysisPage() {
  const store = useStore();
  if (!store)
    return (
      <>
        <Title>학습 분석</Title>
        <Loading />
      </>
    );

  const { attempts, byId, loadedAt } = store;
  const stats = analyze(attempts, byId, loadedAt);
  const weak = weakTypes(stats);
  const mastered = stats.filter((s) => s.priority === 0 && s.appTotal > 0);
  const untested = stats.filter((s) => s.priority === 0 && s.appTotal === 0);
  const mistakes = attempts
    .filter((a) => a.mistake && byId.has(a.questionId))
    .slice(-5)
    .reverse();

  return (
    <>
      <Title sub="최근에 자주 틀린 유형일수록 위에 나오고, 맞히면 내려갑니다.">
        학습 분석
      </Title>

      <section className={card}>
        <h2 className="mb-5 text-lg font-bold">취약 유형 순위</h2>
        {weak.length ? (
          <>
            <WeakList stats={weak} />
            <Link href="/practice" className={`mt-6 ${primary}`}>
              취약 유형 풀러 가기
            </Link>
          </>
        ) : (
          <p className="text-slate-500">
            아직 오답이 없습니다. 문제집 오답을 스캔하거나 문제를 풀면 분석이
            시작됩니다.
          </p>
        )}
      </section>

      {mistakes.length > 0 && (
        <section className={`mt-5 ${card}`}>
          <h2 className="mb-4 text-lg font-bold">최근 틀린 원인</h2>
          <ul className="space-y-4">
            {mistakes.map((a) => (
              <li key={a.id}>
                <span className="text-sm font-semibold text-orange-700">
                  {typeName(byId.get(a.questionId)!.type)}
                </span>
                <p className="mt-1 text-slate-700">{a.mistake}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {[
        ["틀린 적 없는 유형", mastered] as const,
        ["아직 데이터가 없는 유형", untested] as const,
      ].map(
        ([title, list]) =>
          list.length > 0 && (
            <section key={title} className={`mt-5 ${card}`}>
              <h2 className="mb-3 text-lg font-bold">{title}</h2>
              <p className="text-slate-600">
                {list.map((s) => typeName(s.type)).join(", ")}
              </p>
            </section>
          )
      )}
    </>
  );
}
