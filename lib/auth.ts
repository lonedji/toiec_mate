"use client";

import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import type { Session } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { getSupabase } from "./supabase";

/** Android 앱으로 돌아오는 주소. AndroidManifest.xml 과 Supabase 허용 주소에 같은 값을 넣습니다. */
export const NATIVE_REDIRECT = "com.toeicmate.part5://login-callback";

type AuthState = {
  /** undefined: 아직 확인 중, null: 로그아웃 상태 */
  session: Session | null | undefined;
  /** 앱으로 돌아온 로그인이 실패했을 때의 안내 */
  error: string | null;
};

let state: AuthState = { session: undefined, error: null };
const listeners = new Set<() => void>();
let started = false;

function set(patch: Partial<AuthState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

/** 앱이 켜질 때 한 번 부릅니다. 로그인 상태를 지켜보고, 앱으로 돌아온 로그인 결과를 받습니다. */
export function startAuth(onSignedIn: (s: Session) => void) {
  if (started) return;
  started = true;
  const supabase = getSupabase();
  if (!supabase) {
    set({ session: null });
    return;
  }
  supabase.auth.onAuthStateChange((event, s) => {
    set({ session: s, ...(s && { error: null }) });
    // 콜백 안에서 Supabase를 다시 부르면 멈출 수 있어 다음 차례로 미룹니다.
    if (s && (event === "INITIAL_SESSION" || event === "SIGNED_IN"))
      setTimeout(() => onSignedIn(s), 0);
  });

  if (Capacitor.isNativePlatform()) {
    App.addListener("appUrlOpen", async ({ url }) => {
      if (!url.startsWith(NATIVE_REDIRECT)) return;
      Browser.close().catch(() => {});
      const params = new URL(url).searchParams;
      const code = params.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error)
          set({ error: "로그인을 마치지 못했습니다. 다시 시도해 주세요." });
      } else {
        set({ error: "로그인이 취소되었거나 실패했습니다." });
      }
    });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER_STATE: AuthState = { session: undefined, error: null };

export const useAuth = () =>
  useSyncExternalStore<AuthState>(subscribe, () => state, () => SERVER_STATE);

export async function signInWithGoogle() {
  const supabase = getSupabase();
  if (!supabase) throw new Error("로그인 설정이 아직 없습니다.");
  const native = Capacitor.isNativePlatform();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: native
        ? NATIVE_REDIRECT
        : `${window.location.origin}/settings`,
      skipBrowserRedirect: native,
    },
  });
  if (error) throw new Error("로그인을 시작하지 못했습니다.");
  // 구글은 앱 내부 WebView 로그인을 막으므로 시스템 브라우저(Custom Tabs)로 엽니다.
  if (native) await Browser.open({ url: data.url });
}

/** 서버 요청에 붙일 토큰. 만료가 가까우면 새로 받아 옵니다. */
export async function getAccessToken(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
