-- Username registry is authoritative; editable auth metadata is not.
begin;
create table community_private.usernames (
 user_id uuid primary key references auth.users(id) on delete cascade,
 username text not null check(username ~ '^[A-Za-z0-9_][A-Za-z0-9_.]{2,23}$'),
 created_at timestamptz not null default now()
);
create unique index community_usernames_casefold_key on community_private.usernames (lower(username));
alter table community_private.usernames enable row level security;
revoke all on community_private.usernames from public, anon, authenticated;

create function public.community_username_available(p_username text) returns boolean
language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select coalesce(p_username ~ '^[A-Za-z0-9_][A-Za-z0-9_.]{2,23}$',false)
 and not exists(select 1 from community_private.usernames u where lower(u.username)=lower(p_username));
$$;
create function public.community_my_username() returns text
language sql stable security definer set search_path=pg_catalog,pg_temp as $$
 select u.username from community_private.usernames u where u.user_id=auth.uid();
$$;
create function public.community_claim_username(p_username text) returns text
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); current_name text;
begin
 if actor is null then raise exception 'Sign in required'; end if;
 if p_username is null or p_username !~ '^[A-Za-z0-9_][A-Za-z0-9_.]{2,23}$' then raise exception 'Invalid username'; end if;
 select username into current_name from community_private.usernames where user_id=actor;
 if current_name is not null then
  if lower(current_name)=lower(p_username) then return current_name; end if;
  raise exception 'Username already chosen';
 end if;
 insert into community_private.usernames(user_id,username) values(actor,p_username);
 return p_username;
end $$;
-- New email signups that use the new form claim atomically in the auth
-- transaction; existing and OAuth accounts can claim after authentication.
create function community_private.claim_signup_username() returns trigger
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare requested text:=new.raw_user_meta_data->>'gzr_username'; display_name text:=new.raw_user_meta_data->>'display_name';
begin
 if requested is not null then
  if requested !~ '^[A-Za-z0-9_][A-Za-z0-9_.]{2,23}$' or display_name is null or length(btrim(display_name)) not between 1 and 80 then raise exception 'Invalid account name'; end if;
  insert into community_private.usernames(user_id,username) values(new.id,requested);
 end if;
 return new;
end $$;
create trigger community_claim_signup_username after insert on auth.users for each row execute function community_private.claim_signup_username();
revoke all on function public.community_username_available(text),public.community_my_username(),public.community_claim_username(text) from public,anon,authenticated;
grant execute on function public.community_username_available(text) to anon,authenticated;
grant execute on function public.community_my_username(),public.community_claim_username(text) to authenticated;
revoke all on function community_private.claim_signup_username() from public,anon,authenticated;
commit;
