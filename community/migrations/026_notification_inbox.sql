-- Private inbox events for welcome messages and edit suggestions.
begin;
create table community_private.inbox_events (
 id uuid primary key default gen_random_uuid(),
 recipient_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('welcome','suggestion_received','suggestion_review_needed')),
 suggestion_id uuid references community_private.edit_suggestions(id) on delete cascade,
 created_at timestamptz not null default now(), read_at timestamptz,
 check ((kind='welcome') = (suggestion_id is null))
);
create unique index inbox_welcome_once on community_private.inbox_events(recipient_id) where kind='welcome';
create unique index inbox_suggestion_once on community_private.inbox_events(recipient_id,kind,suggestion_id) where suggestion_id is not null;
create index inbox_unread_by_recipient on community_private.inbox_events(recipient_id,created_at desc) where read_at is null;
revoke all on community_private.inbox_events from public,anon,authenticated;
create function community_private.inbox_welcome() returns trigger language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 insert into community_private.inbox_events(recipient_id,kind) values(new.id,'welcome') on conflict do nothing;
 return new;
end $$;
create trigger community_welcome_inbox after insert on auth.users for each row execute function community_private.inbox_welcome();
create function community_private.inbox_suggestion() returns trigger language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 insert into community_private.inbox_events(recipient_id,kind,suggestion_id) values(new.author_id,'suggestion_received',new.id) on conflict do nothing;
 insert into community_private.inbox_events(recipient_id,kind,suggestion_id)
 select m.user_id,'suggestion_review_needed',new.id from community_private.moderators m join auth.users u on u.id=m.user_id where m.user_id<>new.author_id on conflict do nothing;
 return new;
end $$;
create trigger community_suggestion_inbox after insert on community_private.edit_suggestions for each row execute function community_private.inbox_suggestion();
insert into community_private.inbox_events(recipient_id,kind) select id,'welcome' from auth.users on conflict do nothing;
insert into community_private.inbox_events(recipient_id,kind,suggestion_id) select author_id,'suggestion_received',id from community_private.edit_suggestions on conflict do nothing;
insert into community_private.inbox_events(recipient_id,kind,suggestion_id) select m.user_id,'suggestion_review_needed',s.id from community_private.edit_suggestions s cross join community_private.moderators m join auth.users u on u.id=m.user_id where s.status='pending' and m.user_id<>s.author_id on conflict do nothing;
create function public.community_inbox_events() returns table(id uuid,kind text,path text,created_at timestamptz,read_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return query select n.id,n.kind,s.path,n.created_at,n.read_at from community_private.inbox_events n left join community_private.edit_suggestions s on s.id=n.suggestion_id
 where n.recipient_id=auth.uid() and (n.kind<>'suggestion_review_needed' or exists(select 1 from community_private.moderators m where m.user_id=auth.uid())) order by n.created_at desc limit 100;
end $$;
create function public.community_inbox_event_read(p_id uuid) returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 update community_private.inbox_events set read_at=coalesce(read_at,now()) where id=p_id and recipient_id=auth.uid();
 if not found then raise exception 'Notification unavailable'; end if;
end $$;
create function public.community_unread_count() returns bigint language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
declare total bigint;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select (select count(*) from community_private.inbox_events n where n.recipient_id=auth.uid() and n.read_at is null and (n.kind<>'suggestion_review_needed' or exists(select 1 from community_private.moderators m where m.user_id=auth.uid()))) +
 (select count(*) from community_private.notifications n where n.recipient_id=auth.uid() and n.read_at is null) +
 (select count(*) from public.community_my_activity() a where a.read_at is null) into total;
 return total;
end $$;
create function public.community_notifications_read_all(p_before timestamptz) returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_before is null or p_before>now() then raise exception 'Invalid cutoff'; end if;
 update community_private.inbox_events set read_at=now() where recipient_id=auth.uid() and read_at is null and created_at<=p_before;
 update community_private.notifications set read_at=now() where recipient_id=auth.uid() and read_at is null and created_at<=p_before;
 update community_private.activity_notifications set read_at=now() where recipient_id=auth.uid() and read_at is null and created_at<=p_before;
end $$;
revoke all on function public.community_inbox_events(), public.community_inbox_event_read(uuid), public.community_unread_count(), public.community_notifications_read_all(timestamptz) from public,anon,authenticated;
grant execute on function public.community_inbox_events(), public.community_inbox_event_read(uuid), public.community_unread_count(), public.community_notifications_read_all(timestamptz) to authenticated;
commit;
