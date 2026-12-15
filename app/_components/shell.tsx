"use client";

import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { startAuth } from "@/lib/auth";
import { startAutoUpload, syncAccount } from "@/lib/sync";

const menu = [
  { href: "/", icon: "🏠", name: "홈" },
  { href: "/vocab", icon: "🔤", name: "단어" },
  { href: "/scan", icon: "📷", name: "스캔" },
  { href: "/practice", icon: "📝", name: "문제 풀기" },
  { href: "/review", icon: "📚", name: "오답 노트" },
  { href: "/analysis", icon: "📊", name: "학습 분석" },
  { href: "/settings", icon: "⚙️", name: "설정" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  // 로그인 상태를 확인하고, 로그인돼 있으면 계정의 학습 기록과 맞춥니다.
  useEffect(() => {
    startAutoUpload();
    startAuth((session) => {
      syncAccount(session.user.id).catch(() => {});
    });
  }, []);

  // Android 뒤로 가기: 앞 화면이 있으면 돌아가고, 없으면 앱을 닫습니다.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = App.addListener("backButton", ({ canGoBack }) => {
      if (canGoBack) window.history.back();
      else App.exitApp();
    });
    return () => {
      listener.then((l) => l.remove());
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="hidden border-r border-slate-200 bg-white p-6 md:block md:w-64 md:shrink-0">
        <p className="text-2xl font-bold text-indigo-600">TOEIC MATE</p>
        <p className="mt-1 text-sm text-slate-500">토익 단어와 Part 5</p>
        <nav className="mt-8 flex flex-col gap-2">
          {menu.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={path === m.href ? "page" : undefined}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-100 aria-[current=page]:bg-indigo-50 aria-[current=page]:font-semibold aria-[current=page]:text-indigo-600"
            >
              <span aria-hidden>{m.icon}</span>
              {m.name}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="relative min-w-0 flex-1 p-5 pb-28 md:p-10">
        {path !== "/settings" && (
          <Link
            href="/settings"
            aria-label="설정"
            className="absolute top-4 right-4 rounded-full p-2 text-xl md:hidden"
          >
            ⚙️
          </Link>
        )}
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {/* 하단 메뉴는 칸이 좁아 설정을 빼고, 화면 오른쪽 위 ⚙️ 로 엽니다. */}
        {menu.filter((m) => m.href !== "/settings").map((m) => (
          <Link
            key={m.href}
            href={m.href}
            aria-current={path === m.href ? "page" : undefined}
            className="flex flex-1 flex-col items-center gap-0.5 py-2 text-xs text-slate-500 aria-[current=page]:font-semibold aria-[current=page]:text-indigo-600"
          >
            <span aria-hidden className="text-lg">
              {m.icon}
            </span>
            {m.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function Title({ children, sub }: { children: string; sub?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold md:text-3xl">{children}</h1>
      {sub && <p className="mt-2 text-slate-500">{sub}</p>}
    </header>
  );
}

export const Loading = () => <p className="text-slate-500">불러오는 중…</p>;

export const card = "rounded-2xl border border-slate-200 bg-white p-5 md:p-6";
export const primary =
  "inline-block rounded-xl bg-indigo-600 px-6 py-3 text-center font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40";
export const secondary =
  "inline-block rounded-xl bg-slate-100 px-6 py-3 text-center font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40";
