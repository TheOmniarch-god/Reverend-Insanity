-- Private account tools. No public community posting is enabled here.
begin;
create table community_private.sandboxes (
 user_id uuid primary key references auth.users(id) on delete cascade,
 body text not null default '' check (char_length(body) <= 20000),
 revision integer not null default 0 check (revision >= 0),
 updated_at timestamptz not null default now()
);
create table community_private.watchlist (
 user_id uuid not null references auth.users(id) on delete cascade,
 path text not null check (path ~ '^/wiki/[a-z0-9-]{1,160}/$'),
 created_at timestamptz not null default now(), primary key (user_id,path)
);
revoke all on community_private.sandboxes, community_private.watchlist from public, anon, authenticated;

create function public.community_sandbox_get() returns table(body text, revision integer)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return query select s.body,s.revision from community_private.sandboxes s where s.user_id=auth.uid();
end $$;
create function public.community_sandbox_save(p_body text,p_revision integer) returns integer
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid := auth.uid(); result integer;
begin
 if actor is null then raise exception 'Sign in required'; end if;
 if p_body is null or char_length(p_body)>20000 or p_revision is null or p_revision<0 then raise exception 'Invalid draft'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text, 12));
 insert into community_private.sandboxes(user_id) values(actor) on conflict do nothing;
 update community_private.sandboxes set body=p_body,revision=revision+1,updated_at=now() where user_id=actor and revision=p_revision returning revision into result;
 if result is null then raise exception 'Draft changed elsewhere; reload before saving'; end if;
 return result;
end $$;
create function public.community_watchlist_get() returns table(path text,created_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return query select w.path,w.created_at from community_private.watchlist w where w.user_id=auth.uid() order by w.created_at desc,w.path;
end $$;
create function public.community_watchlist_set(p_path text,p_watch boolean) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid := auth.uid();
begin
 if actor is null then raise exception 'Sign in required'; end if;
 if p_path is null or p_path !~ '^/wiki/[a-z0-9-]{1,160}/$' or p_watch is null then raise exception 'Invalid page'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text, 13));
 if p_watch then
  if not exists(select 1 from community_private.watchlist where user_id=actor and path=p_path) and (select count(*) from community_private.watchlist where user_id=actor)>=200 then raise exception 'Watchlist limit reached'; end if;
  insert into community_private.watchlist(user_id,path) values(actor,p_path) on conflict do nothing;
 else
  delete from community_private.watchlist where user_id=actor and path=p_path;
 end if;
end $$;
revoke all on function public.community_sandbox_get(),public.community_sandbox_save(text,integer),public.community_watchlist_get(),public.community_watchlist_set(text,boolean) from public,anon,authenticated;
grant execute on function public.community_sandbox_get(),public.community_sandbox_save(text,integer),public.community_watchlist_get(),public.community_watchlist_set(text,boolean) to authenticated;
commit;
