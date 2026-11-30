-- One bounded, private avatar per account. Browsers re-encode images to WebP;
-- the database also enforces a strict byte limit and signature at the trust boundary.
begin;
create table community_private.profile_avatars (
 user_id uuid primary key references auth.users(id) on delete cascade,
 image bytea not null check (octet_length(image) between 12 and 65536),
 updated_at timestamptz not null default now()
);
revoke all on community_private.profile_avatars from public, anon, authenticated;
create function public.community_avatar_get() returns text
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return (select replace(encode(a.image,'base64'), E'\n','') from community_private.profile_avatars a where a.user_id=auth.uid());
end $$;
create function public.community_avatar_save(p_image text) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid := auth.uid(); bytes bytea;
begin
 if actor is null then raise exception 'Sign in required'; end if;
 if p_image is null then delete from community_private.profile_avatars where user_id=actor; return; end if;
 if length(p_image)>87384 then raise exception 'Avatar too large'; end if;
 begin bytes:=decode(p_image,'base64'); exception when others then raise exception 'Invalid avatar'; end;
 if octet_length(bytes)<12 or octet_length(bytes)>65536 or substring(bytes from 1 for 4)<>decode('52494646','hex') or substring(bytes from 9 for 4)<>decode('57454250','hex') then raise exception 'Invalid avatar'; end if;
 insert into community_private.profile_avatars(user_id,image) values(actor,bytes)
 on conflict(user_id) do update set image=excluded.image,updated_at=now();
end $$;
revoke all on function public.community_avatar_get(),public.community_avatar_save(text) from public,anon,authenticated;
grant execute on function public.community_avatar_get(),public.community_avatar_save(text) to authenticated;
commit;
