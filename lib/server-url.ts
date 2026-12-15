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

export function getServerUrl(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export const setServerUrl = (url: string) => localStorage.setItem(KEY, url);
