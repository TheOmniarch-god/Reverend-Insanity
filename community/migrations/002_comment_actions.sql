-- Versioned migration for the real Supabase backend. Writes default OFF.
-- Do not enable public writes until operational/security/image gates are complete.
begin;
create schema if not exists community_private;
revoke all on schema community_private from public, anon, authenticated;
create table community_private.settings (singleton boolean primary key default true check (singleton), writes_enabled boolean not null default false);
insert into community_private.settings(singleton) values (true);
create table community_private.moderators (user_id uuid primary key, added_at timestamptz not null default now());
create table community_private.restricted_users (user_id uuid primary key, created_at timestamptz not null default now());
create table community_private.reports (
 id uuid primary key default gen_random_uuid(), comment_id uuid not null references public.community_comments(id),
 reporter_id uuid not null, reason text not null check (char_length(reason) between 1 and 1000),
 status text not null default 'open' check (status in ('open','resolved')), created_at timestamptz not null default now(), resolved_by uuid, resolved_at timestamptz,
 unique(comment_id,reporter_id)
);
create index community_reports_reporter_created_idx on community_private.reports(reporter_id,created_at);
create index community_comments_author_created_idx on public.community_comments(author_id,created_at);
create table community_private.moderation_log (
 id bigint generated always as identity primary key, moderator_id uuid not null, comment_id uuid not null,
 action text not null check (action in ('hidden','visible')), created_at timestamptz not null default now()
);
revoke all on all tables in schema community_private from public, anon, authenticated;
revoke all on all sequences in schema community_private from public, anon, authenticated;

-- The UI can avoid showing an unusable composer while writes are paused.
create function public.community_write_status()
returns boolean language sql stable security definer set search_path = pg_catalog, pg_temp as $$
 select coalesce((select writes_enabled from community_private.settings where singleton),false)
$$;
revoke all on function public.community_write_status() from public, anon, authenticated;
grant execute on function public.community_write_status() to anon, authenticated;

-- Author and time always come from server context, not client-provided identifiers.
create function public.community_post_comment(p_page_id text, p_display_name text, p_body text, p_spoiler boolean)
returns uuid language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare actor uuid := auth.uid(); new_id uuid;
begin
 if actor is null or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Posting is unavailable'; end if;
 if p_page_id is null or not exists(select 1 from public.community_pages where id=p_page_id and enabled) then raise exception 'Page unavailable'; end if;
 if p_display_name is null or length(btrim(p_display_name)) not between 1 and 80 or p_body is null or length(btrim(p_body)) not between 1 and 2000 or p_spoiler is null then raise exception 'Invalid comment'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,0));
 if exists(select 1 from public.community_comments where author_id=actor and created_at>now()-interval '30 seconds') or
    (select count(*) from public.community_comments where author_id=actor and created_at>now()-interval '1 day') >= 20 then raise exception 'Posting limit reached'; end if;
 insert into public.community_comments(id,page_id,author_id,display_name,body,spoiler,visibility)
 values(gen_random_uuid(),p_page_id,actor,btrim(p_display_name),btrim(p_body),p_spoiler,'visible') returning id into new_id;
 return new_id;
end $$;

create function public.community_report_comment(p_comment_id uuid, p_reason text)
returns uuid language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare actor uuid := auth.uid(); new_id uuid;
begin
 if actor is null or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Reporting is unavailable'; end if;
 if p_reason is null or length(btrim(p_reason)) not between 1 and 1000 then raise exception 'Invalid report'; end if;
 if not exists(select 1 from public.community_comments c join public.community_pages p on p.id=c.page_id where c.id=p_comment_id and c.visibility='visible' and p.enabled) then raise exception 'Comment unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,1));
 if exists(select 1 from community_private.reports where reporter_id=actor and created_at>now()-interval '30 seconds') or
    (select count(*) from community_private.reports where reporter_id=actor and created_at>now()-interval '1 day') >= 20 then raise exception 'Reporting limit reached'; end if;
 insert into community_private.reports(comment_id,reporter_id,reason) values(p_comment_id,actor,btrim(p_reason)) returning id into new_id;
 return new_id;
end $$;

create function public.community_moderator_reports()
returns table(id uuid,comment_id uuid,reason text,status text,created_at timestamptz,page_id text,display_name text,body text,spoiler boolean,visibility text)
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 return query select r.id,r.comment_id,r.reason,r.status,r.created_at,c.page_id,c.display_name,c.body,c.spoiler,c.visibility from community_private.reports r join public.community_comments c on c.id=r.comment_id order by r.created_at desc limit 100;
end $$;

create function public.community_resolve_report(p_report_id uuid)
returns void language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 update community_private.reports set status='resolved', resolved_by=auth.uid(), resolved_at=now() where id=p_report_id and status='open';
 if not found then raise exception 'Report unavailable'; end if;
end $$;

-- Moderation remains available while public writes are paused.
create function public.community_moderate_comment(p_comment_id uuid, p_visibility text)
returns void language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 if p_visibility is null or p_visibility not in ('hidden','visible') then raise exception 'Invalid visibility'; end if;
 update public.community_comments set visibility=p_visibility where id=p_comment_id and visibility in ('visible','hidden') and visibility<>p_visibility;
 if not found then raise exception 'Comment unavailable'; end if;
 insert into community_private.moderation_log(moderator_id,comment_id,action) values(auth.uid(),p_comment_id,p_visibility);
end $$;
revoke all on function public.community_post_comment(text,text,text,boolean), public.community_report_comment(uuid,text), public.community_moderator_reports(), public.community_resolve_report(uuid), public.community_moderate_comment(uuid,text) from public, anon, authenticated;
grant execute on function public.community_post_comment(text,text,text,boolean), public.community_report_comment(uuid,text), public.community_moderator_reports(), public.community_resolve_report(uuid), public.community_moderate_comment(uuid,text) to authenticated;
commit;
