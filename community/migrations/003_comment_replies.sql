-- One-level replies; existing public writes remain disabled until explicitly enabled.
begin;
alter table public.community_comments add column parent_id uuid;
alter table public.community_comments add constraint community_comment_id_page_unique unique(id,page_id);
alter table public.community_comments add constraint community_reply_same_page foreign key(parent_id,page_id) references public.community_comments(id,page_id);
alter table public.community_comments add constraint community_reply_not_self check(parent_id is null or parent_id<>id);
create index community_comments_parent_idx on public.community_comments(parent_id) where parent_id is not null;
grant select(parent_id) on public.community_comments to anon, authenticated;
-- RLS cannot query the same table recursively. This limited helper answers only
-- whether a root comment is publicly visible in an enabled page, never its content.
create function public.community_parent_visible(p_parent uuid,p_page text)
returns boolean language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select exists(select 1 from public.community_comments c join public.community_pages p on p.id=c.page_id
   where c.id=p_parent and c.page_id=p_page and c.parent_id is null and c.visibility='visible' and p.enabled)
$$;
revoke all on function public.community_parent_visible(uuid,text) from public,anon,authenticated;
grant execute on function public.community_parent_visible(uuid,text) to anon,authenticated;
drop policy community_comments_public_read on public.community_comments;
create policy community_comments_public_read on public.community_comments for select to anon,authenticated using (
 visibility='visible' and exists(select 1 from public.community_pages p where p.id=community_comments.page_id)
 and (parent_id is null or public.community_parent_visible(parent_id,page_id))
);
create function public.community_post_reply(p_parent_id uuid,p_display_name text,p_body text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare parent_page text; reply_id uuid;
begin
 select c.page_id into parent_page from public.community_comments c join public.community_pages p on p.id=c.page_id
 where c.id=p_parent_id and c.parent_id is null and c.visibility='visible' and p.enabled for update of c;
 if parent_page is null then raise exception 'Comment unavailable'; end if;
 -- Reuse the same author, restriction, write-switch, validation and throttle checks.
 reply_id:=public.community_post_comment(parent_page,p_display_name,p_body,p_spoiler);
 update public.community_comments set parent_id=p_parent_id where id=reply_id;
 return reply_id;
end $$;
revoke all on function public.community_post_reply(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function public.community_post_reply(uuid,text,text,boolean) to authenticated;
-- A visible reply must not be reportable if its parent is hidden.
create or replace function public.community_report_comment(p_comment_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); new_id uuid;
begin
 if actor is null or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Reporting is unavailable'; end if;
 if p_reason is null or length(btrim(p_reason)) not between 1 and 1000 then raise exception 'Invalid report'; end if;
 if not exists(select 1 from public.community_comments c join public.community_pages p on p.id=c.page_id where c.id=p_comment_id and c.visibility='visible' and p.enabled and (c.parent_id is null or public.community_parent_visible(c.parent_id,c.page_id))) then raise exception 'Comment unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,1));
 if exists(select 1 from community_private.reports where reporter_id=actor and created_at>now()-interval '30 seconds') or (select count(*) from community_private.reports where reporter_id=actor and created_at>now()-interval '1 day')>=20 then raise exception 'Reporting limit reached'; end if;
 insert into community_private.reports(comment_id,reporter_id,reason) values(p_comment_id,actor,btrim(p_reason)) returning id into new_id;
 return new_id;
end $$;
commit;
