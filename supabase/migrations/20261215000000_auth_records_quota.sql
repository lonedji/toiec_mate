-- TOEIC MATE 1단계: 로그인 사용자 프로필, 학습 기록, AI 사용량 제한
-- Supabase 대시보드 > SQL Editor 에 붙여 넣어 한 번 실행합니다.
-- 모든 표는 RLS로 본인 행만 읽고 쓸 수 있습니다. 서버는 비밀 키(service key) 없이
-- 사용자의 로그인 토큰으로만 접근합니다.

-- 요금제별 하루 AI 사용 한도. 대시보드 Table Editor 에서 숫자만 바꾸면 바로 적용됩니다.
create table public.plan_limits (
  plan text primary key,
  daily_limit integer not null check (daily_limit >= 0)
);
insert into public.plan_limits (plan, daily_limit) values ('free', 3), ('pro', 50);
alter table public.plan_limits enable row level security;
create policy "로그인 사용자는 한도를 읽을 수 있음" on public.plan_limits
  for select to authenticated using (true);

-- plan 은 사용자가 바꿀 수 없습니다 (update 정책 없음). 3단계에서 결제 확인 후 서버가 바꿉니다.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'free' references public.plan_limits (plan),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "본인 프로필 읽기" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 사용자가 스캔하거나 AI가 만들어 준 문제 (기본 문제는 앱에 들어 있어 저장하지 않음)
create table public.user_questions (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) <= 100),
  type text not null check (char_length(type) <= 40),
  sentence text not null check (char_length(sentence) <= 1000),
  choices jsonb not null check (jsonb_typeof(choices) = 'array' and jsonb_array_length(choices) = 4),
  answer smallint not null check (answer between 0 and 3),
  explanation text not null default '' check (char_length(explanation) <= 3000),
  translation text not null default '' check (char_length(translation) <= 2000),
  source text not null check (source in ('scan', 'ai')),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.user_questions enable row level security;
create policy "본인 문제 읽기" on public.user_questions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 문제 추가" on public.user_questions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 문제 삭제" on public.user_questions
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 풀이 기록
create table public.attempts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) <= 100),
  question_id text not null check (char_length(question_id) <= 100),
  selected smallint check (selected between 0 and 3),
  correct boolean not null,
  source text not null check (source in ('scan', 'app')),
  mistake text check (char_length(mistake) <= 2000),
  created_at timestamptz not null,
  primary key (user_id, id)
);
create index attempts_user_created on public.attempts (user_id, created_at);
alter table public.attempts enable row level security;
create policy "본인 기록 읽기" on public.attempts
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "본인 기록 추가" on public.attempts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "본인 기록 삭제" on public.attempts
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 하루 AI 사용량 (한국 시간 기준). 사용자는 읽기만 하고, 늘리는 것은 아래 함수만 합니다.
create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  count integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
create policy "본인 사용량 읽기" on public.ai_usage
  for select to authenticated using ((select auth.uid()) = user_id);

-- AI 호출 1회를 기록합니다. 한도 안이면 allowed = true.
-- 확인과 증가를 한 문장으로 처리해 동시에 여러 번 요청해도 한도를 넘지 않습니다.
create function public.consume_ai_quota()
returns table (allowed boolean, used_today integer, max_per_day integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'Asia/Seoul')::date;
  lim integer;
  n integer;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  select l.daily_limit into lim
    from public.profiles p
    join public.plan_limits l on l.plan = p.plan
   where p.id = uid;
  if lim is null then
    select l.daily_limit into lim from public.plan_limits l where l.plan = 'free';
  end if;
  lim := coalesce(lim, 0);

  if lim > 0 then
    insert into public.ai_usage as u (user_id, day, count)
    values (uid, today, 1)
    on conflict (user_id, day) do update
      set count = u.count + 1
      where u.count < lim
    returning u.count into n;
  end if;

  if n is not null then
    return query select true, n, lim;
  else
    select u.count into n from public.ai_usage u where u.user_id = uid and u.day = today;
    return query select false, coalesce(n, 0), lim;
  end if;
end;
$$;
revoke execute on function public.consume_ai_quota() from public, anon;
grant execute on function public.consume_ai_quota() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
