-- Preserve avatar visibility choices while removing PostgreSQL's base64 line breaks.
begin;
create or replace function public.community_avatar_get() returns text
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return (select replace(encode(a.image,'base64'),chr(10),'') from community_private.profile_avatars a where a.user_id=auth.uid());
end $$;
create or replace function public.community_content_avatars(p_kind text,p_ids uuid[]) returns table(content_id uuid,image text)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if p_kind not in ('comment','discussion','reply') or p_ids is null or cardinality(p_ids)>25 then raise exception 'Invalid request'; end if;
 return query with visible as (
  select c.id,c.author_id from public.community_comments c join public.community_pages p on p.id=c.page_id and p.enabled
  where p_kind='comment' and c.id=any(p_ids) and c.visibility='visible' and (c.parent_id is null or public.community_parent_visible(c.parent_id,c.page_id))
  union all select d.id,d.author_id from public.community_discussions d where p_kind='discussion' and d.id=any(p_ids) and d.visibility='visible'
  union all select r.id,r.author_id from public.community_discussion_replies r join public.community_discussions d on d.id=r.discussion_id and d.visibility='visible'
  where p_kind='reply' and r.id=any(p_ids) and r.visibility='visible'
 ) select v.id,replace(encode(a.image,'base64'),chr(10),'') from visible v join community_private.profile_avatars a on a.user_id=v.author_id and (a.public_visible or a.user_id=auth.uid())
 where not exists(select 1 from community_private.restricted_users u where u.user_id=v.author_id);
end $$;
-- Decisions are shared with the moderation team; this is not a publication log.
create function public.community_review_suggestion_history() returns table(id uuid,path text,section text,proposal text,source text,status text,created_at timestamptz,reviewed_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 return query select s.id,s.path,s.section,s.proposal,s.source,s.status,s.created_at,s.reviewed_at from community_private.edit_suggestions s where s.status in ('accepted','declined') order by s.reviewed_at desc nulls last,s.id desc limit 100;
end $$;
revoke all on function public.community_review_suggestion_history() from public,anon,authenticated;
grant execute on function public.community_review_suggestion_history() to authenticated;
commit;
