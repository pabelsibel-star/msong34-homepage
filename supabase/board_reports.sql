-- 게시글 신고와 스팸 규칙 (2027-01-03)
--
-- 1. 스팸 규칙: 글쓰기(board_write), 댓글 쓰기(board_comment_write), 글 고치기(board_edit)에 더한다.
--    - 링크: 글 내용에 2개까지, 댓글에 1개까지. 제목과 이름에는 넣지 못한다 (TOO_MANY_LINKS)
--    - 같은 글: 하루 안에 같은 게시판에 같은 내용이 있으면 받지 않는다 (DUPLICATE)
--    - 하루 글 200건, 댓글 500건까지 (RATE_LIMIT). 10분 제한(글 20건, 댓글 30건)은 그대로다
--    방문자의 IP 주소는 보지 않고 저장하지 않는다. 그래서 제한은 게시판 전체의 개수로 센다.
--
-- 2. 신고: 방문자가 글이나 댓글을 신고한다 (board_report). 로그인한 관리자가 목록을 보고(board_report_list)
--    처리했다고 표시한다(board_report_done). 글과 댓글을 지우는 일은 전부터 있는 관리자 지우기로 한다.
--    신고에는 이유와 짧은 설명만 남는다. 신고한 사람의 정보는 남기지 않는다.
--    비밀글과 공지는 신고를 받지 않는다.
--
-- 돌리는 곳: Supabase 대시보드 > SQL Editor. 여러 번 돌려도 된다.

-- ── 스팸 규칙 ───────────────────────────────

-- 글 안의 링크 개수 (http://, https://, www. 으로 시작하는 것)
create or replace function public.board_link_count(p_text text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(*)::integer
    from regexp_matches(coalesce(p_text, ''), '(https?://|www\.)', 'gi');
$$;

-- 다른 함수 안에서만 쓴다
revoke all on function public.board_link_count(text) from public, anon, authenticated;

-- 글 쓰기. 새 글의 번호를 돌려준다. (처음 만든 곳: boards.sql)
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
  -- 한꺼번에 쏟아지는 글 막기: 10분 동안 20건까지, 하루 동안 200건까지
  if (select count(*) from public.board_posts bp
       where bp.created_at > now() - interval '10 minutes') >= 20
     or (select count(*) from public.board_posts bp
          where bp.created_at > now() - interval '24 hours') >= 200 then
    raise exception 'RATE_LIMIT';
  end if;
  -- 링크: 제목과 이름에는 넣지 못하고, 내용에는 2개까지
  if public.board_link_count(p_title) > 0
     or public.board_link_count(p_author) > 0
     or public.board_link_count(p_body) > 2 then
    raise exception 'TOO_MANY_LINKS';
  end if;
  -- 같은 글: 하루 안에 같은 게시판에 같은 내용이 있으면 받지 않는다.
  -- 비밀글과는 견주지 않는다 (비밀글의 내용을 맞혀 볼 수 없게 한다)
  if exists (select 1 from public.board_posts bp
              where bp.board = p_board
                and not bp.is_secret
                and bp.created_at > now() - interval '24 hours'
                and bp.body = btrim(p_body)) then
    raise exception 'DUPLICATE';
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

-- 댓글 쓰기. 새 댓글의 번호를 돌려준다. (처음 만든 곳: board_replies.sql)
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
  -- 게시판 전체에 10분 동안 댓글 30개까지, 하루 동안 500개까지
  if (select count(*) from public.board_comments bc
       where bc.created_at > now() - interval '10 minutes') >= 30
     or (select count(*) from public.board_comments bc
          where bc.created_at > now() - interval '24 hours') >= 500 then
    raise exception 'RATE_LIMIT';
  end if;
  -- 글 하나에 댓글 500개까지 (목록이 내주는 개수와 같다)
  if (select count(*) from public.board_comments bc where bc.post_id = p_id) >= 500 then
    raise exception 'FULL';
  end if;
  -- 링크: 이름에는 넣지 못하고, 댓글에는 1개까지
  if public.board_link_count(p_author) > 0 or public.board_link_count(p_body) > 1 then
    raise exception 'TOO_MANY_LINKS';
  end if;
  -- 같은 댓글: 하루 안에 같은 글에 같은 댓글이 있으면 받지 않는다.
  -- 짧은 댓글(15자 미만)은 여러 사람이 같은 말을 쓸 수 있으므로 견주지 않는다
  if char_length(btrim(p_body)) >= 15
     and exists (select 1 from public.board_comments bc
                  where bc.post_id = p_id
                    and bc.created_at > now() - interval '24 hours'
                    and bc.body = btrim(p_body)) then
    raise exception 'DUPLICATE';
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

-- 손님이 자기 글 고치기. 글 비밀번호로 확인한다. (처음 만든 곳: board_edit_notice.sql)
-- 돌려주는 말: OK 고침, WRONG 비밀번호가 틀림, ANSWERED 답변이 달린 글, BAD_INPUT 제목·내용의 길이가 맞지 않음,
--              TOO_MANY_LINKS 링크가 많음, NOT_FOUND 그런 글이 없음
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
  -- 글쓰기와 같은 링크 규칙
  if public.board_link_count(v_title) > 0 or public.board_link_count(v_body) > 2 then
    return 'TOO_MANY_LINKS';
  end if;
  update public.board_posts bp
     set title = v_title,
         body = v_body,
         edited_at = now()
   where bp.id = p_id;
  return 'OK';
end;
$$;

-- ── 신고 ───────────────────────────────

create table if not exists public.board_reports (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references public.board_posts (id) on delete cascade,
  comment_id bigint references public.board_comments (id) on delete cascade,
  reason     text not null check (reason in ('spam', 'abuse', 'privacy', 'other')),
  note       text check (note is null or char_length(note) between 1 and 200),
  created_at timestamptz not null default now(),
  done_at    timestamptz
);

comment on table  public.board_reports            is '게시판 글·댓글 신고. 신고한 사람의 정보는 남기지 않는다';
comment on column public.board_reports.post_id    is '신고한 글. 댓글 신고이면 그 댓글이 달린 글';
comment on column public.board_reports.comment_id is '신고한 댓글. 글 신고이면 비어 있다';
comment on column public.board_reports.reason     is '이유: spam 광고·스팸, abuse 욕설·비방, privacy 개인정보 노출, other 기타';
comment on column public.board_reports.note       is '신고한 사람이 적은 짧은 설명 (없을 수 있다)';
comment on column public.board_reports.done_at    is '관리자가 처리했다고 표시한 시각. 비어 있으면 처리 전이다';

create index if not exists board_reports_open_idx on public.board_reports (id desc) where done_at is null;
create index if not exists board_reports_target_idx on public.board_reports (post_id, comment_id);
create index if not exists board_reports_comment_idx on public.board_reports (comment_id) where comment_id is not null;
create index if not exists board_reports_time_idx on public.board_reports (created_at);

-- 행 단위 보안을 켜고 정책은 만들지 않는다: 방문자는 테이블에 직접 닿지 못한다.
alter table public.board_reports enable row level security;
revoke all on table public.board_reports from anon, authenticated;

-- 신고하기. 글 신고이면 p_comment_id 를 비운다.
-- 돌려주는 말: OK 받음, BAD_INPUT 이유나 설명이 맞지 않음, NOT_FOUND 그런 글·댓글이 없음(비밀글, 공지 포함),
--              RATE_LIMIT 신고가 너무 많이 들어오고 있음
create or replace function public.board_report(
  p_post_id bigint,
  p_comment_id bigint,
  p_reason text,
  p_note text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  if p_reason is null or p_reason not in ('spam', 'abuse', 'privacy', 'other') then
    return 'BAD_INPUT';
  end if;
  if v_note is not null and char_length(v_note) > 200 then
    return 'BAD_INPUT';
  end if;
  if not exists (select 1 from public.board_posts bp
                  where bp.id = p_post_id
                    and bp.board in ('community', 'inquiry')
                    and not bp.is_secret) then
    return 'NOT_FOUND';
  end if;
  if p_comment_id is not null
     and not exists (select 1 from public.board_comments bc
                      where bc.id = p_comment_id and bc.post_id = p_post_id) then
    return 'NOT_FOUND';
  end if;
  -- 10분 동안 신고 20건까지, 처리 전 신고는 모두 500건까지
  if (select count(*) from public.board_reports br
       where br.created_at > now() - interval '10 minutes') >= 20
     or (select count(*) from public.board_reports br where br.done_at is null) >= 500 then
    return 'RATE_LIMIT';
  end if;
  -- 같은 글·댓글에 처리 전 신고는 5건까지 쌓는다. 넘으면 받은 것으로 하고 더 쌓지 않는다
  if (select count(*) from public.board_reports br
       where br.post_id = p_post_id
         and br.comment_id is not distinct from p_comment_id
         and br.done_at is null) >= 5 then
    return 'OK';
  end if;

  insert into public.board_reports (post_id, comment_id, reason, note)
  values (p_post_id, p_comment_id, p_reason, v_note);
  return 'OK';
end;
$$;

-- 관리자: 처리 전 신고 목록 (새 신고가 위, 100건까지). 표(token)로 확인한다.
-- 돌려주는 것: { status: 'OK', rows: [...] } 또는 { status: 'EXPIRED' }
create or replace function public.board_report_list(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.board_admin_session_ok(p_token) then
    return jsonb_build_object('status', 'EXPIRED');
  end if;
  return jsonb_build_object(
    'status', 'OK',
    'rows', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.id desc)
        from (
          select br.id, br.post_id, br.comment_id, br.reason, br.note, br.created_at,
                 bp.board, bp.title as post_title,
                 bc.author as comment_author, left(bc.body, 200) as comment_body
            from public.board_reports br
            join public.board_posts bp on bp.id = br.post_id
            left join public.board_comments bc on bc.id = br.comment_id
           where br.done_at is null
           order by br.id desc
           limit 100
        ) x
    ), '[]'::jsonb)
  );
end;
$$;

-- 관리자: 신고를 처리했다고 표시한다. 같은 글·댓글에 들어온 처리 전 신고를 함께 표시한다.
-- 글이나 댓글을 지우면 그 신고는 저절로 지워진다 (on delete cascade).
-- 돌려주는 말: OK, EXPIRED 로그인이 끝남, NOT_FOUND 그런 신고가 없음
create or replace function public.board_report_done(p_id bigint, p_token text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.board_reports%rowtype;
begin
  if not public.board_admin_session_ok(p_token) then
    return 'EXPIRED';
  end if;
  select br.* into r from public.board_reports br where br.id = p_id;
  if not found then
    return 'NOT_FOUND';
  end if;
  update public.board_reports br
     set done_at = now()
   where br.post_id = r.post_id
     and br.comment_id is not distinct from r.comment_id
     and br.done_at is null;
  -- 처리한 지 90일이 지난 신고는 지운다
  delete from public.board_reports br where br.done_at < now() - interval '90 days';
  return 'OK';
end;
$$;

revoke all on function public.board_report(bigint, bigint, text, text) from public, anon, authenticated;
revoke all on function public.board_report_list(text) from public, anon, authenticated;
revoke all on function public.board_report_done(bigint, text) from public, anon, authenticated;

grant execute on function public.board_report(bigint, bigint, text, text) to anon, authenticated;
grant execute on function public.board_report_list(text) to anon, authenticated;
grant execute on function public.board_report_done(bigint, text) to anon, authenticated;

notify pgrst, 'reload schema';
