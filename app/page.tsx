"use client";

import Link from "next/link";
import { analyze, unresolvedWrong, weakTypes } from "@/lib/analysis";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { typeName } from "@/lib/types";
import {
  summarize,
  useVocabStore,
  type VocabSummary,
} from "@/lib/vocab/store";
import { card, Loading, Title } from "./_components/shell";
import { WeakList } from "./_components/weak-list";

export default function Home() {
  const store = useStore();
  const { session } = useAuth();
  const native = useIsNative();
  const vocab = useVocabStore();
  if (!store)
    return (
      <>
        <Title>홈</Title>
        <Loading />
      </>
    );

  const { attempts, byId, loadedAt } = store;
  const weak = weakTypes(analyze(attempts, byId, loadedAt));
  const solved = attempts.filter((a) => a.source === "app");
  const today = new Date(loadedAt).toDateString();
  const accuracy = solved.length
    ? `${Math.round((solved.filter((a) => a.correct).length / solved.length) * 100)}%`
    : "–";

  return (
    <>
      <Title>홈</Title>

      <section className="rounded-3xl bg-indigo-600 p-6 text-white md:p-8">
        <h2 className="text-xl font-bold md:text-2xl">
          {weak.length
            ? `지금 가장 약한 유형은 ‘${typeName(weak[0].type)}’입니다`
            : "문제집에서 틀린 문제를 찍어 보세요"}
        </h2>
        <p className="mt-3 text-indigo-100">
          {weak.length
            ? "자주 틀리는 유형을 더 많이 출제해 드립니다."
            : "AI가 유형을 분석하고, 약한 유형 위주로 새 문제를 냅니다."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/scan"
            className="rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            📷 오답 스캔
          </Link>
          <Link
            href="/practice"
            className="rounded-xl border border-indigo-300 px-6 py-3 font-semibold hover:bg-indigo-500"
          >
            문제 풀기
          </Link>
        </div>
      </section>

      {session === null && (
      {vocab && <VocabCard {...summarize(vocab)} />}

      {native && (
        <Link
          href="/settings"
          className="mt-5 block rounded-2xl border border-slate-200 bg-white p-4 font-semibold text-slate-700"
        >
          🔐 구글로 로그인하고 AI 기능과 기록 백업 사용하기
        </Link>
      )}

      <section className="mt-5 grid grid-cols-3 gap-3">
        {[
          [
            "오늘 푼 문제",
            solved.filter((a) => new Date(a.createdAt).toDateString() === today)
              .length,
          ],
          ["앱 정답률", accuracy],
          ["남은 오답", unresolvedWrong(attempts).size],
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

      {weak.length > 0 && (
        <section className={`mt-5 ${card}`}>
          <h2 className="mb-5 text-lg font-bold">취약 유형 TOP 3</h2>
          <WeakList stats={weak.slice(0, 3)} />
        </section>
      )}
    </>
  );
}

function VocabCard({
  due,
  fresh,
}: Pick<VocabSummary, "due" | "fresh">) {
  const total = due.length + fresh.length;
  return (
    <Link
      href="/vocab"
      className="mt-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
    >
      <span className="font-semibold text-slate-700">🔤 오늘의 단어</span>
      <span className="text-sm text-slate-500">
        {total > 0
          ? `복습 ${due.length} · 새 단어 ${fresh.length} →`
          : "오늘 학습 완료 ✓"}
      </span>
    </Link>
  );
}
