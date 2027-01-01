-- 글 고치기와 공지사항 게시판
-- boards.sql, board_replies.sql 을 돌린 뒤에 Supabase 대시보드의 SQL Editor 에서 이 파일을 한 번 돌린다.
-- 앞의 두 파일을 다시 돌렸으면 이 파일도 다시 돌린다 (board_read, board_read_session 을 여기서 다시 만든다).
--
-- 글 고치기
--   손님이 쓴 글은 글 비밀번호가 맞으면 제목과 내용을 고친다 (board_edit). 이름과 비밀글 여부는 못 고친다.
--   답변이 달린 문의 글은 고치지 못한다 (답변과 글이 어긋나지 않게).
--   고친 글에는 고친 시각(edited_at)이 남고, 화면에 "고침"이라고 보인다.
-- 공지사항 게시판 (board = 'notice')
--   로그인한 관리자만 쓰고(board_notice_write), 고치고(board_edit_session), 지운다(board_delete_session).
--   읽기·목록·찾기는 다른 게시판과 같은 함수를 쓴다 (board_read, board_list, board_search).
--   손님의 board_write 는 community 와 inquiry 만 받으므로 공지는 쓰지 못한다. 공지에는 댓글과 답변이 없다.

alter table public.board_posts add column if not exists edited_at timestamptz;

alter table public.board_posts drop constraint if exists board_posts_board_check;
alter table public.board_posts
  add constraint board_posts_board_check check (board in ('community', 'inquiry', 'notice'));

-- 글 하나 읽기: boards.sql 의 board_read 에 edited_at 칸을 더했다. 나머지는 같다.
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
  has_password boolean,
  edited_at timestamptz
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
             true, null::text, null::timestamptz, true, false, r.pw_hash is not null,
             null::timestamptz;
  else
    return query
      select r.id, r.board, r.title, r.author, r.body, r.created_at,
             r.is_secret, r.answer, r.answered_at, false, v_manage, r.pw_hash is not null,
             r.edited_at;
  end if;
end;
$$;

-- 관리자가 표(token)로 글 읽기: board_replies.sql 의 board_read_session 에 edited_at 을 더했다.
create or replace function public.board_read_session(p_id bigint, p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r public.board_posts%rowtype;
begin
  if not public.board_admin_session_ok(p_token) then
    return jsonb_build_object('status', 'EXPIRED');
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
      'has_password', r.pw_hash is not null,
      'edited_at', r.edited_at
    )
  );
end;
$$;

-- 손님이 자기 글 고치기. 글 비밀번호로 확인한다.
-- 돌려주는 말: OK 고침, WRONG 비밀번호가 틀림, ANSWERED 답변이 달린 글, BAD_INPUT 제목·내용의 길이가 맞지 않음,
--              NOT_FOUND 그런 글이 없음
create or replace function public.board_edit(p_id bigint, p_password text, p_title text, p_body text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.board_posts%rowtype;
  v_title text := btrim(coalesce(p_title, ''));
  v_body text := btrim(coalesce(p_body, ''));
begin
  select bp.* into r from public.board_posts bp where bp.id = p_id;
  if not found then
    return 'NOT_FOUND';
  end if;
  if not coalesce(
       r.pw_hash is not null and p_password is not null
         and r.pw_hash = extensions.crypt(p_password, r.pw_hash),
       false) then
    return 'WRONG';
  end if;
  if r.answer is not null then
    return 'ANSWERED';
  end if;
  -- board_posts 의 길이 제한과 같은 기준
  if char_length(v_title) not between 2 and 120 or char_length(v_body) not between 5 and 5000 then
    return 'BAD_INPUT';
  end if;
  update public.board_posts bp
     set title = v_title,
         body = v_body,
         edited_at = now()
   where bp.id = p_id;
  return 'OK';
end;
$$;

-- 관리자가 공지 고치기. 손님이 쓴 글은 관리자도 고치지 못한다 (지울 수만 있다).
-- 돌려주는 말: OK, EXPIRED 로그인이 끝남, NOT_ALLOWED 공지가 아님, BAD_INPUT, NOT_FOUND
create or replace function public.board_edit_session(p_id bigint, p_token text, p_title text, p_body text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.board_posts%rowtype;
  v_title text := btrim(coalesce(p_title, ''));
  v_body text := btrim(coalesce(p_body, ''));
begin
  if not public.board_admin_session_ok(p_token) then
    return 'EXPIRED';
  end if;
  select bp.* into r from public.board_posts bp where bp.id = p_id;
  if not found then
    return 'NOT_FOUND';
  end if;
  if r.board <> 'notice' then
    return 'NOT_ALLOWED';
  end if;
  if char_length(v_title) not between 2 and 120 or char_length(v_body) not between 5 and 5000 then
    return 'BAD_INPUT';
  end if;
  update public.board_posts bp
     set title = v_title,
         body = v_body,
         edited_at = now()
   where bp.id = p_id;
  return 'OK';
end;
$$;

-- 관리자가 공지 쓰기. 글쓴이는 회사 이름으로 들어간다.
-- 돌려주는 값: {"status": "OK", "id": 새 글의 번호} 또는 {"status": "EXPIRED" | "BAD_INPUT"}
create or replace function public.board_notice_write(p_token text, p_title text, p_body text, p_lang text default 'en')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_title text := btrim(coalesce(p_title, ''));
  v_body text := btrim(coalesce(p_body, ''));
begin
  if not public.board_admin_session_ok(p_token) then
    return jsonb_build_object('status', 'EXPIRED');
  end if;
  if char_length(v_title) not between 2 and 120 or char_length(v_body) not between 5 and 5000 then
    return jsonb_build_object('status', 'BAD_INPUT');
  end if;
  insert into public.board_posts (board, title, author, body, pw_hash, is_secret, lang)
  values (
    'notice',
    v_title,
    case when p_lang = 'ko' then '엠송삼사' else 'MSong34' end,
    v_body,
    null,
    false,
    case when p_lang = 'ko' then 'ko' else 'en' end
  )
  returning board_posts.id into v_id;
  return jsonb_build_object('status', 'OK', 'id', v_id);
end;
$$;

revoke all on function public.board_read(bigint, text) from public, anon, authenticated;
revoke all on function public.board_read_session(bigint, text) from public, anon, authenticated;
revoke all on function public.board_edit(bigint, text, text, text) from public, anon, authenticated;
revoke all on function public.board_edit_session(bigint, text, text, text) from public, anon, authenticated;
revoke all on function public.board_notice_write(text, text, text, text) from public, anon, authenticated;

grant execute on function public.board_read(bigint, text) to anon, authenticated;
grant execute on function public.board_read_session(bigint, text) to anon, authenticated;
grant execute on function public.board_edit(bigint, text, text, text) to anon, authenticated;
grant execute on function public.board_edit_session(bigint, text, text, text) to anon, authenticated;
grant execute on function public.board_notice_write(text, text, text, text) to anon, authenticated;

-- API 가 새 함수를 바로 알아보게 한다
notify pgrst, 'reload schema';
