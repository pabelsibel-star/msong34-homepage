-- 게시판 댓글(커뮤니티)과 관리자 답변(문의)
-- 실행 위치: Supabase 대시보드 > SQL Editor (프로젝트 rvhdaenuazhlzxylagjg)
-- boards.sql 을 먼저 실행한 뒤에 실행한다. 여러 번 실행해도 된다.
--
-- 누가 무엇을 쓰는가
--   커뮤니티: 누구나 로그인 없이 글과 댓글을 쓴다. 댓글에도 이름과 댓글 비밀번호를 적는다.
--             댓글 비밀번호는 그 댓글을 지울 때 쓴다.
--   문의:     글은 누구나 쓴다. 답변은 관리자만 단다. 댓글은 없다.
--
-- 관리자 비밀번호
--   홈페이지에는 로그인 화면이 없다. 그래서 관리자는 "관리자 비밀번호" 하나로 확인한다.
--   관리자는 이 비밀번호로 문의 글에 답변을 달고, 비밀글을 연다.
--   비밀번호는 암호화해서 board_admin_secret 에 한 줄로 저장한다. 함수 밖으로 내보내지 않는다.
--   정하기·바꾸기 (대시보드 > SQL Editor 에서만 된다. 홈페이지에서는 부를 수 없다):
--     select public.board_admin_set_password('여기에 10자 이상의 비밀번호');
--   없애기 (홈페이지에서 답변을 못 달게 한다):
--     delete from public.board_admin_secret;
--   틀린 비밀번호가 10분 동안 5번 들어오면 그 10분이 지날 때까지 잠긴다 (마구 넣어 보기를 막는다).
--   잠겨 있어도 대시보드의 Table Editor > board_posts 에서 answer 칸에 답변을 적을 수 있다.
--
-- 대시보드에서 직접 하는 방법 (Table Editor > board_comments)
--   댓글 지우기: 그 줄을 지운다 (스팸, 불법 글 등).

create extension if not exists pgcrypto with schema extensions;

-- ── 댓글 ───────────────────────────────

create table if not exists public.board_comments (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references public.board_posts (id) on delete cascade,
  author     text not null check (char_length(author) between 1 and 30),
  body       text not null check (char_length(body) between 2 and 2000),
  pw_hash    text not null,
  lang       text not null default 'en' check (lang in ('en', 'ko')),
  created_at timestamptz not null default now()
);

comment on table  public.board_comments         is '커뮤니티 글에 달린 댓글. 글을 지우면 댓글도 같이 지워진다';
comment on column public.board_comments.pw_hash is '댓글 비밀번호 (암호화). 댓글을 지울 때 확인한다';
comment on column public.board_comments.lang    is '댓글을 쓴 화면의 언어 (en, ko)';

create index if not exists board_comments_post_idx on public.board_comments (post_id, id);
create index if not exists board_comments_time_idx on public.board_comments (created_at);

-- 행 단위 보안을 켜고 정책은 만들지 않는다: 방문자는 테이블에 직접 닿지 못한다.
alter table public.board_comments enable row level security;
revoke all on table public.board_comments from anon, authenticated;

-- 댓글 목록. 커뮤니티 글의 댓글만 나간다. 오래된 댓글이 위다.
create or replace function public.board_comment_list(p_id bigint)
returns table (id bigint, author text, body text, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select bc.id, bc.author, bc.body, bc.created_at
    from public.board_comments bc
    join public.board_posts bp on bp.id = bc.post_id
   where bc.post_id = p_id
     and bp.board = 'community'
   order by bc.id
   limit 500;
$$;

-- 댓글 쓰기. 새 댓글의 번호를 돌려준다.
create or replace function public.board_comment_write(
  p_id bigint,
  p_author text,
  p_body text,
  p_password text,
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
  if not exists (select 1 from public.board_posts bp where bp.id = p_id and bp.board = 'community') then
    raise exception 'BAD_POST';
  end if;
  if p_password is null or char_length(p_password) < 4 or char_length(p_password) > 72 then
    raise exception 'BAD_PASSWORD';
  end if;
  -- 게시판 전체에 10분 동안 댓글 30개까지
  if (select count(*) from public.board_comments bc
       where bc.created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'RATE_LIMIT';
  end if;
  -- 글 하나에 댓글 500개까지 (목록이 내주는 개수와 같다)
  if (select count(*) from public.board_comments bc where bc.post_id = p_id) >= 500 then
    raise exception 'FULL';
  end if;

  insert into public.board_comments (post_id, author, body, pw_hash, lang)
  values (
    p_id,
    btrim(p_author),
    btrim(p_body),
    extensions.crypt(p_password, extensions.gen_salt('bf')),
    case when p_lang = 'ko' then 'ko' else 'en' end
  )
  returning board_comments.id into v_id;

  return v_id;
end;
$$;

-- 댓글 지우기. 댓글 비밀번호가 맞으면 지우고 true 를 돌려준다.
create or replace function public.board_comment_delete(p_comment_id bigint, p_password text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.board_comments bc
   where bc.id = p_comment_id
     and p_password is not null
     and char_length(p_password) <= 72
     and bc.pw_hash = extensions.crypt(p_password, bc.pw_hash);
  return found;
end;
$$;

-- ── 관리자 비밀번호 ───────────────────────────────

-- 관리자 비밀번호 한 줄 (id 는 늘 true 라서 두 줄이 될 수 없다)
create table if not exists public.board_admin_secret (
  id         boolean primary key default true check (id),
  pw_hash    text not null,
  updated_at timestamptz not null default now()
);

comment on table public.board_admin_secret is '게시판 관리자 비밀번호 (암호화) 한 줄. board_admin_set_password 로만 정한다';

-- 틀린 관리자 비밀번호가 들어온 시각
create table if not exists public.board_admin_tries (
  tried_at timestamptz not null default now()
);

comment on table public.board_admin_tries is '틀린 관리자 비밀번호가 들어온 시각. 10분 동안 5번이면 잠근다';

create index if not exists board_admin_tries_time_idx on public.board_admin_tries (tried_at);

alter table public.board_admin_secret enable row level security;
alter table public.board_admin_tries  enable row level security;
revoke all on table public.board_admin_secret from anon, authenticated;
revoke all on table public.board_admin_tries  from anon, authenticated;

-- 관리자 비밀번호를 정하거나 바꾼다. SQL Editor 에서만 부를 수 있다 (아래에서 방문자의 실행 권한을 뺀다).
create or replace function public.board_admin_set_password(p_password text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_password is null or char_length(p_password) < 10 or char_length(p_password) > 72 then
    raise exception 'The admin password must be 10 to 72 characters long.';
  end if;
  insert into public.board_admin_secret (id, pw_hash)
  values (true, extensions.crypt(p_password, extensions.gen_salt('bf', 10)))
  on conflict (id) do update set pw_hash = excluded.pw_hash, updated_at = now();
  delete from public.board_admin_tries;
end;
$$;

-- 관리자 비밀번호를 확인한다: OK · WRONG(틀림) · LOCKED(잠김) · NO_PASSWORD(아직 안 정함)
-- 틀린 횟수를 적어야 하므로 오류를 내지 않고 글자로 돌려준다 (오류를 내면 적은 것이 되돌려진다).
-- 다른 함수 안에서만 쓴다. 방문자는 직접 부르지 못한다.
create or replace function public.board_admin_try(p_password text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
begin
  select s.pw_hash into v_hash from public.board_admin_secret s where s.id;
  if v_hash is null then
    return 'NO_PASSWORD';
  end if;

  delete from public.board_admin_tries t where t.tried_at < now() - interval '1 day';
  if (select count(*) from public.board_admin_tries t
       where t.tried_at > now() - interval '10 minutes') >= 5 then
    return 'LOCKED';
  end if;

  if p_password is null
     or char_length(p_password) > 72
     or v_hash <> extensions.crypt(p_password, v_hash) then
    insert into public.board_admin_tries default values;
    return 'WRONG';
  end if;

  return 'OK';
end;
$$;

-- 관리자 답변 달기·고치기 (문의 글만).
-- 돌려주는 값: OK · WRONG · LOCKED · NO_PASSWORD · BAD_ANSWER(답변이 2자보다 짧거나 5000자보다 김) · NOT_FOUND(없는 문의 글)
create or replace function public.board_answer_admin(p_id bigint, p_answer text, p_admin_password text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  v_status := public.board_admin_try(p_admin_password);
  if v_status <> 'OK' then
    return v_status;
  end if;
  if p_answer is null or char_length(btrim(p_answer)) < 2 or char_length(p_answer) > 5000 then
    return 'BAD_ANSWER';
  end if;
  -- 답변 시각은 board_posts_touch_answer 가 맞춘다
  update public.board_posts bp
     set answer = btrim(p_answer)
   where bp.id = p_id
     and bp.board = 'inquiry';
  if not found then
    return 'NOT_FOUND';
  end if;
  return 'OK';
end;
$$;

-- 관리자가 글을 읽는다 (비밀글 포함).
-- 돌려주는 값: {"status": "OK", "post": {…board_read 와 같은 칸…}} 또는 {"status": "WRONG" | "LOCKED" | "NO_PASSWORD" | "NOT_FOUND"}
create or replace function public.board_read_admin(p_id bigint, p_admin_password text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  r public.board_posts%rowtype;
begin
  v_status := public.board_admin_try(p_admin_password);
  if v_status <> 'OK' then
    return jsonb_build_object('status', v_status);
  end if;
  select bp.* into r from public.board_posts bp where bp.id = p_id;
  if not found then
    return jsonb_build_object('status', 'NOT_FOUND');
  end if;
  return jsonb_build_object(
    'status', 'OK',
    'post', jsonb_build_object(
      'id', r.id,
      'board', r.board,
      'title', r.title,
      'author', r.author,
      'body', r.body,
      'created_at', r.created_at,
      'is_secret', r.is_secret,
      'answer', r.answer,
      'answered_at', r.answered_at,
      'locked', false,
      'can_manage', true,
      'has_password', r.pw_hash is not null
    )
  );
end;
$$;

revoke all on function public.board_comment_list(bigint) from public, anon, authenticated;
revoke all on function public.board_comment_write(bigint, text, text, text, text) from public, anon, authenticated;
revoke all on function public.board_comment_delete(bigint, text) from public, anon, authenticated;
revoke all on function public.board_admin_set_password(text) from public, anon, authenticated;
revoke all on function public.board_admin_try(text) from public, anon, authenticated;
revoke all on function public.board_answer_admin(bigint, text, text) from public, anon, authenticated;
revoke all on function public.board_read_admin(bigint, text) from public, anon, authenticated;

grant execute on function public.board_comment_list(bigint) to anon, authenticated;
grant execute on function public.board_comment_write(bigint, text, text, text, text) to anon, authenticated;
grant execute on function public.board_comment_delete(bigint, text) to anon, authenticated;
grant execute on function public.board_answer_admin(bigint, text, text) to anon, authenticated;
grant execute on function public.board_read_admin(bigint, text) to anon, authenticated;
-- board_admin_set_password 와 board_admin_try 는 방문자에게 주지 않는다.

-- API 가 새 함수를 바로 알아보게 한다
notify pgrst, 'reload schema';
