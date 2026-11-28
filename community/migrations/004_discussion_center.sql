-- Real forum data model. No public writes enabled by this migration.
begin;
alter table community_private.settings add column forum_enabled boolean not null default false;
create function public.community_forum_write_status() returns boolean language sql stable security definer set search_path=pg_catalog,pg_temp as $$ select coalesce((select writes_enabled and forum_enabled from community_private.settings where singleton),false) $$;
revoke all on function public.community_forum_write_status() from public,anon,authenticated;
grant execute on function public.community_forum_write_status() to anon,authenticated;
create table public.community_discussions (
 id uuid primary key default gen_random_uuid(), author_id uuid not null,
 display_name text not null check(char_length(display_name) between 1 and 80),
 title text not null check(char_length(title) between 1 and 120),
 body text not null check(char_length(body) between 1 and 3000),
 category text not null check(category in ('questions','theories','art','general')),
 spoiler boolean not null default false, visibility text not null default 'hidden' check(visibility in ('visible','hidden','deleted')),
 created_at timestamptz not null default now()
);
create table public.community_discussion_replies (
 id uuid primary key default gen_random_uuid(), discussion_id uuid not null references public.community_discussions(id), author_id uuid not null,
 display_name text not null check(char_length(display_name) between 1 and 80), body text not null check(char_length(body) between 1 and 2000),
 spoiler boolean not null default false, visibility text not null default 'hidden' check(visibility in ('visible','hidden','deleted')),
 created_at timestamptz not null default now()
);
create index community_discussions_feed_idx on public.community_discussions(created_at desc,id desc) where visibility='visible';
create index community_discussions_author_idx on public.community_discussions(author_id,created_at);
create index community_discussion_replies_thread_idx on public.community_discussion_replies(discussion_id,created_at,id) where visibility='visible';
create index community_discussion_replies_author_idx on public.community_discussion_replies(author_id,created_at);
alter table public.community_discussions enable row level security;
alter table public.community_discussion_replies enable row level security;
revoke all on public.community_discussions,public.community_discussion_replies from public,anon,authenticated;
grant select(id,display_name,title,body,category,spoiler,created_at) on public.community_discussions to anon,authenticated;
grant select(id,discussion_id,display_name,body,spoiler,created_at) on public.community_discussion_replies to anon,authenticated;
create policy discussions_read on public.community_discussions for select to anon,authenticated using (visibility='visible');
create policy discussion_replies_read on public.community_discussion_replies for select to anon,authenticated using (
 visibility='visible' and exists(select 1 from public.community_discussions p where p.id=discussion_id)
);
create table community_private.discussion_reports (
 id uuid primary key default gen_random_uuid(), discussion_id uuid references public.community_discussions(id), reply_id uuid references public.community_discussion_replies(id),
 reporter_id uuid not null, reason text not null check(char_length(reason) between 1 and 1000),
 status text not null default 'open' check(status in ('open','resolved')),created_at timestamptz not null default now(),resolved_by uuid,resolved_at timestamptz,
 check ((discussion_id is not null) <> (reply_id is not null))
);
create index community_discussion_reports_actor_idx on community_private.discussion_reports(reporter_id,created_at);
revoke all on community_private.discussion_reports from public,anon,authenticated;
create table community_private.discussion_moderation_log (
 id bigint generated always as identity primary key, moderator_id uuid not null, target_kind text not null check(target_kind in ('discussion','reply')),
 target_id uuid not null, action text not null check(action in ('hidden','visible')),created_at timestamptz not null default now()
);
revoke all on community_private.discussion_moderation_log from public,anon,authenticated;
revoke all on sequence community_private.discussion_moderation_log_id_seq from public,anon,authenticated;
create function public.community_create_discussion(p_name text,p_title text,p_body text,p_category text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled and forum_enabled from community_private.settings where singleton),false) then raise exception 'Posting is unavailable'; end if;
 if p_name is null or length(btrim(p_name)) not between 1 and 80 or p_title is null or length(btrim(p_title)) not between 1 and 120 or p_body is null or length(btrim(p_body)) not between 1 and 3000 or p_category is null or p_category not in ('questions','theories','art','general') or p_spoiler is null then raise exception 'Invalid discussion'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,2));
 if exists(select 1 from public.community_discussions where author_id=actor and created_at>now()-interval '60 seconds') or (select count(*) from public.community_discussions where author_id=actor and created_at>now()-interval '1 day')>=10 then raise exception 'Posting limit reached'; end if;
 insert into public.community_discussions(author_id,display_name,title,body,category,spoiler,visibility) values(actor,btrim(p_name),btrim(p_title),btrim(p_body),p_category,p_spoiler,'visible') returning id into result;
 return result;
end $$;
create function public.community_reply_discussion(p_discussion uuid,p_name text,p_body text,p_spoiler boolean)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled and forum_enabled from community_private.settings where singleton),false) then raise exception 'Posting is unavailable'; end if;
 if p_name is null or length(btrim(p_name)) not between 1 and 80 or p_body is null or length(btrim(p_body)) not between 1 and 2000 or p_spoiler is null then raise exception 'Invalid reply'; end if;
 if not exists(select 1 from public.community_discussions where id=p_discussion and visibility='visible') then raise exception 'Discussion unavailable'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,3));
 if exists(select 1 from public.community_discussion_replies where author_id=actor and created_at>now()-interval '30 seconds') or (select count(*) from public.community_discussion_replies where author_id=actor and created_at>now()-interval '1 day')>=20 then raise exception 'Posting limit reached'; end if;
 insert into public.community_discussion_replies(discussion_id,author_id,display_name,body,spoiler,visibility) values(p_discussion,actor,btrim(p_name),btrim(p_body),p_spoiler,'visible') returning id into result;
 return result;
end $$;
create function public.community_report_discussion(p_kind text,p_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare actor uuid:=auth.uid(); result uuid;
begin
 if actor is null or exists(select 1 from community_private.restricted_users where user_id=actor) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Reporting is unavailable'; end if;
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
create function public.community_moderate_discussion(p_kind text,p_id uuid,p_visibility text)
returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 if p_visibility is null or p_visibility not in ('visible','hidden') then raise exception 'Invalid visibility'; end if;
 if p_kind='discussion' then update public.community_discussions set visibility=p_visibility where id=p_id and visibility in ('visible','hidden') and visibility<>p_visibility;
 elsif p_kind='reply' then update public.community_discussion_replies set visibility=p_visibility where id=p_id and visibility in ('visible','hidden') and visibility<>p_visibility;
 else raise exception 'Invalid target'; end if;
 if not found then raise exception 'Content unavailable'; end if;
 insert into community_private.discussion_moderation_log(moderator_id,target_kind,target_id,action) values(auth.uid(),p_kind,p_id,p_visibility);
end $$;
create function public.community_moderator_discussion_reports()
returns table(id uuid,target_kind text,target_id uuid,reason text,status text,created_at timestamptz,discussion_id uuid,title text,body text,spoiler boolean,visibility text)
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 return query select r.id,case when r.reply_id is null then 'discussion' else 'reply' end,coalesce(r.reply_id,r.discussion_id),r.reason,r.status,r.created_at,
 coalesce(r.discussion_id,dr.discussion_id),coalesce(d.title,parent.title),coalesce(dr.body,d.body),coalesce(dr.spoiler,d.spoiler),coalesce(dr.visibility,d.visibility)
 from community_private.discussion_reports r left join public.community_discussions d on d.id=r.discussion_id left join public.community_discussion_replies dr on dr.id=r.reply_id left join public.community_discussions parent on parent.id=dr.discussion_id order by r.created_at desc limit 100;
end $$;
create function public.community_resolve_discussion_report(p_report_id uuid)
returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not exists(select 1 from community_private.moderators where user_id=auth.uid()) then raise exception 'Not authorized'; end if;
 update community_private.discussion_reports set status='resolved',resolved_by=auth.uid(),resolved_at=now() where id=p_report_id and status='open';
 if not found then raise exception 'Report unavailable'; end if;
end $$;
revoke all on function public.community_create_discussion(text,text,text,text,boolean),public.community_reply_discussion(uuid,text,text,boolean),public.community_report_discussion(text,uuid,text),public.community_moderate_discussion(text,uuid,text),public.community_moderator_discussion_reports(),public.community_resolve_discussion_report(uuid) from public,anon,authenticated;
grant execute on function public.community_create_discussion(text,text,text,text,boolean),public.community_reply_discussion(uuid,text,text,boolean),public.community_report_discussion(text,uuid,text),public.community_moderate_discussion(text,uuid,text),public.community_moderator_discussion_reports(),public.community_resolve_discussion_report(uuid) to authenticated;
commit;
