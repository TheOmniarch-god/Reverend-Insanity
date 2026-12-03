-- Owners can see their private avatar on their own visible posts and replies; public visibility remains opt-in.
begin;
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
 ) select v.id,replace(encode(a.image,'base64'),E'\n','') from visible v join community_private.profile_avatars a on a.user_id=v.author_id and (a.public_visible or a.user_id=auth.uid())
 where not exists(select 1 from community_private.restricted_users u where u.user_id=v.author_id);
end $$;
commit;
