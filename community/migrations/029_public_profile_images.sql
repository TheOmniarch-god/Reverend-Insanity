-- Profile images are public alongside visible community content; other account tools remain private.
begin;
alter table community_private.profile_avatars alter column public_visible set default true;
update community_private.profile_avatars set public_visible=true where not public_visible;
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
 ) select v.id,replace(encode(a.image,'base64'),chr(10),'') from visible v join community_private.profile_avatars a on a.user_id=v.author_id
 where not exists(select 1 from community_private.restricted_users u where u.user_id=v.author_id);
end $$;
-- Keep older cached clients from silently claiming a visibility change succeeded.
create or replace function public.community_avatar_visibility_set(p_visible boolean) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_visible is distinct from true then raise exception 'Profile images are public; refresh the page to update profile settings'; end if;
 update community_private.profile_avatars set public_visible=true where user_id=auth.uid();
end $$;
commit;
