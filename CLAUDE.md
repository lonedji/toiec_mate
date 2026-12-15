# TOEIC MATE

토익 학습 Android 앱. 무료: 단어 암기, RC Part 5 문제 풀이. 유료(구독): AI 해설, 오답 분석, 사용자 맞춤 문제 생성.
혼자 개발하는 프로젝트이며, 작업은 AI 에이전트가 하고 sujin이 PR을 리뷰·병합합니다.

## 구조

- Next.js 16 (App Router) + Capacitor 9. Android 앱에는 화면만 정적으로 들어갑니다 (`npm run build:android`, `BUILD_TARGET=android`).
- AI 기능은 서버 라우트 `app/api/*` 에서만 실행합니다 (`lib/claude.ts`). 앱은 서버 주소로 호출합니다 (`lib/api.ts`, `lib/server-url.ts`).
- 문제 유형 목록은 `lib/types.ts` 의 `TYPES` 하나가 기준입니다. 스캔, 출제, 통계가 모두 이것을 씁니다.
- 학습 기록은 먼저 `localStorage` (`lib/store.ts`)에 저장하고, 로그인하면 Supabase와 동기화합니다 (`lib/sync.ts`). DB 구조와 RLS는 `supabase/migrations/`.
- 로그인은 Supabase 구글 로그인 (`lib/auth.ts`). AI 라우트는 `lib/server-auth.ts` 의 `authorizeAI` 로 로그인과 하루 사용량을 확인한 뒤에만 AI를 부릅니다. 배포 순서는 `docs/deploy.md`.
- 이 Next.js 버전은 학습 데이터와 다를 수 있습니다. 코드를 쓰기 전에 `AGENTS.md` 와 `node_modules/next/dist/docs/` 를 확인하세요.

## 명령

- `npm run dev` 개발 서버, `npm run build` 빌드, `npm run lint` 린트
- `npm run qa` 가짜 AI 서버 (요금 없이 테스트, `qa/README.md` 참고)
- `npm run build:android` 후 `npx cap open android`

## 반드시 지킬 규칙

- 비밀값(ANTHROPIC_API_KEY, Supabase service key, 결제 키)은 서버에만 둡니다. `NEXT_PUBLIC_` 변수와 앱 번들에 절대 넣지 않습니다. `.env*` 는 커밋하지 않습니다.
- 유료 기능은 서버에서 구독 여부와 사용량을 확인한 뒤에만 AI를 호출합니다. 클라이언트 검사만으로 막지 않습니다.
- AI가 만든 문제는 출제 후 별도 검수(정답 유일성 확인)를 통과해야 저장합니다 (`app/api/generate/route.ts` 방식 유지).
- 사용자에게 보이는 문구는 한국어로 씁니다.
- 시중 문제집이나 ETS 문항을 복제하지 않습니다. 콘텐츠는 새로 작성합니다.
- 변경은 작은 PR 단위로 올리고, PR 설명에 무엇을 어떻게 확인했는지 적습니다. 실제 AI 호출 대신 `npm run qa` 로 먼저 검증합니다.

## 역할 에이전트 (`.claude/agents/`)

- `planner` 기능 명세와 데이터 구조 설계
- `qa-tester` `qa/` 테스트 케이스로 검증하고 결함 보고
- `code-reviewer` 보안(키 노출, 결제 우회)과 버그 점검
- `content-writer` Part 5 문제와 토익 단어장 데이터 작성·검수
