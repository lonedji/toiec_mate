// QA용 가짜 Claude API. 요금 없이 정상·오류 상황을 똑같이 재현합니다.
// 이 PC에서만 접속됩니다. 상황 바꾸기: http://127.0.0.1:4599/scenario/<이름>
import http from "node:http";

export const SCENARIOS = {
  normal: "정상. 문제 4개(오답 표시 3개, 정답 1개). 출제는 첫 문제만 검수 탈락",
  unmarked: "채점 표시가 전혀 없는 사진",
  empty: "Part 5 문제가 없는 사진",
  conflict: "오답 표시가 있지만 고른 답과 정답이 같음",
  blank: "보기 하나를 읽지 못함",
  ambiguous: "출제한 모든 문제가 검수에서 탈락",
  duplicate: "출제한 모든 문제의 보기가 중복됨",
  slow: "응답이 20초 늦음",
  broken: "AI가 잘못된 JSON을 보냄",
  truncated: "AI 응답이 길이 제한으로 잘림",
  refusal: "AI가 요청을 거절함",
  unauthorized: "API 키가 틀림 (401)",
  "bad-request": "잘못된 요청 또는 크레딧 부족 (400)",
  "rate-limit": "요청 한도 초과 (429)",
  "server-error": "AI 서버 오류 (500)",
};

let scenario = "normal";

const scanItem = (number, type, userAnswer, markedWrong, extra = {}) => ({
  number: String(number),
  sentence: `[모의 ${number}] The annual report was _____ reviewed by the committee.`,
  A: "careful",
  B: "carefully",
  C: "care",
  D: "caring",
  explanation: "동사 was reviewed를 수식하는 부사 자리입니다.",
  answer: "B",
  userAnswer,
  markedWrong,
  uncertain: false,
  type,
  translation: "연간 보고서는 위원회에 의해 신중하게 검토되었다.",
  mistake: `[모의 원인 ${number}] 빈칸이 수식하는 대상을 확인하지 않았습니다.`,
  ...extra,
});

function scan() {
  switch (scenario) {
    case "empty":
      return [];
    case "unmarked":
      return [
        scanItem(101, "word-form", null, false),
        scanItem(102, "tense", null, false),
      ];
    case "conflict":
      return [scanItem(101, "word-form", "B", true)];
    case "blank":
      return [scanItem(101, "word-form", "A", true, { D: "", uncertain: true })];
    default:
      return [
        scanItem(101, "word-form", "A", true),
        scanItem(102, "word-form", "C", true),
        scanItem(103, "preposition", null, true, { uncertain: true }),
        scanItem(104, "tense", "B", false),
      ];
  }
}

// 자동으로 풀 때 정답을 알아볼 수 있도록 정답 보기는 correct로 시작합니다.
function generate(plan) {
  let n = 0;
  return plan.flatMap(({ type, count }) =>
    Array.from({ length: count }, () => ({
      type,
      sentence: `[모의 출제 ${++n}] The manager _____ the proposal. (${type})`,
      correct: `correct${n}`,
      wrong1: scenario === "duplicate" ? "same" : "wrong-a",
      wrong2: scenario === "duplicate" ? "same" : "wrong-b",
      wrong3: "wrong-c",
      explanation: "모의 해설입니다.",
      translation: "모의 해석입니다.",
    }))
  );
}

const check = (questions) =>
  questions.map(({ index, choices }) => ({
    index,
    possible:
      scenario === "ambiguous" || index === 0
        ? choices.slice(0, 2)
        : [choices.find((c) => c.startsWith("correct"))],
  }));

const HTTP_ERRORS = {
  unauthorized: [401, "authentication_error"],
  "bad-request": [400, "invalid_request_error"],
  "rate-limit": [429, "rate_limit_error"],
  "server-error": [500, "api_error"],
};

function control(url, res) {
  const [, root, name] = url.split("/");
  res.setHeader("content-type", "text/plain; charset=utf-8");
  if (root === "scenario" && name && !Object.hasOwn(SCENARIOS, name)) {
    res.statusCode = 404;
    res.end(`없는 상황: ${name}`);
    return;
  }
  if (root === "scenario" && name) scenario = name;
  res.end(
    `현재 상황: ${scenario}\n\n` +
      Object.entries(SCENARIOS)
        .map(([k, v]) => `/scenario/${k}  ${v}`)
        .join("\n")
  );
}

async function messages(req, res) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = JSON.parse(raw);

  if (HTTP_ERRORS[scenario]) {
    const [status, type] = HTTP_ERRORS[scenario];
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify({ type: "error", error: { type, message: "모의 오류" } }));
    return;
  }
  if (scenario === "slow") await new Promise((r) => setTimeout(r, 20_000));

  const { content } = body.messages[0];
  const kind = Object.keys(body.output_config.format.schema.properties)[0];
  const out =
    kind === "items"
      ? { items: scan() }
      : kind === "questions"
        ? { questions: generate(JSON.parse(content[0].text)) }
        : { results: check(JSON.parse(content[0].text)) };
  const full = JSON.stringify(out);
  const text =
    scenario === "refusal"
      ? ""
      : scenario === "broken" || scenario === "truncated"
        ? full.slice(0, full.length / 2)
        : full;
  const stop_reason =
    { refusal: "refusal", truncated: "max_tokens" }[scenario] ?? "end_turn";

  res.writeHead(200, { "content-type": "text/event-stream" });
  const send = (type, data) =>
    res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  send("message_start", {
    message: {
      id: "msg_mock", type: "message", role: "assistant", model: body.model,
      content: [], stop_reason: null, stop_sequence: null,
      usage: { input_tokens: 0, output_tokens: 0 },
    },
  });
  send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  send("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
  send("content_block_stop", { index: 0 });
  send("message_delta", {
    delta: { stop_reason, stop_sequence: null },
    usage: { output_tokens: 0 },
  });
  send("message_stop", {});
  res.end();
}

export const startMock = (port = 4599) =>
  http
    .createServer((req, res) => {
      if (req.method === "GET") return control(req.url, res);
      messages(req, res).catch((e) => {
        console.error(e);
        res.destroy();
      });
    })
    .listen(port, "127.0.0.1");
