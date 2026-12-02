-- Public badges are derived from private role tables, never from display names.
-- Admins are provisioned only by a trusted operator; this migration grants no role.
begin;
create table community_private.admins (user_id uuid primary key, added_at timestamptz not null default now());
revoke all on community_private.admins from public, anon, authenticated;
create function public.community_content_badges(p_kind text, p_ids uuid[])
returns table(content_id uuid, badge text)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if p_kind not in ('comment','discussion','reply') or p_ids is null or cardinality(p_ids)>100 then raise exception 'Invalid request'; end if;
 return query
 with visible_content as (
  select c.id,c.author_id from public.community_comments c join public.community_pages p on p.id=c.page_id and p.enabled
   where p_kind='comment' and c.id=any(p_ids) and c.visibility='visible' and (c.parent_id is null or public.community_parent_visible(c.parent_id,c.page_id))
  union all
  select d.id,d.author_id from public.community_discussions d where p_kind='discussion' and d.id=any(p_ids) and d.visibility='visible'
  union all
  select r.id,r.author_id from public.community_discussion_replies r join public.community_discussions d on d.id=r.discussion_id and d.visibility='visible'
   where p_kind='reply' and r.id=any(p_ids) and r.visibility='visible'
 )
 select v.id,case when a.user_id is not null then 'admin' else 'moderator' end
 from visible_content v left join community_private.admins a on a.user_id=v.author_id
 left join community_private.moderators m on m.user_id=v.author_id
 where (a.user_id is not null or m.user_id is not null)
 and not exists(select 1 from community_private.restricted_users u where u.user_id=v.author_id);
end $$;
revoke all on function public.community_content_badges(text,uuid[]) from public,anon,authenticated;
grant execute on function public.community_content_badges(text,uuid[]) to anon,authenticated;
commit;
