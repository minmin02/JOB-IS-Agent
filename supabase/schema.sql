-- ============================================================
-- CareerAI - Supabase 초기 스키마
-- Supabase 대시보드 → SQL Editor에서 실행하세요
-- ============================================================

-- ─────────────────────────────────────────────
-- 1. profiles 테이블
-- ─────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid references auth.users on delete cascade not null primary key,
  name        text,
  nickname    text,
  bio         text,
  grade       text,
  avatar_url  text,
  created_at  timestamptz default now()
);

-- RLS 활성화
alter table public.profiles enable row level security;

-- 본인 프로필만 조회/수정 허용
create policy "본인 프로필 조회" on public.profiles
  for select using (auth.uid() = id);

create policy "본인 프로필 삽입" on public.profiles
  for insert with check (auth.uid() = id);

create policy "본인 프로필 수정" on public.profiles
  for update using (auth.uid() = id);


-- ─────────────────────────────────────────────
-- 2. roadmaps 테이블
-- ─────────────────────────────────────────────
create table if not exists public.roadmaps (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references public.profiles (id) on delete cascade not null,
  name        text not null,
  age         int,
  education   text,
  career      text not null,
  goal        text,
  concerns    text,
  grade_type  text,           -- 'junior' | 'senior' | null
  result      jsonb not null, -- RoadmapItem[] JSON 배열
  created_at  timestamptz default now()
);

-- RLS 활성화
alter table public.roadmaps enable row level security;

-- 본인 로드맵만 조회/삽입 허용
create policy "본인 로드맵 조회" on public.roadmaps
  for select using (auth.uid() = user_id);

create policy "본인 로드맵 삽입" on public.roadmaps
  for insert with check (auth.uid() = user_id);

create policy "본인 로드맵 삭제" on public.roadmaps
  for delete using (auth.uid() = user_id);


-- ─────────────────────────────────────────────
-- 3. 신규 가입 시 profiles 자동 생성 트리거
--    (소셜 로그인 / 이메일 확인 후 로그인 케이스 대응)
-- ─────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, nickname, grade)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'grade'
  )
  on conflict (id) do nothing; -- 이미 있으면 무시
  return new;
end;
$$;

-- 기존 트리거 제거 후 재생성
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─────────────────────────────────────────────
-- ★ Supabase 대시보드 추가 설정 (SQL로 불가, UI 필요)
-- ─────────────────────────────────────────────
-- Authentication → Providers
--   ✅ Google   : Client ID / Secret 입력
--   ✅ Kakao    : Client ID / Secret 입력
--
-- Authentication → URL Configuration
--   Site URL      : http://localhost:3000 (개발) / 배포 URL (프로덕션)
--   Redirect URLs : http://localhost:3000/auth/callback
--                   https://your-domain.com/auth/callback
-- ─────────────────────────────────────────────
