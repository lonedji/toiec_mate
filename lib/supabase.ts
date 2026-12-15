import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 둘 다 공개해도 되는 값입니다 (publishable key). 데이터는 RLS가 지킵니다.
// 비밀 키(service key)는 여기에 넣지 않습니다.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

let client: SupabaseClient | null = null;

/** 브라우저와 앱에서 쓰는 클라이언트. 설정이 없거나 서버 렌더링 중이면 null입니다. */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured || typeof window === "undefined") return null;
  return (client ??= createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true },
  }));
}
