# 서버 배포와 구글 로그인 설정

PC를 켜 두지 않아도 앱의 AI 기능이 동작하도록 서버를 Vercel에 올리고,
Supabase로 구글 로그인과 학습 기록 저장을 켜는 순서입니다. 계정 만들기와
비밀값 입력은 직접 해야 하는 단계입니다. 30분 정도 걸립니다.

## 구조

```
Android 앱 (화면만 들어 있음)
   │  구글 로그인 → Supabase Auth
   │  학습 기록 읽기/쓰기 → Supabase DB (RLS: 본인 행만)
   │  AI 요청 + 로그인 토큰
   ▼
Vercel 서버 (app/api/*)
   │  1. 토큰 확인  2. consume_ai_quota()로 오늘 사용량 +1 (한도 넘으면 거절)
   ▼
Claude API (ANTHROPIC_API_KEY 는 Vercel에만 있음)
```

서버는 Supabase 비밀 키(service key)를 쓰지 않습니다. 사용자의 로그인 토큰으로만
DB에 접근하고, 사용량 증가는 DB 함수가 처리하므로 사용자가 직접 사용량을 줄이거나
요금제(plan)를 바꿀 수 없습니다.

## 1. Supabase 프로젝트

1. https://supabase.com 에서 새 프로젝트를 만듭니다. 지역은 Northeast Asia (Seoul).
2. **SQL Editor** 에 `supabase/migrations/20261215000000_auth_records_quota.sql`
   내용을 붙여 넣고 Run 합니다.
3. **Project Settings > API Keys** 에서 Project URL과 Publishable key를 적어 둡니다.

하루 AI 사용 한도는 **Table Editor > plan_limits** 에서 숫자만 바꾸면 됩니다.
처음 값은 무료 3회, 구독(pro) 50회입니다. 무료 사용자에게 AI를 막으려면 free를 0으로
바꾸세요. 내 계정을 pro로 바꾸려면 **profiles** 표에서 plan을 `pro`로 고칩니다.

## 2. 구글 로그인

1. https://console.cloud.google.com 에서 프로젝트를 만들고
   **Google Auth Platform > Branding** 에서 앱 이름과 지원 이메일을 넣습니다.
2. **Clients > Create client > Web application** 을 만듭니다.
   - Authorized redirect URIs: `https://<프로젝트>.supabase.co/auth/v1/callback`
     (Supabase의 Google 설정 화면에 정확한 주소가 나옵니다)
3. 만든 Client ID와 Client secret을 Supabase **Authentication > Sign In / Providers > Google**
   에 넣고 켭니다.
4. Supabase **Authentication > URL Configuration**
   - Site URL: Vercel 주소 (예: `https://toeic-mate.vercel.app`)
   - Redirect URLs 에 두 줄 추가:
     - `https://toeic-mate.vercel.app/settings`
     - `com.toeicmate.part5://login-callback` (Android 앱으로 돌아오는 주소)

Android 앱은 시스템 브라우저(Custom Tabs)로 구글 로그인을 연 뒤 위 주소로 앱에
돌아옵니다. 그래서 Android용 OAuth 클라이언트나 SHA-1 등록은 아직 필요 없습니다.

## 3. Vercel 배포

1. https://vercel.com 에서 GitHub로 로그인하고 **Add New > Project** 에서
   `lonedji/toiec_mate` 를 가져옵니다. 설정은 기본값(Next.js) 그대로 둡니다.
2. **Environment Variables** 에 넣습니다.
   - `ANTHROPIC_API_KEY` (비밀값, Production만)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Deploy. 끝나면 나오는 주소(예: `https://toeic-mate.vercel.app`)를 2-4 단계에 넣습니다.
4. 이후 main에 병합할 때마다 자동으로 다시 배포됩니다.

요금: Vercel의 무료(Hobby) 요금제는 비상업용입니다. 테스트는 Hobby로 하고,
유료 구독을 받기 전에 Pro로 바꾸세요. Claude API 콘솔에서도 월 사용 한도를 꼭
걸어 두세요.

## 4. Android 앱 빌드

`.env.example` 을 `.env.local` 로 복사하고 값을 채운 뒤 빌드합니다.
`ANTHROPIC_API_KEY` 는 앱에 들어가지 않습니다 (API 라우트는 앱 빌드에서 빠집니다).

```bash
npm run build:android
npx cap open android
```

앱은 `NEXT_PUBLIC_API_URL` 서버를 기본으로 씁니다. 개발 중 PC 서버로 시험하려면
앱의 **설정 > 고급: AI 서버 주소** 에 PC 주소를 넣고, 비우면 기본 서버로 돌아갑니다.

## 확인

1. 웹(Vercel 주소)과 앱에서 **설정 > 구글로 로그인**
2. 문제를 하나 풀고 Supabase **Table Editor > attempts** 에 행이 생겼는지 확인
3. 로그인 없이 AI 출제를 누르면 "로그인 후 이용" 안내가 나오는지 확인
4. 한도만큼 AI를 쓴 뒤 "오늘 AI 사용 한도" 안내가 나오는지 확인
   (**ai_usage** 표에서 오늘 count 확인)
