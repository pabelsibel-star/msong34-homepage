-- 홈페이지 게시판 (커뮤니티, 문의)
-- 실행 위치: Supabase 대시보드 > SQL Editor (프로젝트 rvhdaenuazhlzxylagjg)
-- 여러 번 실행해도 된다.
--
-- 권한 원칙
--   방문자(anon)는 테이블을 직접 읽거나 쓰지 못한다.
--   아래 함수 네 개로만 글 목록·읽기·쓰기·지우기를 한다.
--   글 비밀번호는 암호화해서 저장하고, 함수 밖으로 내보내지 않는다.
--   비밀글(문의 게시판만)은 비밀번호가 맞아야 제목과 내용이 나간다.
--
-- 회사가 하는 일 (대시보드 > Table Editor > board_posts)
--   답변 달기: 그 글의 answer 칸에 답변을 적는다. 답변 시각은 자동으로 들어간다.
--   글 지우기: 그 줄을 지운다 (스팸, 불법 글 등).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.board_posts (
  id          bigint generated always as identity primary key,
  board       text not null check (board in ('community', 'inquiry')),
  title       text not null check (char_length(title) between 2 and 120),
  author      text not null check (char_length(author) between 1 and 30),
  body        text not null check (char_length(body) between 5 and 5000),
  pw_hash     text not null,
  is_secret   boolean not null default false,
  answer      text,
  answered_at timestamptz,
  lang        text not null default 'en' check (lang in ('en', 'ko')),
  created_at  timestamptz not null default now()
);

comment on table  public.board_posts             is '홈페이지 게시판 글 (커뮤니티, 문의)';
comment on column public.board_posts.board       is '게시판: community 커뮤니티, inquiry 문의';
comment on column public.board_posts.title       is '제목';
comment on column public.board_posts.author      is '글쓴이 이름(별명)';
comment on column public.board_posts.body        is '내용';
comment on column public.board_posts.pw_hash     is '글 비밀번호(암호화). 지우기와 비밀글 열기에 쓴다';
comment on column public.board_posts.is_secret   is '비밀글 여부 (문의 게시판만)';
comment on column public.board_posts.answer      is '회사 답변. Table Editor 에서 적는다';
comment on column public.board_posts.answered_at is '답변 시각. answer 를 고치면 자동으로 바뀐다';
comment on column public.board_posts.lang        is '글을 쓴 화면의 언어 (en, ko)';

create index if not exists board_posts_list_idx on public.board_posts (board, id desc);

-- 행 단위 보안을 켜고 정책은 만들지 않는다: 방문자는 테이블에 직접 닿지 못한다.
alter table public.board_posts enable row level security;
revoke all on table public.board_posts from anon, authenticated;

-- answer 를 적거나 고치면 답변 시각을 맞춘다
create or replace function public.board_posts_touch_answer()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.answer is distinct from old.answer then
    if new.answer is null or btrim(new.answer) = '' then
      new.answer := null;
      new.answered_at := null;
    else
      new.answered_at := now();
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists board_posts_touch_answer on public.board_posts;
create trigger board_posts_touch_answer
  before update on public.board_posts
  for each row execute function public.board_posts_touch_answer();

-- 글 목록. 비밀글은 제목을 내보내지 않는다.
create or replace function public.board_list(p_board text, p_page integer default 1, p_size integer default 15)
returns table (
  id bigint,
  title text,
  author text,
  created_at timestamptz,
  is_secret boolean,
  answered boolean,
  total bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select bp.id,
         case when bp.is_secret then null else bp.title end,
         bp.author,
         bp.created_at,
         bp.is_secret,
         bp.answer is not null,
         count(*) over ()
    from public.board_posts bp
   where bp.board = p_board
   order by bp.id desc
   limit least(greatest(coalesce(p_size, 15), 1), 50)
  offset (greatest(coalesce(p_page, 1), 1) - 1) * least(greatest(coalesce(p_size, 15), 1), 50);
$$;

-- 글 하나 읽기. 비밀글은 비밀번호가 맞아야 제목·내용·답변이 나간다 (아니면 locked = true).
create or replace function public.board_read(p_id bigint, p_password text default null)
returns table (
  id bigint,
  board text,
  title text,
  author text,
  body text,
  created_at timestamptz,
  is_secret boolean,
  answer text,
  answered_at timestamptz,
  locked boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  r public.board_posts%rowtype;
begin
  select bp.* into r from public.board_posts bp where bp.id = p_id;
  if not found then
    return;
  end if;

  if r.is_secret
     and (p_password is null or r.pw_hash <> extensions.crypt(p_password, r.pw_hash)) then
    return query
      select r.id, r.board, null::text, r.author, null::text, r.created_at,
             true, null::text, null::timestamptz, true;
  else
    return query
      select r.id, r.board, r.title, r.author, r.body, r.created_at,
             r.is_secret, r.answer, r.answered_at, false;
  end if;
end;
$$;

-- 글 쓰기. 새 글의 번호를 돌려준다.
create or replace function public.board_write(
  p_board text,
  p_title text,
  p_author text,
  p_body text,
  p_password text,
  p_secret boolean default false,
  p_lang text default 'en'
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  if p_board is null or p_board not in ('community', 'inquiry') then
    raise exception 'BAD_BOARD';
  end if;
  if p_password is null or char_length(p_password) < 4 or char_length(p_password) > 72 then
    raise exception 'BAD_PASSWORD';
  end if;
  -- 한꺼번에 쏟아지는 글 막기: 10분 동안 20건까지
  if (select count(*) from public.board_posts bp
       where bp.created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'RATE_LIMIT';
  end if;

  insert into public.board_posts (board, title, author, body, pw_hash, is_secret, lang)
  values (
    p_board,
    btrim(p_title),
    btrim(p_author),
    btrim(p_body),
    extensions.crypt(p_password, extensions.gen_salt('bf')),
    coalesce(p_secret, false) and p_board = 'inquiry',   -- 비밀글은 문의 게시판만
    case when p_lang = 'ko' then 'ko' else 'en' end
  )
  returning board_posts.id into v_id;

  return v_id;
end;
$$;

-- 글 지우기. 비밀번호가 맞으면 지우고 true 를 돌려준다.
create or replace function public.board_delete(p_id bigint, p_password text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_password is null then
    return false;
  end if;
  delete from public.board_posts bp
   where bp.id = p_id
     and bp.pw_hash = extensions.crypt(p_password, bp.pw_hash);
  return found;
end;
$$;

revoke all on function public.board_list(text, integer, integer) from public;
revoke all on function public.board_read(bigint, text) from public;
revoke all on function public.board_write(text, text, text, text, text, boolean, text) from public;
revoke all on function public.board_delete(bigint, text) from public;
revoke all on function public.board_posts_touch_answer() from public;

grant execute on function public.board_list(text, integer, integer) to anon, authenticated;
grant execute on function public.board_read(bigint, text) to anon, authenticated;
grant execute on function public.board_write(text, text, text, text, text, boolean, text) to anon, authenticated;
grant execute on function public.board_delete(bigint, text) to anon, authenticated;

-- API 가 새 함수를 바로 알아보게 한다
notify pgrst, 'reload schema';
