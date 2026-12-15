import { createClient } from "@supabase/supabase-js";
import { UserError } from "./claude";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "./supabase";

/**
 * 서버 전용. AI를 부르기 전에 로그인과 오늘 사용량을 확인하고 1회를 기록합니다.
 * 한도는 Supabase의 plan_limits 표(요금제별)에서 정합니다. 클라이언트 검사와 상관없이
 * 여기서 막히면 AI를 부르지 않습니다.
 */
export async function authorizeAI(request: Request): Promise<void> {
  // npm run qa 전용: 가짜 AI 키일 때만 로그인 없이 통과합니다. 실제 키로는 절대 통과하지 않습니다.
  if (
    process.env.QA_SKIP_AUTH === "1" &&
    process.env.ANTHROPIC_API_KEY === "qa-mock"
  )
    return;

  if (!supabaseConfigured)
    throw new UserError(
      "서버에 로그인 설정이 없습니다. 관리자에게 문의해 주세요.",
      503
    );

  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token)
    throw new UserError("AI 기능은 로그인 후 이용할 수 있습니다.", 401);

  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: claims, error: authError } = await supabase.auth.getClaims(token);
  if (authError || !claims?.claims.sub)
    throw new UserError("로그인이 만료되었습니다. 다시 로그인해 주세요.", 401);

  const { data, error } = await supabase
    .rpc("consume_ai_quota")
    .single<{ allowed: boolean; used_today: number; max_per_day: number }>();
  if (error) {
    console.error("consume_ai_quota", error);
    throw new UserError(
      "사용량을 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      503
    );
  }
  if (!data.allowed)
    throw new UserError(
      data.max_per_day === 0
        ? "AI 기능은 구독 회원만 이용할 수 있습니다."
        : `오늘 AI 사용 한도(${data.max_per_day}회)를 모두 썼습니다. 내일 다시 이용해 주세요.`,
      429
    );
}
