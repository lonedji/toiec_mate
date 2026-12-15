# TOEIC MATE QA

1. [테스트 계획서](01-test-plan.md) — 범위, 위험, 전략, 종료 기준
2. [테스트 시나리오](02-test-scenarios.md) — 시나리오 10개, 추적표, 탐색 차터
3. [테스트 케이스](03-test-cases.csv) — 엑셀에서 열어 결과를 기록
4. [결함 보고서 양식](04-bug-report-template.md)
5. [결과 보고서 양식](05-test-report-template.md)

## 요금 없이 테스트하기

```bash
npm run qa
```

PC 브라우저에서 `http://127.0.0.1:4599/scenario` 를 열면 가짜 AI의 상황을 볼 수 있고,
`http://127.0.0.1:4599/scenario/rate-limit` 처럼 열면 바뀝니다. `normal`로 되돌리는 것을 잊지 마세요.

## Android 앱 만들기

Android Studio 2026.1.4 이상이 필요합니다. 화면 코드를 바꿀 때마다 `npm run build:android`를 다시 실행합니다.

1. `npm run build:android`
2. `npx cap open android`
3. Android Studio에서 기기를 고르고 ▶ 실행
4. PC 서버로 시험할 때만 앱의 설정 → 고급: AI 서버 주소에 PC 주소 입력 (에뮬레이터는 `10.0.2.2:3000`). 비우면 배포된 기본 서버를 씁니다.

`npm run qa` 는 로그인·사용량 확인을 건너뜁니다 (가짜 AI 키일 때만). 로그인 확인까지 보려면 `QA_SKIP_AUTH=0 npm run qa`.
