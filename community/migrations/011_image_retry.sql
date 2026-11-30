-- A deleted/failed upload must not permanently occupy its draft slot. Preserve
-- purged rows for rate limiting and audit; only one live reservation can own a slot.
begin;
alter table community_private.image_uploads drop constraint image_uploads_draft_id_slot_key;
create unique index community_image_uploads_live_slot on community_private.image_uploads(draft_id,slot) where state <> 'purged';
create or replace function public.community_reserve_image(p_owner uuid,p_draft uuid,p_slot smallint)
returns table(upload_id uuid,object_key text,upload_state text) language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare new_id uuid:=gen_random_uuid(); new_key text:=new_id::text||'.webp'; prior community_private.image_uploads%rowtype;
begin
 if p_owner is null or p_draft is null or p_slot is null or p_slot not between 1 and 6 then raise exception 'Invalid upload'; end if;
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
