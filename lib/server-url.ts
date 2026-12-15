const KEY = "toeic-mate-server";

/** 입력값을 http(s)://호스트[:포트] 로 정리합니다. 쓸 수 없으면 null입니다. */
export function normalizeServerUrl(input: string): string | null {
  const text = input.trim();
  if (!text) return null;
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `http://${text}`);
    const ok =
      (url.protocol === "http:" || url.protocol === "https:") &&
      !url.username &&
      !url.password &&
      url.pathname === "/" &&
      !url.search &&
      !url.hash;
    return ok ? url.origin : null;
  } catch {
    return null;
  }
}

/** 앱을 빌드할 때 넣는 클라우드 서버 주소 (예: https://toeic-mate.vercel.app). 공개 값입니다. */
export const DEFAULT_SERVER_URL =
  normalizeServerUrl(process.env.NEXT_PUBLIC_API_URL ?? "") ?? "";

/** 직접 입력한 주소(개발용 PC 서버 등)가 있으면 그것을, 없으면 기본 서버를 씁니다. */
export function getServerUrl(): string {
  return getCustomServerUrl() || DEFAULT_SERVER_URL;
}

export function getCustomServerUrl(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

/** 빈 값이면 기본 서버로 되돌립니다. */
export const setServerUrl = (url: string) =>
  url ? localStorage.setItem(KEY, url) : localStorage.removeItem(KEY);
