-- Storage quota reservations for a future trusted image gateway. Do not apply until
-- the gateway, cleanup and launch controls are reviewed. Does not create a bucket.
begin;
alter table community_private.settings add column images_enabled boolean not null default false;
alter table community_private.settings add constraint forum_requires_images check (not forum_enabled or images_enabled);
create table community_private.image_drafts (id uuid primary key, owner_id uuid not null, published boolean not null default false, discussion_id uuid references public.community_discussions(id), created_at timestamptz not null default now());
revoke all on community_private.image_drafts from public,anon,authenticated;
create table community_private.image_uploads (
 id uuid primary key default gen_random_uuid(), draft_id uuid not null, owner_id uuid not null,
 slot smallint not null check(slot between 1 and 6),
 object_key text not null unique, reserved_bytes integer not null default 512000 check(reserved_bytes=512000),
 state text not null default 'reserved' check(state in ('reserved','stored','attached','deleting','purged')),
 created_at timestamptz not null default now(), unique(draft_id,slot)
);
create index community_image_uploads_owner_date_idx on community_private.image_uploads(owner_id,created_at);
revoke all on community_private.image_uploads from public,anon,authenticated;
-- Service role only: the gateway must validate the user's session itself and derive
-- owner_id from that session, never accept an arbitrary actor ID from the browser.
create function public.community_reserve_image(p_owner uuid,p_draft uuid,p_slot smallint)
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
 select * into prior from community_private.image_uploads where draft_id=p_draft and slot=p_slot;
 if found then
  if prior.owner_id<>p_owner then raise exception 'Invalid draft'; end if;
  return query select prior.id,prior.object_key,prior.state; return;
 end if;
 if (select count(*) from community_private.image_uploads where owner_id=p_owner and created_at>now()-interval '1 day')>=30 then raise exception 'Upload limit reached'; end if;
 if coalesce((select sum(reserved_bytes) from community_private.image_uploads where state<>'purged'),0)+512000>800000000 then raise exception 'Storage capacity reached'; end if;
 insert into community_private.image_uploads(id,draft_id,owner_id,slot,object_key) values(new_id,p_draft,p_owner,p_slot,new_key);
 return query select new_id,new_key,'new'::text;
end $$;
revoke all on function public.community_reserve_image(uuid,uuid,smallint) from public,anon,authenticated;
grant execute on function public.community_reserve_image(uuid,uuid,smallint) to service_role;
commit;
