"use client";

import { useSyncExternalStore, useState } from "react";
import { useIsNative } from "@/lib/native";
import {
  getServerUrl,
  normalizeServerUrl,
  setServerUrl,
} from "@/lib/server-url";
import { card, Loading, primary, Title } from "../_components/shell";

const noop = () => () => {};

export default function SettingsPage() {
  const native = useIsNative();
  const saved = useSyncExternalStore<string | null>(
    noop,
    getServerUrl,
    () => null
  );
  const [text, setText] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeServerUrl(text ?? saved ?? "");
    if (!url) {
      setMessage({
        ok: false,
        text: "주소 형식이 올바르지 않습니다. 예: 192.168.0.10:3000",
      });
      return;
    }
    try {
      setServerUrl(url);
      setText(url);
      setMessage({ ok: true, text: "저장했습니다." });
    } catch {
      setMessage({ ok: false, text: "저장하지 못했습니다." });
    }
  }

  return (
    <>
      <Title>설정</Title>
      {saved === null ? (
        <Loading />
      ) : !native ? (
        <p className="text-slate-500">
          서버 주소 설정은 Android 앱에서만 필요합니다.
        </p>
      ) : (
        <form onSubmit={submit} className={card}>
          <label className="font-semibold">
            AI 서버 주소
            <input
              value={text ?? saved}
              onChange={(e) => {
                setText(e.target.value);
                setMessage(null);
              }}
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              placeholder="192.168.0.10:3000"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 font-normal"
            />
          </label>
          <p className="mt-3 text-sm text-slate-500">
            PC에서 npm start를 실행하면 나오는 Network 주소입니다. 에뮬레이터에서는
            10.0.2.2:3000을 입력하세요.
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
      )}
    </>
  );
}
