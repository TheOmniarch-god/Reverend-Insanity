-- Trusted-gateway upload and atomic discussion publication. Do not apply until the
-- Edge gateway and private storage lifecycle have been reviewed and deployed.
begin;
alter table community_private.image_uploads add column discussion_id uuid references public.community_discussions(id);
alter table community_private.image_uploads add column actual_bytes integer check(actual_bytes between 1 and 512000);
alter table community_private.image_uploads add column width integer check(width between 1 and 2048);
alter table community_private.image_uploads add column height integer check(height between 1 and 2048);
create index community_image_uploads_discussion_idx on community_private.image_uploads(discussion_id,slot) where state='attached';
-- The gateway must first verify the caller's JWT with Supabase Auth and derive p_owner.
-- Only the service role can call these functions; never expose that key to the browser.
create function public.community_store_image(p_owner uuid,p_upload uuid,p_bytes integer,p_width integer,p_height integer)
returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare draft uuid;
begin
 select draft_id into draft from community_private.image_uploads where id=p_upload and owner_id=p_owner;
 if draft is null then raise exception 'Upload unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended('draft:'||draft::text,0));
 if p_bytes is null or p_bytes not between 1 and 512000 or p_width is null or p_width not between 1 and 2048 or p_height is null or p_height not between 1 and 2048 then raise exception 'Invalid image'; end if;
 update community_private.image_uploads set state='stored',actual_bytes=p_bytes,width=p_width,height=p_height where id=p_upload and owner_id=p_owner and state='reserved';
 if not found then raise exception 'Upload unavailable'; end if;
end $$;
-- Mark deleting before removing the object. Never reclaim quota until Storage confirms deletion.
create function public.community_discard_image(p_owner uuid,p_upload uuid)
returns text language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare result text; draft uuid;
begin
 select draft_id into draft from community_private.image_uploads where id=p_upload and owner_id=p_owner;
 if draft is null then raise exception 'Upload unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended('draft:'||draft::text,0));
 update community_private.image_uploads set state='deleting' where id=p_upload and owner_id=p_owner and state in ('reserved','stored','deleting') returning object_key into result;
 if result is null then raise exception 'Upload unavailable'; end if;
 return result;
end $$;
create function public.community_purge_image(p_owner uuid,p_upload uuid)
returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare draft uuid;
begin
 select draft_id into draft from community_private.image_uploads where id=p_upload and owner_id=p_owner;
 if draft is null then raise exception 'Upload unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended('draft:'||draft::text,0));
 update community_private.image_uploads set state='purged' where id=p_upload and owner_id=p_owner and state='deleting';
 if not found then raise exception 'Upload unavailable'; end if;
end $$;
create function public.community_publish_discussion(p_owner uuid,p_draft uuid,p_name text,p_title text,p_body text,p_category text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare result uuid; prior uuid;
begin
 if p_owner is null or p_draft is null or exists(select 1 from community_private.restricted_users where user_id=p_owner) or not coalesce((select writes_enabled and forum_enabled and images_enabled from community_private.settings where singleton),false) then raise exception 'Posting unavailable'; end if;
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
-- Conservative orphan recovery: a service process removes Storage objects before
-- marking them purged. Attached objects and recent drafts are never returned.
create function public.community_stale_image_candidates()
returns table(id uuid,owner_id uuid) language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select i.id,i.owner_id from community_private.image_uploads i
 where i.state in ('reserved','stored','deleting') and i.created_at < now()-interval '6 hours'
 order by i.created_at limit 3
$$;
revoke all on function public.community_stale_image_candidates() from public,anon,authenticated;
grant execute on function public.community_stale_image_candidates() to service_role;
-- Listing contains opaque IDs only. Storage object paths are never exposed to the browser.
create function public.community_discussion_images(p_discussion uuid)
returns table(id uuid,slot smallint,width integer,height integer) language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select i.id,i.slot,i.width,i.height from community_private.image_uploads i join public.community_discussions d on d.id=i.discussion_id where i.discussion_id=p_discussion and i.state='attached' and d.visibility='visible' order by i.slot
$$;
create function public.community_image_location(p_image uuid)
returns text language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select i.object_key from community_private.image_uploads i join public.community_discussions d on d.id=i.discussion_id where i.id=p_image and i.state='attached' and d.visibility='visible'
$$;
revoke all on function public.community_store_image(uuid,uuid,integer,integer,integer),public.community_discard_image(uuid,uuid),public.community_purge_image(uuid,uuid),public.community_publish_discussion(uuid,uuid,text,text,text,text,boolean),public.community_image_location(uuid) from public,anon,authenticated;
grant execute on function public.community_store_image(uuid,uuid,integer,integer,integer),public.community_discard_image(uuid,uuid),public.community_purge_image(uuid,uuid),public.community_publish_discussion(uuid,uuid,text,text,text,text,boolean),public.community_image_location(uuid) to service_role;
revoke all on function public.community_discussion_images(uuid) from public,anon,authenticated;
grant execute on function public.community_discussion_images(uuid) to anon,authenticated;
-- The gateway is the only discussion publisher; direct RPC would skip attachment checks.
revoke execute on function public.community_create_discussion(text,text,text,text,boolean) from authenticated;
commit;
