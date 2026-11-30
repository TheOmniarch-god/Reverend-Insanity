-- Cap total avatar storage at 128 MiB and limit repeated writes per account.
begin;
create or replace function public.community_avatar_save(p_image text) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid := auth.uid(); bytes bytea;
begin
 if actor is null then raise exception 'Sign in required'; end if;
 perform pg_advisory_xact_lock(hashtextextended('community_profile_avatar_quota',0));
 if p_image is null then delete from community_private.profile_avatars where user_id=actor; return; end if;
 if length(p_image)>87384 then raise exception 'Avatar too large'; end if;
 begin bytes:=decode(p_image,'base64'); exception when others then raise exception 'Invalid avatar'; end;
 if octet_length(bytes)<12 or octet_length(bytes)>65536 or substring(bytes from 1 for 4)<>decode('52494646','hex') or substring(bytes from 9 for 4)<>decode('57454250','hex') then raise exception 'Invalid avatar'; end if;
 if exists(select 1 from community_private.profile_avatars where user_id=actor and updated_at>now()-interval '5 seconds') then raise exception 'Please wait before changing your avatar again'; end if;
 if not exists(select 1 from community_private.profile_avatars where user_id=actor) and (select count(*) from community_private.profile_avatars)>=2048 then raise exception 'Avatar capacity reached'; end if;
 insert into community_private.profile_avatars(user_id,image) values(actor,bytes)
 on conflict(user_id) do update set image=excluded.image,updated_at=now();
end $$;
commit;
