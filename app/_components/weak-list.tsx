import { typeName } from "@/lib/types";
import type { TypeStat } from "@/lib/analysis";

/** 취약 점수 막대. 가장 약한 유형을 100으로 놓고 비교합니다. */
export function WeakList({ stats }: { stats: TypeStat[] }) {
  const max = stats[0]?.priority || 1;
  return (
    <ol className="space-y-5">
      {stats.map((s, i) => (
        <li key={s.type}>
          <div className="mb-2 flex flex-wrap justify-between gap-x-3 text-sm">
            <span className="font-semibold">
              {i + 1}. {typeName(s.type)}
            </span>
            <span className="text-slate-500">
              문제집 오답 {s.scanWrong}개
              {s.accuracy !== null &&
                ` · 앱 정답률 ${s.accuracy}% (${s.appCorrect}/${s.appTotal})`}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${i < 3 ? "bg-orange-400" : "bg-indigo-400"}`}
              style={{ width: `${Math.max(4, (s.priority / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}
