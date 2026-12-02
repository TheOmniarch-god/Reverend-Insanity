-- Existing profile images remain private until their owner opts in explicitly.
begin;
alter table community_private.profile_avatars add column public_visible boolean not null default false;
create function public.community_avatar_visibility_get() returns boolean
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return coalesce((select public_visible from community_private.profile_avatars where user_id=auth.uid()),false);
end $$;
create function public.community_avatar_visibility_set(p_visible boolean) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_visible is null then raise exception 'Invalid setting'; end if;
 update community_private.profile_avatars set public_visible=p_visible where user_id=auth.uid();
 if not found and p_visible then raise exception 'Upload an image first'; end if;
end $$;
create function public.community_content_avatars(p_kind text,p_ids uuid[]) returns table(content_id uuid,image text)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if p_kind not in ('comment','discussion','reply') or p_ids is null or cardinality(p_ids)>25 then raise exception 'Invalid request'; end if;
 return query with visible as (
  select c.id,c.author_id from public.community_comments c join public.community_pages p on p.id=c.page_id and p.enabled
  where p_kind='comment' and c.id=any(p_ids) and c.visibility='visible' and (c.parent_id is null or public.community_parent_visible(c.parent_id,c.page_id))
  union all select d.id,d.author_id from public.community_discussions d where p_kind='discussion' and d.id=any(p_ids) and d.visibility='visible'
  union all select r.id,r.author_id from public.community_discussion_replies r join public.community_discussions d on d.id=r.discussion_id and d.visibility='visible'
  where p_kind='reply' and r.id=any(p_ids) and r.visibility='visible'
 ) select v.id,replace(encode(a.image,'base64'),E'\n','') from visible v join community_private.profile_avatars a on a.user_id=v.author_id and a.public_visible
 where not exists(select 1 from community_private.restricted_users u where u.user_id=v.author_id);
end $$;
revoke all on function public.community_avatar_visibility_get(),public.community_avatar_visibility_set(boolean),public.community_content_avatars(text,uuid[]) from public,anon,authenticated;
grant execute on function public.community_avatar_visibility_get(),public.community_avatar_visibility_set(boolean) to authenticated;
grant execute on function public.community_content_avatars(text,uuid[]) to anon,authenticated;
commit;
