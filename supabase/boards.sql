-- 홈페이지 게시판 (커뮤니티, 문의)
-- 실행 위치: Supabase 대시보드 > SQL Editor (프로젝트 rvhdaenuazhlzxylagjg)
-- 여러 번 실행해도 된다.
--
-- 권한 원칙
--   방문자(anon)와 회원(authenticated)은 테이블을 직접 읽거나 쓰지 못한다.
--   아래 함수로만 글 목록·읽기·쓰기·지우기·답변을 한다.
--   글 비밀번호는 암호화해서 저장하고, 함수 밖으로 내보내지 않는다.
--   비밀글(문의 게시판만)은 비밀번호가 맞거나, 글쓴이 본인이거나, 관리자여야 제목과 내용이 나간다.
--
-- 글을 쓰는 사람은 두 가지다
--   손님(로그인 안 함): 이름과 글 비밀번호를 적는다. 지우기와 비밀글 열기에 그 비밀번호를 쓴다.
--   회원(로그인함): 글 비밀번호가 없다. 글에 회원 번호(user_id)가 붙고, 본인 글은 로그인만으로 열고 지운다.
--   로그인은 Supabase Auth 가 맡는다.
--   지금 홈페이지에는 로그인 화면이 없다 (만들었다가 뺐다). 그래서 지금은 모두 손님으로 글을 쓴다.
--   회원·관리자 규칙은 DB 에만 남아 있고, 손님이 쓰는 방식은 전과 같다.
--   로그인 화면을 다시 넣으려면 git 기록의 커밋 3522ef6 (assets/auth.js, assets/login.js) 을 본다.
--   댓글(커뮤니티)과, 로그인 없이 관리자 비밀번호로 다는 답변(문의)은 board_replies.sql 에 있다.
--   글 고치기와 공지사항 게시판은 board_edit_notice.sql 에 있다 (board_read 를 거기서 다시 만든다).
--
-- 관리자
--   board_admins 테이블에 있는 회원이 관리자다. 관리자는 모든 비밀글을 읽고, 모든 글을 지우고, 문의에 답변을 단다.
--   관리자 넣기 (대시보드 > SQL Editor): 먼저 홈페이지에서 그 이메일로 회원가입을 한 뒤
--     insert into public.board_admins (user_id) select id from auth.users where email = '관리자 이메일';
--   관리자 빼기:
--     delete from public.board_admins where user_id = (select id from auth.users where email = '관리자 이메일');
--
-- 대시보드에서 직접 하는 방법도 그대로 된다 (Table Editor > board_posts)
--   답변 달기: 그 글의 answer 칸에 답변을 적는다. 답변 시각은 자동으로 들어간다.
--   글 지우기: 그 줄을 지운다 (스팸, 불법 글 등).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.board_posts (
  id          bigint generated always as identity primary key,
  board       text not null check (board in ('community', 'inquiry')),
  title       text not null check (char_length(title) between 2 and 120),
  author      text not null check (char_length(author) between 1 and 30),
  body        text not null check (char_length(body) between 5 and 5000),
  pw_hash     text,
  is_secret   boolean not null default false,
  answer      text,
  answered_at timestamptz,
  lang        text not null default 'en' check (lang in ('en', 'ko')),
  created_at  timestamptz not null default now(),
  user_id     uuid references auth.users (id) on delete set null
);

-- 먼저 만들어 둔 테이블에 회원 칸을 더한다. 회원 글은 글 비밀번호가 없으므로 pw_hash 를 비울 수 있게 한다.
alter table public.board_posts add column if not exists user_id uuid references auth.users (id) on delete set null;
alter table public.board_posts alter column pw_hash drop not null;

comment on table  public.board_posts             is '홈페이지 게시판 글 (커뮤니티, 문의)';
comment on column public.board_posts.board       is '게시판: community 커뮤니티, inquiry 문의';
comment on column public.board_posts.title       is '제목';
comment on column public.board_posts.author      is '글쓴이 이름(별명)';
comment on column public.board_posts.body        is '내용';
comment on column public.board_posts.pw_hash     is '글 비밀번호(암호화). 손님 글만 있다. 지우기와 비밀글 열기에 쓴다';
comment on column public.board_posts.is_secret   is '비밀글 여부 (문의 게시판만)';
comment on column public.board_posts.answer      is '회사 답변. 관리자가 홈페이지에서 적거나 Table Editor 에서 적는다';
comment on column public.board_posts.answered_at is '답변 시각. answer 를 고치면 자동으로 바뀐다';
comment on column public.board_posts.lang        is '글을 쓴 화면의 언어 (en, ko)';
comment on column public.board_posts.user_id     is '글을 쓴 회원. 손님 글이거나 회원이 탈퇴했으면 비어 있다';

create index if not exists board_posts_list_idx on public.board_posts (board, id desc);
create index if not exists board_posts_user_idx on public.board_posts (user_id) where user_id is not null;

-- 행 단위 보안을 켜고 정책은 만들지 않는다: 방문자는 테이블에 직접 닿지 못한다.
alter table public.board_posts enable row level security;
revoke all on table public.board_posts from anon, authenticated;

-- 관리자 목록. 여기 있는 회원만 관리자다.
create table if not exists public.board_admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table  public.board_admins         is '게시판 관리자 목록. 줄은 SQL Editor 에서만 넣고 뺀다';
comment on column public.board_admins.user_id is '관리자인 회원';

alter table public.board_admins enable row level security;
revoke all on table public.board_admins from anon, authenticated;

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

-- 지금 로그인한 사람이 관리자인가. 로그인하지 않았으면 false.
create or replace function public.board_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.board_admins ba where ba.user_id = (select auth.uid())
  );
$$;

-- 글 목록. 비밀글은 제목을 내보내지 않는다 (글쓴이 본인과 관리자에게는 내보낸다).
-- coalesce 가 꼭 있어야 한다: 로그인하지 않으면 auth.uid() 가 비어 비교 결과가 "모름"이 되는데,
-- 그때 제목이 새어 나가지 않게 "아니다"로 바꾼다.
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
         case
           when bp.is_secret
                and not coalesce(public.board_is_admin() or bp.user_id = (select auth.uid()), false)
           then null
           else bp.title
         end,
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

-- 글 찾기. 띄어 쓴 낱말이 모두 제목·글쓴이·내용·답변 가운데 어딘가에 들어 있는 글을 돌려준다 (대소문자 구분 없음).
-- 비밀글은 글쓴이로만 찾아진다: 제목이나 내용으로 찾아지면 비밀글에 그 낱말이 있다는 것이 새어 나간다
-- (글쓴이 본인과 관리자에게는 제목과 내용으로도 찾아진다).
-- 찾는 말은 50자까지, 낱말은 다섯 개까지 쓴다. %, _, \ 는 글자 그대로 찾는다. 찾는 말이 비어 있으면 아무 글도 돌려주지 않는다.
-- 돌려주는 칸은 board_list 와 같다.
create or replace function public.board_search(p_board text, p_query text, p_page integer default 1, p_size integer default 10)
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
  with words as (
    select '%' || replace(replace(replace(w, '\', '\\'), '%', '\%'), '_', '\_') || '%' as pattern
      from unnest((regexp_split_to_array(btrim(left(coalesce(p_query, ''), 50)), '\s+'))[1:5]) as w
     where w <> ''
  ),
  posts as (
    select bp.id, bp.title, bp.author, bp.body, bp.answer, bp.created_at, bp.is_secret,
           not (bp.is_secret
                and not coalesce(public.board_is_admin() or bp.user_id = (select auth.uid()), false)) as can_see
      from public.board_posts bp
     where bp.board = p_board
  )
  select p.id,
         case when p.can_see then p.title end,
         p.author,
         p.created_at,
         p.is_secret,
         p.answer is not null,
         count(*) over ()
    from posts p
   where exists (select 1 from words)
     and not exists (
       select 1
         from words w
        where not (
          case
            when p.can_see
            then (p.title || ' ' || p.author || ' ' || p.body || ' ' || coalesce(p.answer, '')) ilike w.pattern
            else p.author ilike w.pattern
          end
        )
     )
   order by p.id desc
   limit least(greatest(coalesce(p_size, 10), 1), 50)
  offset (greatest(coalesce(p_page, 1), 1) - 1) * least(greatest(coalesce(p_size, 10), 1), 50);
$$;

-- 글 하나 읽기. 비밀글은 비밀번호가 맞거나, 글쓴이 본인이거나, 관리자여야 제목·내용·답변이 나간다
-- (아니면 locked = true).
--   can_manage:   글쓴이 본인이거나 관리자다 (비밀번호 없이 지울 수 있다)
--   has_password: 글 비밀번호가 있는 글이다 (손님 글)
-- 돌려주는 칸이 바뀌었으므로 먼저 지우고 다시 만든다.
drop function if exists public.board_read(bigint, text);
create function public.board_read(p_id bigint, p_password text default null)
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
  locked boolean,
  can_manage boolean,
  has_password boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  r public.board_posts%rowtype;
  v_manage boolean;
  v_pw_ok boolean;
begin
  select bp.* into r from public.board_posts bp where bp.id = p_id;
  if not found then
    return;
  end if;

  -- 비어 있는 값끼리 비교하면 "모름"이 나온다. 그때는 항상 "아니다"로 본다.
  v_manage := coalesce(public.board_is_admin() or r.user_id = (select auth.uid()), false);
  v_pw_ok := coalesce(
    r.pw_hash is not null and p_password is not null
      and r.pw_hash = extensions.crypt(p_password, r.pw_hash),
    false);

  if r.is_secret and not (v_manage or v_pw_ok) then
    return query
      select r.id, r.board, null::text, r.author, null::text, r.created_at,
             true, null::text, null::timestamptz, true, false, r.pw_hash is not null;
  else
    return query
      select r.id, r.board, r.title, r.author, r.body, r.created_at,
             r.is_secret, r.answer, r.answered_at, false, v_manage, r.pw_hash is not null;
  end if;
end;
$$;

-- 글 쓰기. 새 글의 번호를 돌려준다.
-- 손님은 글 비밀번호가 꼭 있어야 한다. 회원은 글 비밀번호 없이 쓰고, 글에 회원 번호가 붙는다.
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
  v_uid uuid := auth.uid();
begin
  if p_board is null or p_board not in ('community', 'inquiry') then
    raise exception 'BAD_BOARD';
  end if;
  if v_uid is null
     and (p_password is null or char_length(p_password) < 4 or char_length(p_password) > 72) then
    raise exception 'BAD_PASSWORD';
  end if;
  -- 한꺼번에 쏟아지는 글 막기: 10분 동안 20건까지
  if (select count(*) from public.board_posts bp
       where bp.created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'RATE_LIMIT';
  end if;

  insert into public.board_posts (board, title, author, body, pw_hash, is_secret, lang, user_id)
  values (
    p_board,
    btrim(p_title),
    btrim(p_author),
    btrim(p_body),
    case when v_uid is null then extensions.crypt(p_password, extensions.gen_salt('bf')) end,
    coalesce(p_secret, false) and p_board = 'inquiry',   -- 비밀글은 문의 게시판만
    case when p_lang = 'ko' then 'ko' else 'en' end,
    v_uid
  )
  returning board_posts.id into v_id;

  return v_id;
end;
$$;

-- 글 지우기. 비밀번호가 맞거나, 글쓴이 본인이거나, 관리자이면 지우고 true 를 돌려준다.
create or replace function public.board_delete(p_id bigint, p_password text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.board_posts bp
   where bp.id = p_id
     and (
       coalesce(public.board_is_admin() or bp.user_id = (select auth.uid()), false)
       or coalesce(
            bp.pw_hash is not null and p_password is not null
              and bp.pw_hash = extensions.crypt(p_password, bp.pw_hash),
            false)
     );
  return found;
end;
$$;

-- 답변 달기 (관리자만). 빈 글을 넣으면 답변을 지운다. 답변 시각은 위의 트리거가 맞춘다.
create or replace function public.board_answer(p_id bigint, p_answer text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.board_is_admin() then
    raise exception 'NOT_ADMIN';
  end if;
  if p_answer is not null and char_length(p_answer) > 5000 then
    raise exception 'BAD_ANSWER';
  end if;
  update public.board_posts bp
     set answer = nullif(btrim(coalesce(p_answer, '')), '')
   where bp.id = p_id;
  return found;
end;
$$;

revoke all on function public.board_is_admin() from public;
revoke all on function public.board_list(text, integer, integer) from public;
revoke all on function public.board_search(text, text, integer, integer) from public;
revoke all on function public.board_read(bigint, text) from public;
revoke all on function public.board_write(text, text, text, text, text, boolean, text) from public;
revoke all on function public.board_delete(bigint, text) from public;
revoke all on function public.board_answer(bigint, text) from public;
revoke all on function public.board_posts_touch_answer() from public;

grant execute on function public.board_is_admin() to anon, authenticated;
grant execute on function public.board_list(text, integer, integer) to anon, authenticated;
grant execute on function public.board_search(text, text, integer, integer) to anon, authenticated;
grant execute on function public.board_read(bigint, text) to anon, authenticated;
grant execute on function public.board_write(text, text, text, text, text, boolean, text) to anon, authenticated;
grant execute on function public.board_delete(bigint, text) to anon, authenticated;
grant execute on function public.board_answer(bigint, text) to authenticated;

-- API 가 새 함수를 바로 알아보게 한다
notify pgrst, 'reload schema';
