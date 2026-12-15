"use client";

import { useState, useSyncExternalStore } from "react";
import { signInWithGoogle, useAuth } from "@/lib/auth";
import { useIsNative } from "@/lib/native";
import {
  DEFAULT_SERVER_URL,
  getCustomServerUrl,
  normalizeServerUrl,
  setServerUrl,
} from "@/lib/server-url";
import { supabaseConfigured } from "@/lib/supabase";
import { signOutAndClear, syncAccount, useSyncStatus } from "@/lib/sync";
import { card, Loading, primary, secondary, Title } from "../_components/shell";

const noop = () => () => {};

export default function SettingsPage() {
  const native = useIsNative();
  return (
    <>
      <Title>설정</Title>
      <Account />
      {native && <ServerForm />}
    </>
  );
}

function Account() {
  const { session, error: loginError } = useAuth();
  const sync = useSyncStatus();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "처리하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  if (!supabaseConfigured)
    return (
      <section className={card}>
        <h2 className="text-lg font-bold">계정</h2>
        <p className="mt-2 text-slate-500">
          로그인 설정이 아직 없습니다. 기록은 이 기기에만 저장됩니다.
        </p>
      </section>
    );
  if (session === undefined)
    return (
      <section className={card}>
        <Loading />
      </section>
    );

  const error = message ?? loginError;
  return (
    <section className={card}>
      <h2 className="text-lg font-bold">계정</h2>
      {session ? (
        <>
          <p className="mt-2">
            <span className="font-semibold">{session.user.email}</span> 로
            로그인했습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {sync.state === "syncing"
              ? "학습 기록을 맞추는 중…"
              : sync.state === "error"
                ? "학습 기록을 계정에 올리지 못했습니다. 인터넷 연결을 확인해 주세요."
                : sync.at
                  ? `학습 기록이 계정에 저장되어 있습니다. (${new Date(sync.at).toLocaleTimeString("ko-KR")} 확인)`
                  : "학습 기록이 계정에 저장됩니다."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              className={secondary}
              disabled={busy || sync.state === "syncing"}
              onClick={() => run(() => syncAccount(session.user.id))}
            >
              지금 동기화
            </button>
            <button
              className={secondary}
              disabled={busy}
              onClick={() => run(() => signOutAndClear(session.user.id))}
            >
              로그아웃
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-slate-500">
            로그인하면 AI 오답 분석과 문제 생성을 쓸 수 있고, 학습 기록이 계정에
            저장되어 휴대폰을 바꿔도 이어서 공부할 수 있습니다. 지금까지 이
            기기에서 푼 기록도 함께 옮겨집니다.
          </p>
          <button
            className={`mt-5 ${primary}`}
            disabled={busy}
            onClick={() => run(signInWithGoogle)}
          >
            구글로 로그인
          </button>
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

/** 개발용: PC에서 띄운 서버로 바꿔 시험할 때만 씁니다. 비워 두면 기본 서버를 씁니다. */
function ServerForm() {
  const saved = useSyncExternalStore<string | null>(
    noop,
    getCustomServerUrl,
    () => null
  );
  const [text, setText] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const input = (text ?? saved ?? "").trim();
    const url = input ? normalizeServerUrl(input) : "";
    if (url === null) {
      setMessage({
        ok: false,
        text: "주소 형식이 올바르지 않습니다. 예: 192.168.0.10:3000",
      });
      return;
    }
    try {
      setServerUrl(url);
      setText(url);
      setMessage({
        ok: true,
        text: url ? "저장했습니다." : "기본 서버를 사용합니다.",
      });
    } catch {
      setMessage({ ok: false, text: "저장하지 못했습니다." });
    }
  }

  if (saved === null) return null;
  return (
    <details className={`mt-5 ${card}`} open={Boolean(saved) || !DEFAULT_SERVER_URL}>
      <summary className="cursor-pointer font-semibold">
        고급: AI 서버 주소
      </summary>
      <form onSubmit={submit} className="mt-4">
        <input
          aria-label="AI 서버 주소"
          value={text ?? saved}
          onChange={(e) => {
            setText(e.target.value);
            setMessage(null);
          }}
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder={DEFAULT_SERVER_URL || "192.168.0.10:3000"}
          className="w-full rounded-xl border border-slate-300 bg-white p-3"
        />
        <p className="mt-3 text-sm text-slate-500">
          {DEFAULT_SERVER_URL
            ? `비워 두면 기본 서버(${DEFAULT_SERVER_URL})를 씁니다. 개발 중 PC 서버로 시험할 때만 입력하세요. 에뮬레이터는 10.0.2.2:3000 입니다.`
            : "기본 서버가 설정되지 않은 빌드입니다. PC에서 npm start를 실행하면 나오는 Network 주소를 입력하세요. 에뮬레이터는 10.0.2.2:3000 입니다."}
        </p>
        <button className={`mt-5 ${primary}`}>저장</button>
        {message && (
          <p
            role={message.ok ? "status" : "alert"}
            className={`mt-4 ${message.ok ? "text-green-700" : "text-red-600"}`}
          >
            {message.text}
          </p>
        )}
      </form>
    </details>
  );
}
