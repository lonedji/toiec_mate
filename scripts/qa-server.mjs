// 가짜 AI와 앱 서버를 함께 켭니다. 실제 Claude API를 부르지 않아 요금이 없습니다.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { startMock } from "../qa/mock-ai/server.mjs";

const MOCK_PORT = 4599;
const port = process.argv[2] ?? "3000";
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");

const mock = startMock(MOCK_PORT);
mock.on("error", (e) => {
  console.error(`가짜 AI를 켜지 못했습니다: ${e.message}`);
  process.exit(1);
});
mock.on("listening", () => {
  console.log(`가짜 AI 상황 바꾸기: http://127.0.0.1:${MOCK_PORT}/scenario`);
  // .env.local보다 여기서 준 값이 우선하므로 실제 키는 쓰이지 않습니다.
  const app = spawn(process.execPath, [next, "start", "-p", port], {
    stdio: "inherit",
    env: {
      ...process.env,
      ANTHROPIC_API_KEY: "qa-mock",
      ANTHROPIC_BASE_URL: `http://127.0.0.1:${MOCK_PORT}`,
      // 가짜 AI 키와 함께일 때만 로그인·사용량 확인을 건너뜁니다 (lib/server-auth.ts).
      // 로그인 확인까지 테스트하려면 QA_SKIP_AUTH=0 npm run qa
      QA_SKIP_AUTH: process.env.QA_SKIP_AUTH ?? "1",
    },
  });
  app.on("exit", (code) => process.exit(code ?? 0));
});
