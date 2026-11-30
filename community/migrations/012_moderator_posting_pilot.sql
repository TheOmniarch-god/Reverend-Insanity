-- A moderator-only prelaunch pilot lets the owner exercise real posting without
-- opening writes to all accounts. Switches remain off until explicitly set.
begin;
alter table community_private.settings add column posting_pilot_only boolean not null default true;
create function community_private.pilot_actor_allowed(p_actor uuid) returns boolean
language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select coalesce(p_actor is not null and ((select not posting_pilot_only from community_private.settings where singleton) or exists(select 1 from community_private.moderators where user_id=p_actor)),false)
$$;
revoke all on function community_private.pilot_actor_allowed(uuid) from public,anon,authenticated;
create or replace function public.community_write_status() returns boolean language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select coalesce((select writes_enabled and (not posting_pilot_only or community_private.pilot_actor_allowed(auth.uid())) from community_private.settings where singleton),false)
$$;
create or replace function public.community_forum_write_status() returns boolean language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select coalesce((select writes_enabled and forum_enabled and images_enabled and (not posting_pilot_only or community_private.pilot_actor_allowed(auth.uid())) from community_private.settings where singleton),false)
$$;
create or replace function public.community_post_comment(p_page_id text, p_display_name text, p_body text, p_spoiler boolean)
returns uuid language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare actor uuid := auth.uid(); new_id uuid;
begin
 if actor is null or not community_private.pilot_actor_allowed(actor) or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Posting is unavailable'; end if;
 if p_page_id is null or not exists(select 1 from public.community_pages where id=p_page_id and enabled) then raise exception 'Page unavailable'; end if;
 if p_display_name is null or length(btrim(p_display_name)) not between 1 and 80 or p_body is null or length(btrim(p_body)) not between 1 and 2000 or p_spoiler is null then raise exception 'Invalid comment'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,0));
 if exists(select 1 from public.community_comments where author_id=actor and created_at>now()-interval '30 seconds') or
    (select count(*) from public.community_comments where author_id=actor and created_at>now()-interval '1 day') >= 20 then raise exception 'Posting limit reached'; end if;
 insert into public.community_comments(id,page_id,author_id,display_name,body,spoiler,visibility)
 values(gen_random_uuid(),p_page_id,actor,btrim(p_display_name),btrim(p_body),p_spoiler,'visible') returning id into new_id;
 return new_id;
end $$;

create or replace function public.community_report_comment(p_comment_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); new_id uuid;
begin
 if actor is null or not community_private.pilot_actor_allowed(actor) or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Reporting is unavailable'; end if;
 if p_reason is null or length(btrim(p_reason)) not between 1 and 1000 then raise exception 'Invalid report'; end if;
 if not exists(select 1 from public.community_comments c join public.community_pages p on p.id=c.page_id where c.id=p_comment_id and c.visibility='visible' and p.enabled and (c.parent_id is null or public.community_parent_visible(c.parent_id,c.page_id))) then raise exception 'Comment unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,1));
 if exists(select 1 from community_private.reports where reporter_id=actor and created_at>now()-interval '30 seconds') or (select count(*) from community_private.reports where reporter_id=actor and created_at>now()-interval '1 day')>=20 then raise exception 'Reporting limit reached'; end if;
 insert into community_private.reports(comment_id,reporter_id,reason) values(p_comment_id,actor,btrim(p_reason)) returning id into new_id;
 return new_id;
end $$;

create or replace function public.community_create_discussion(p_name text,p_title text,p_body text,p_category text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or not community_private.pilot_actor_allowed(actor) or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled and forum_enabled from community_private.settings where singleton),false) then raise exception 'Posting is unavailable'; end if;
 if p_name is null or length(btrim(p_name)) not between 1 and 80 or p_title is null or length(btrim(p_title)) not between 1 and 120 or p_body is null or length(btrim(p_body)) not between 1 and 3000 or p_category is null or p_category not in ('questions','theories','art','general') or p_spoiler is null then raise exception 'Invalid discussion'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,2));
 if exists(select 1 from public.community_discussions where author_id=actor and created_at>now()-interval '60 seconds') or (select count(*) from public.community_discussions where author_id=actor and created_at>now()-interval '1 day')>=10 then raise exception 'Posting limit reached'; end if;
 insert into public.community_discussions(author_id,display_name,title,body,category,spoiler,visibility) values(actor,btrim(p_name),btrim(p_title),btrim(p_body),p_category,p_spoiler,'visible') returning id into result;
 return result;
end $$;

create or replace function public.community_reply_discussion(p_discussion uuid,p_name text,p_body text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or not community_private.pilot_actor_allowed(actor) or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled and forum_enabled from community_private.settings where singleton),false) then raise exception 'Posting is unavailable'; end if;
 if p_name is null or length(btrim(p_name)) not between 1 and 80 or p_body is null or length(btrim(p_body)) not between 1 and 2000 or p_spoiler is null then raise exception 'Invalid reply'; end if;
 if not exists(select 1 from public.community_discussions where id=p_discussion and visibility='visible') then raise exception 'Discussion unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,3));
 if exists(select 1 from public.community_discussion_replies where author_id=actor and created_at>now()-interval '30 seconds') or (select count(*) from public.community_discussion_replies where author_id=actor and created_at>now()-interval '1 day')>=20 then raise exception 'Posting limit reached'; end if;
 insert into public.community_discussion_replies(discussion_id,author_id,display_name,body,spoiler,visibility) values(p_discussion,actor,btrim(p_name),btrim(p_body),p_spoiler,'visible') returning id into result;
 return result;
end $$;

create or replace function public.community_report_discussion(p_kind text,p_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or not community_private.pilot_actor_allowed(actor) or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Reporting is unavailable'; end if;
 if p_reason is null or length(btrim(p_reason)) not between 1 and 1000 then raise exception 'Invalid report'; end if;
 if p_kind='discussion' then
  if not exists(select 1 from public.community_discussions where id=p_id and visibility='visible') then raise exception 'Content unavailable'; end if;
 elsif p_kind='reply' then
  if not exists(select 1 from public.community_discussion_replies r join public.community_discussions d on d.id=r.discussion_id where r.id=p_id and r.visibility='visible' and d.visibility='visible') then raise exception 'Content unavailable'; end if;
 else raise exception 'Invalid report'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,4));
 if exists(select 1 from community_private.discussion_reports where reporter_id=actor and created_at>now()-interval '30 seconds') or (select count(*) from community_private.discussion_reports where reporter_id=actor and created_at>now()-interval '1 day')>=20 then raise exception 'Reporting limit reached'; end if;
 insert into community_private.discussion_reports(discussion_id,reply_id,reporter_id,reason) values(case when p_kind='discussion' then p_id end,case when p_kind='reply' then p_id end,actor,btrim(p_reason)) returning id into result;
 return result;
end $$;

create or replace function public.community_publish_discussion(p_owner uuid,p_draft uuid,p_name text,p_title text,p_body text,p_category text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare result uuid; prior uuid;
begin
 if not community_private.pilot_actor_allowed(p_owner) or p_owner is null or p_draft is null or exists(select 1 from community_private.restricted_users where user_id=p_owner) or not coalesce((select writes_enabled and forum_enabled and images_enabled from community_private.settings where singleton),false) then raise exception 'Posting unavailable'; end if;
 if p_name is null or length(btrim(p_name)) not between 1 and 80 or p_title is null or length(btrim(p_title)) not between 1 and 120 or p_body is null or length(btrim(p_body)) not between 1 and 3000 or p_category is null or p_category not in ('questions','theories','art','general') or p_spoiler is null then raise exception 'Invalid discussion'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,2));
 perform pg_advisory_xact_lock(hashtextextended('draft:'||p_draft::text,0));
 insert into community_private.image_drafts(id,owner_id) values(p_draft,p_owner) on conflict(id) do nothing;
 if not exists(select 1 from community_private.image_drafts where id=p_draft and owner_id=p_owner) then raise exception 'Draft unavailable'; end if;
 select discussion_id into prior from community_private.image_drafts where id=p_draft and published;
 if prior is not null then
  if exists(select 1 from public.community_discussions where id=prior and author_id=p_owner and display_name=btrim(p_name) and title=btrim(p_title) and body=btrim(p_body) and category=p_category and spoiler=p_spoiler) then return prior; end if;
  raise exception 'Draft already published';
 end if;
 if exists(select 1 from public.community_discussions where author_id=p_owner and created_at>now()-interval '60 seconds') or (select count(*) from public.community_discussions where author_id=p_owner and created_at>now()-interval '1 day')>=10 then raise exception 'Posting limit reached'; end if;
 if exists(select 1 from community_private.image_uploads where draft_id=p_draft and (owner_id<>p_owner or state in ('reserved','deleting','attached'))) then raise exception 'Draft unavailable'; end if;
 insert into public.community_discussions(author_id,display_name,title,body,category,spoiler,visibility) values(p_owner,btrim(p_name),btrim(p_title),btrim(p_body),p_category,p_spoiler,'visible') returning id into result;
 update community_private.image_uploads set discussion_id=result,state='attached' where draft_id=p_draft and owner_id=p_owner and state='stored';
 update community_private.image_drafts set published=true,discussion_id=result where id=p_draft;
 return result;
end $$;

create or replace function public.community_reserve_image(p_owner uuid,p_draft uuid,p_slot smallint)
returns table(upload_id uuid,object_key text,upload_state text) language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare new_id uuid:=gen_random_uuid(); new_key text:=new_id::text||'.webp'; prior community_private.image_uploads%rowtype;
begin
 if not community_private.pilot_actor_allowed(p_owner) or p_owner is null or p_draft is null or p_slot is null or p_slot not between 1 and 6 then raise exception 'Invalid upload'; end if;
 if exists(select 1 from community_private.restricted_users where user_id=p_owner) or not coalesce((select writes_enabled and forum_enabled and images_enabled from community_private.settings where singleton),false) then raise exception 'Uploads unavailable'; end if;
 -- Serialize all reservations against a conservative 800 MB ceiling. A reservation
 -- remains counted until the object is confirmed deleted, including failed uploads.
 perform pg_advisory_xact_lock(hashtextextended('draft:'||p_draft::text,0));
 insert into community_private.image_drafts(id,owner_id) values(p_draft,p_owner) on conflict(id) do nothing;
 if not exists(select 1 from community_private.image_drafts where id=p_draft and owner_id=p_owner and not published) then raise exception 'Invalid draft'; end if;
 perform pg_advisory_xact_lock(hashtextextended('community_image_quota',0));
 select * into prior from community_private.image_uploads where draft_id=p_draft and slot=p_slot and state<>'purged';
 if found then
  if prior.owner_id<>p_owner then raise exception 'Invalid draft'; end if;
  return query select prior.id,prior.object_key,prior.state; return;
 end if;
 if (select count(*) from community_private.image_uploads where owner_id=p_owner and created_at>now()-interval '1 day')>=30 then raise exception 'Upload limit reached'; end if;
 if coalesce((select sum(reserved_bytes) from community_private.image_uploads where state<>'purged'),0)+512000>800000000 then raise exception 'Storage capacity reached'; end if;
 insert into community_private.image_uploads(id,draft_id,owner_id,slot,object_key) values(new_id,p_draft,p_owner,p_slot,new_key);
 return query select new_id,new_key,'new'::text;
end $$;
commit;
