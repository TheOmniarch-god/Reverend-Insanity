-- Private review queue. Submissions remain disabled until an operator is ready.
begin;
alter table community_private.settings add column suggestions_enabled boolean not null default false;
create table community_private.edit_suggestions (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references auth.users(id) on delete cascade,
 path text not null check(path ~ '^/wiki/[a-z0-9-]{1,160}/$'), section text not null check(char_length(section) between 1 and 100),
 proposal text not null check(char_length(proposal) between 1 and 3000), source text not null check(char_length(source) between 1 and 1500),
 status text not null default 'pending' check(status in ('pending','accepted','declined')),
 created_at timestamptz not null default now(), reviewed_at timestamptz, reviewed_by uuid
);
create table community_private.notifications (
 id uuid primary key default gen_random_uuid(), recipient_id uuid not null references auth.users(id) on delete cascade,
 suggestion_id uuid not null references community_private.edit_suggestions(id) on delete cascade,
 created_at timestamptz not null default now(), read_at timestamptz, unique(suggestion_id)
);
revoke all on community_private.notifications from public,anon,authenticated;
create index edit_suggestions_author_created on community_private.edit_suggestions(author_id,created_at desc);
revoke all on community_private.edit_suggestions from public,anon,authenticated;
create function public.community_suggestions_status() returns boolean language sql stable security definer set search_path=pg_catalog,pg_temp as $$ select coalesce((select suggestions_enabled from community_private.settings where singleton),false) $$;
create function public.community_suggest_edit(p_path text,p_section text,p_proposal text,p_source text) returns uuid
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or not coalesce((select suggestions_enabled from community_private.settings where singleton),false) or exists(select 1 from community_private.restricted_users where user_id=actor) then raise exception 'Suggestions unavailable'; end if;
 if p_path is null or p_path !~ '^/wiki/[a-z0-9-]{1,160}/$' or p_section is null or length(btrim(p_section)) not between 1 and 100 or p_proposal is null or length(btrim(p_proposal)) not between 1 and 3000 or p_source is null or length(btrim(p_source)) not between 1 and 1500 then raise exception 'Invalid suggestion'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,14));
 if exists(select 1 from community_private.edit_suggestions where author_id=actor and created_at>now()-interval '30 seconds') or (select count(*) from community_private.edit_suggestions where author_id=actor and created_at>now()-interval '1 day')>=20 then raise exception 'Suggestion limit reached'; end if;
 insert into community_private.edit_suggestions(author_id,path,section,proposal,source) values(actor,p_path,btrim(p_section),btrim(p_proposal),btrim(p_source)) returning id into result;
 return result;
end $$;
create function public.community_my_suggestions() returns table(id uuid,path text,section text,proposal text,source text,status text,created_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return query select s.id,s.path,s.section,s.proposal,s.source,s.status,s.created_at from community_private.edit_suggestions s where s.author_id=auth.uid() order by s.created_at desc limit 100;
end $$;
create function public.community_review_suggestions() returns table(id uuid,path text,section text,proposal text,source text,status text,created_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 return query select s.id,s.path,s.section,s.proposal,s.source,s.status,s.created_at from community_private.edit_suggestions s where s.status='pending' order by s.created_at limit 100;
end $$;
create function public.community_review_suggestion(p_id uuid,p_status text) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 if p_status is null or p_status not in ('accepted','declined') then raise exception 'Invalid status'; end if;
 update community_private.edit_suggestions set status=p_status,reviewed_at=now(),reviewed_by=auth.uid() where id=p_id and status='pending';
 if not found then raise exception 'Suggestion unavailable'; end if;
 insert into community_private.notifications(recipient_id,suggestion_id) select author_id,id from community_private.edit_suggestions where id=p_id;
end $$;
create function public.community_my_notifications() returns table(id uuid,path text,section text,status text,created_at timestamptz,read_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return query select n.id,s.path,s.section,s.status,n.created_at,n.read_at from community_private.notifications n join community_private.edit_suggestions s on s.id=n.suggestion_id where n.recipient_id=auth.uid() order by n.created_at desc limit 100;
end $$;
create function public.community_notification_read(p_id uuid) returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 update community_private.notifications set read_at=coalesce(read_at,now()) where id=p_id and recipient_id=auth.uid();
 if not found then raise exception 'Notification unavailable'; end if;
end $$;
revoke all on function public.community_my_notifications(),public.community_notification_read(uuid) from public,anon,authenticated;
grant execute on function public.community_my_notifications(),public.community_notification_read(uuid) to authenticated;
revoke all on function public.community_suggestions_status(),public.community_suggest_edit(text,text,text,text),public.community_my_suggestions(),public.community_review_suggestions(),public.community_review_suggestion(uuid,text) from public,anon,authenticated;
grant execute on function public.community_suggestions_status() to anon,authenticated;
grant execute on function public.community_suggest_edit(text,text,text,text),public.community_my_suggestions(),public.community_review_suggestions(),public.community_review_suggestion(uuid,text) to authenticated;
commit;
