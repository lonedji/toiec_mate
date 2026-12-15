"use client";

import Link from "next/link";
import { useState } from "react";
import { postJson } from "@/lib/api";
import { toJpegBase64 } from "@/lib/image";
import { newId, save } from "@/lib/store";
import {
  TYPES,
  typeName,
  type Attempt,
  type Question,
  type ScannedItem,
  type TypeId,
} from "@/lib/types";
import { card, primary, secondary, Title } from "../_components/shell";

type Draft = ScannedItem & { key: string; include: boolean };

const MAX_PHOTOS = 5;
const LETTERS = "ABCD";

export default function ScanPage() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState<TypeId[] | null>(null);

  async function scan(input: HTMLInputElement) {
    const all = [...(input.files ?? [])];
    input.value = ""; // 같은 사진을 다시 골라도 동작하도록
    if (all.length === 0) return;
    const files = all.slice(0, MAX_PHOTOS);
    const problems =
      all.length > MAX_PHOTOS
        ? [`한 번에 ${MAX_PHOTOS}장까지 분석합니다. 나머지는 이어서 올려 주세요.`]
        : [];
    setSaved(null);
    setErrors([]);
    for (const [i, file] of files.entries()) {
      setProgress(
        `사진 ${i + 1}/${files.length} 분석 중… 한 장에 1분 정도 걸릴 수 있어요.`
      );
      try {
        const image = await toJpegBase64(file);
        const { items } = await postJson<{ items: ScannedItem[] }>(
          "/api/scan",
          { image }
        );
        if (items.length === 0)
          problems.push(`사진 ${i + 1}: Part 5 문제를 찾지 못했습니다.`);
        // 채점 표시가 하나도 없으면 틀린 문제만 찍은 것으로 봅니다.
        const anyMarked = items.some((item) => item.markedWrong);
        setDrafts((prev) => [
          ...prev,
          ...items.map((item) => ({
            ...item,
            key: newId(),
            include: anyMarked ? item.markedWrong : true,
          })),
        ]);
      } catch (e) {
        problems.push(
          `사진 ${i + 1}: ${e instanceof Error ? e.message : "분석하지 못했습니다."}`
        );
      }
    }
    setErrors(problems);
    setProgress(null);
  }

  const update = (key: string, patch: Partial<Draft>) =>
    setDrafts((prev) =>
      prev.map((d) => (d.key === key ? { ...d, ...patch } : d))
    );

  const chosen = drafts.filter((d) => d.include);
  const incomplete = chosen.some(
    (d) => !d.sentence.trim() || d.choices.some((c) => !c.trim())
  );
  // 고른 답과 정답이 같으면 오답이 아니므로 저장 전에 바로잡게 합니다.
  const conflict = chosen.some((d) => d.userAnswer === d.answer);

  function saveAll() {
    const questions: Question[] = [];
    const attempts: Attempt[] = [];
    const createdAt = new Date().toISOString();
    for (const d of chosen) {
      const id = `scan-${newId()}`;
      questions.push({
        id,
        sentence: d.sentence.trim(),
        choices: d.choices.map((c) => c.trim()),
        answer: d.answer,
        explanation: d.explanation,
        translation: d.translation,
        type: d.type,
        source: "scan",
      });
      attempts.push({
        id: newId(),
        questionId: id,
        selected: d.userAnswer,
        correct: false,
        createdAt,
        source: "scan",
        mistake: d.mistake,
      });
    }
    try {
      save({ questions, attempts });
      setSaved(chosen.map((d) => d.type));
      setDrafts([]);
      setErrors([]);
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "저장하지 못했습니다."]);
    }
  }

  const busy = progress !== null;
  const picker = (label: string, capture: boolean, style: string) => (
    <label
      className={`${style} flex-1 cursor-pointer focus-within:ring-2 focus-within:ring-indigo-400 ${busy ? "pointer-events-none opacity-40" : ""}`}
    >
      {label}
      <input
        type="file"
        accept="image/*"
        multiple={!capture}
        capture={capture ? "environment" : undefined}
        disabled={busy}
        className="sr-only"
        onChange={(e) => scan(e.currentTarget)}
      />
    </label>
  );

  return (
    <>
      <Title sub="문제집에서 틀린 문제를 찍으면 유형과 틀린 원인을 분석합니다.">
        오답 스캔
      </Title>

      <section className={card}>
        <div className="flex gap-3">
          {picker("📷 사진 찍기", true, primary)}
          {picker("앨범에서 선택", false, secondary)}
        </div>
        <p className="mt-4 text-sm text-slate-500">
          문장과 보기 4개가 모두 보이게, 밝은 곳에서 찍어 주세요. 사진은 분석을
          위해 AI 서버(Anthropic)로 전송되며 이 앱에는 저장되지 않습니다.
        </p>
        <div role="status">
          {progress && (
            <p className="mt-4 animate-pulse font-semibold text-indigo-600">
              {progress}
            </p>
          )}
        </div>
        {errors.map((e) => (
          <p key={e} role="alert" className="mt-3 text-red-600">
            {e}
          </p>
        ))}
      </section>

      {saved && (
        <section className={`mt-5 ${card}`}>
          <h2 className="text-lg font-bold">
            오답 {saved.length}개를 저장했습니다
          </h2>
          <p className="mt-2 text-slate-600">
            {[...new Set(saved)]
              .map(
                (t) => `${typeName(t)} ${saved.filter((s) => s === t).length}개`
              )
              .join(" · ")}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/practice" className={primary}>
              취약 유형 풀기
            </Link>
            <Link href="/analysis" className={secondary}>
              분석 보기
            </Link>
          </div>
        </section>
      )}

      {drafts.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">인식 결과 확인</h2>
          <p className="mt-1 mb-4 text-sm text-slate-500">
            틀린 문제만 체크하고, 잘못 읽은 부분은 고쳐 주세요. AI가 정한 정답은
            문제집 해설과 비교해 주세요.
          </p>
          <div className="space-y-4">
            {drafts.map((d) => (
              <DraftCard
                key={d.key}
                draft={d}
                onChange={(patch) => update(d.key, patch)}
              />
            ))}
          </div>
          {conflict && (
            <p role="alert" className="mt-4 text-red-600">
              내가 고른 답과 정답이 같은 문제가 있습니다. 답을 고치거나 체크를
              해제해 주세요.
            </p>
          )}
          {incomplete && (
            <p role="alert" className="mt-4 text-red-600">
              비어 있는 문장이나 보기를 채워 주세요.
            </p>
          )}
          <div className="mt-5 flex gap-3">
            <button
              onClick={saveAll}
              disabled={busy || chosen.length === 0 || incomplete || conflict}
              className={`flex-1 ${primary}`}
            >
              오답 {chosen.length}개 저장
            </button>
            <button
              onClick={() => setDrafts([])}
              disabled={busy}
              className={secondary}
            >
              취소
            </button>
          </div>
        </section>
      )}
    </>
  );
}

const field = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-2";

function DraftCard({
  draft: d,
  onChange,
}: {
  draft: Draft;
  onChange: (patch: Partial<Draft>) => void;
}) {
  return (
    <article className={`${card} ${d.include ? "" : "opacity-60"}`}>
      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-3 font-semibold">
          <input
            type="checkbox"
            className="size-5"
            checked={d.include}
            onChange={(e) => onChange({ include: e.target.checked })}
          />
          {d.number ? `${d.number}번` : "번호 없음"} · 틀린 문제
        </label>
        {d.uncertain && (
          <span className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
            확인 필요
          </span>
        )}
      </div>

      <label className="mt-4 block text-sm text-slate-500">
        문장
        <textarea
          rows={3}
          value={d.sentence}
          onChange={(e) => onChange({ sentence: e.target.value })}
          className={`${field} text-base text-slate-900`}
        />
      </label>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {d.choices.map((choice, i) => (
          <label key={i} className="flex items-center gap-2">
            <span className="w-5 font-semibold text-slate-500">
              {LETTERS[i]}
            </span>
            <input
              aria-label={`보기 ${LETTERS[i]}`}
              value={choice}
              onChange={(e) =>
                onChange({
                  choices: d.choices.map((c, j) =>
                    j === i ? e.target.value : c
                  ),
                })
              }
              className={field}
            />
          </label>
        ))}
      </div>

      <div className="mt-3 grid gap-3 text-sm text-slate-500 sm:grid-cols-3">
        <label>
          정답
          <select
            value={d.answer}
            onChange={(e) => onChange({ answer: Number(e.target.value) })}
            className={`${field} text-slate-900`}
          >
            {d.choices.map((_, i) => (
              <option key={i} value={i}>
                {LETTERS[i]}
              </option>
            ))}
          </select>
        </label>
        <label>
          내가 고른 답
          <select
            value={d.userAnswer ?? ""}
            onChange={(e) =>
              onChange({
                userAnswer:
                  e.target.value === "" ? null : Number(e.target.value),
              })
            }
            className={`${field} text-slate-900`}
          >
            <option value="">모름</option>
            {d.choices.map((_, i) => (
              <option key={i} value={i}>
                {LETTERS[i]}
              </option>
            ))}
          </select>
        </label>
        <label>
          유형
          <select
            value={d.type}
            onChange={(e) => onChange({ type: e.target.value as TypeId })}
            className={`${field} text-slate-900`}
          >
            {TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer font-semibold text-indigo-600">
          AI 분석 보기
        </summary>
        <p className="mt-3 text-slate-700">{d.explanation}</p>
        <p className="mt-2 text-slate-700">틀린 원인: {d.mistake}</p>
        <p className="mt-2 text-sm text-slate-500">해석: {d.translation}</p>
      </details>
    </article>
  );
}
