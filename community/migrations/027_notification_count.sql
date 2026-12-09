-- Count all visible unread replies, not just the first page of the activity list.
begin;
create or replace function public.community_unread_count() returns bigint language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
declare total bigint;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select (select count(*) from community_private.inbox_events n where n.recipient_id=auth.uid() and n.read_at is null and (n.kind<>'suggestion_review_needed' or exists(select 1 from community_private.moderators m where m.user_id=auth.uid()))) +
 (select count(*) from community_private.notifications n where n.recipient_id=auth.uid() and n.read_at is null) +
 (select count(*) from community_private.activity_notifications n
 left join public.community_comments c on n.kind='comment_reply' and c.id=n.target_id and c.visibility='visible'
 left join public.community_comments parent on parent.id=c.parent_id and parent.visibility='visible'
 left join public.community_pages p on p.id=c.page_id and p.enabled
 left join public.community_discussion_replies r on n.kind='discussion_reply' and r.id=n.target_id and r.visibility='visible'
 left join public.community_discussions d on d.id=r.discussion_id and d.visibility='visible'
 where n.recipient_id=auth.uid() and n.read_at is null and ((c.id is not null and parent.id is not null and p.id is not null) or d.id is not null)) into total;
 return total;
end $$;
commit;
