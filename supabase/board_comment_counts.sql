-- 게시판 목록의 댓글 수
-- boards.sql, board_replies.sql 을 돌린 뒤에 Supabase 대시보드의 SQL Editor 에서 이 파일을 한 번 돌린다.
--
-- 목록의 제목 옆에 댓글 수를 보여 주려고, 화면에 보이는 글들의 댓글 수를 한 번에 센다.
--   글 번호를 묶어서 받는다. 한 번에 50건까지만 센다 (목록은 한 번에 10건을 부른다).
--   커뮤니티 글의 댓글만 센다 (board_comment_list 와 같다). 댓글이 없는 글은 줄이 나오지 않는다.
--   댓글의 글쓴이나 내용은 나가지 않는다. 수만 나간다.

create or replace function public.board_comment_counts(p_ids bigint[])
returns table (post_id bigint, comments bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select bc.post_id, count(*)
    from public.board_comments bc
    join public.board_posts bp on bp.id = bc.post_id
   where bc.post_id = any (p_ids[1:50])
     and bp.board = 'community'
   group by bc.post_id;
$$;

revoke all on function public.board_comment_counts(bigint[]) from public, anon, authenticated;
grant execute on function public.board_comment_counts(bigint[]) to anon, authenticated;
