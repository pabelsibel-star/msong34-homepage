-- 홈페이지 문의 저장 테이블
-- 실행 위치: Supabase 대시보드 > SQL Editor (프로젝트 rvhdaenuazhlzxylagjg)
-- 여러 번 실행해도 된다.
--
-- 권한 원칙
--   방문자(anon)는 글을 쓰기만 한다. 읽기·고치기·지우기는 못 한다.
--   글은 회사가 대시보드의 Table Editor 에서 본다.

create table if not exists public.inquiries (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 1 and 80),
  contact    text not null check (char_length(contact) between 3 and 120),
  message    text not null check (char_length(message) between 5 and 4000),
  lang       text not null default 'en' check (lang in ('en', 'ko'))
);

comment on table  public.inquiries            is '홈페이지 문의';
comment on column public.inquiries.name       is '보낸 사람 이름';
comment on column public.inquiries.contact    is '회신받을 이메일 또는 전화번호';
comment on column public.inquiries.message    is '문의 내용';
comment on column public.inquiries.lang       is '글을 쓴 화면의 언어 (en, ko)';

-- 행 단위 보안을 켠다. 아래 정책에 없는 동작은 모두 막힌다.
alter table public.inquiries enable row level security;

revoke all on table public.inquiries from anon, authenticated;
grant insert on table public.inquiries to anon, authenticated;

drop policy if exists "visitors can submit an inquiry" on public.inquiries;
create policy "visitors can submit an inquiry"
  on public.inquiries
  for insert
  to anon, authenticated
  with check (true);

-- 읽기(select) 정책은 일부러 만들지 않는다: 방문자는 다른 사람의 문의를 볼 수 없다.
