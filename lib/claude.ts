import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { TYPES } from "./types";

/** 서버 전용. 사용자에게 그대로 보여줘도 되는 오류입니다. */
export class UserError extends Error {
  constructor(
    message: string,
    readonly status = 400
  ) {
    super(message);
  }
}

export const TYPE_GUIDE = TYPES.map((t) => `${t.id} = ${t.name}`).join(", ");

export async function askClaude<S extends z.ZodType>(
  schema: S,
  system: string,
  content: Anthropic.Beta.BetaContentBlockParam[],
  effort: "low" | "medium" | "high" = "medium"
): Promise<z.infer<S>> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new UserError(
      "AI 기능을 쓰려면 .env.local에 ANTHROPIC_API_KEY를 추가하고 서버를 다시 시작해 주세요.",
      503
    );
  }
  const client = new Anthropic();
  // SDK의 자동 파싱은 stop_reason을 보기 전에 실패하므로 스키마만 넘깁니다.
  const { type, schema: jsonSchema } = betaZodOutputFormat(schema);
  const message = await client.beta.messages
    .stream({
      model: "claude-opus-5-5",
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort, format: { type, schema: jsonSchema } },
      system,
      messages: [{ role: "user", content }],
    })
    .finalMessage();

  if (message.stop_reason === "refusal")
    throw new UserError("AI가 이 요청을 처리하지 못했습니다.", 422);
  if (message.stop_reason === "max_tokens")
    throw new UserError(
      "내용이 너무 많습니다. 사진을 나눠서 다시 시도해 주세요.",
      422
    );
  const text = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  return schema.parse(JSON.parse(text));
}

/** 라우트 핸들러 공통 오류 처리 */
export async function respond(work: () => Promise<unknown>) {
  try {
    return Response.json(await work());
  } catch (e) {
    const [message, status] = describe(e);
    if (!(e instanceof UserError)) console.error(e);
    return Response.json({ error: message }, { status });
  }
}

function describe(e: unknown): [string, number] {
  if (e instanceof UserError) return [e.message, e.status];
  if (e instanceof Anthropic.AuthenticationError)
    return ["ANTHROPIC_API_KEY가 올바르지 않습니다.", 503];
  if (e instanceof Anthropic.RateLimitError)
    return ["요청이 많습니다. 잠시 후 다시 시도해 주세요.", 429];
  if (e instanceof Anthropic.APIConnectionError)
    return ["AI 서버에 연결하지 못했습니다.", 502];
  if (e instanceof Anthropic.BadRequestError)
    return [
      "AI 요청이 거부되었습니다. 크레딧 잔액과 사진을 확인해 주세요.",
      502,
    ];
  if (e instanceof Anthropic.APIError)
    return ["AI 서버에 문제가 있습니다. 잠시 후 다시 시도해 주세요.", 502];
  return ["AI 응답을 처리하지 못했습니다. 다시 시도해 주세요.", 502];
}
