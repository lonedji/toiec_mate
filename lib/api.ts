import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { getAccessToken } from "./auth";
import { getServerUrl } from "./server-url";

type Reply = { status: number; data: unknown };

// Android 앱: 네이티브 HTTP로 보내 WebView의 CORS와 혼합 콘텐츠 제한을 받지 않습니다.
async function nativePost(
  path: string,
  body: unknown,
  headers: Record<string, string>
): Promise<Reply> {
  const server = getServerUrl();
  if (!server)
    throw new Error("설정에서 서버 주소를 먼저 입력해 주세요.");
  try {
    const { status, data } = await CapacitorHttp.post({
      url: server + path,
      headers,
      data: body,
      connectTimeout: 10_000,
      readTimeout: 300_000,
    });
    return { status, data };
  } catch {
    throw new Error(
      "서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요. 설정에서 서버 주소를 직접 입력했다면 그 주소도 확인해 주세요."
    );
  }
}

async function webPost(
  path: string,
  body: unknown,
  headers: Record<string, string>
): Promise<Reply> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    return { status: res.status, data: await res.json().catch(() => null) };
  } catch {
    throw new Error("서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.");
  }
}

/** AI 요청. 로그인했으면 토큰을 붙여 서버가 구독과 사용량을 확인하게 합니다. */
export async function postJson<T>(path: string, body: unknown): Promise<T> {
  const token = await getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
  const { status, data } = await (Capacitor.isNativePlatform()
    ? nativePost(path, body, headers)
    : webPost(path, body, headers));
  const isObject = typeof data === "object" && data !== null;
  if (status !== 200 || !isObject) {
    const error = isObject && (data as { error?: unknown }).error;
    throw new Error(
      typeof error === "string" ? error : "요청을 처리하지 못했습니다."
    );
  }
  return data as T;
}
