-- Private, content-free activity alerts. Hidden or deleted replies are not exposed.
begin;
create table community_private.activity_notifications (
 id uuid primary key default gen_random_uuid(), recipient_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('comment_reply','discussion_reply')),
 target_id uuid not null, created_at timestamptz not null default now(), read_at timestamptz,
 unique(kind,target_id,recipient_id)
);
create index activity_notifications_recipient on community_private.activity_notifications(recipient_id,created_at desc);
revoke all on community_private.activity_notifications from public,anon,authenticated;
create function community_private.notify_comment_reply() returns trigger language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if new.parent_id is not null and new.visibility='visible' then
  insert into community_private.activity_notifications(recipient_id,kind,target_id)
   select parent.author_id,'comment_reply',new.id from public.community_comments parent join auth.users u on u.id=parent.author_id
   where parent.id=new.parent_id and parent.visibility='visible' and parent.author_id<>new.author_id
   on conflict do nothing;
 end if; return new;
end $$;
create trigger notify_comment_reply after update of parent_id on public.community_comments for each row when (old.parent_id is distinct from new.parent_id) execute function community_private.notify_comment_reply();
create function community_private.notify_discussion_reply() returns trigger language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if new.visibility='visible' then
  insert into community_private.activity_notifications(recipient_id,kind,target_id)
   select post.author_id,'discussion_reply',new.id from public.community_discussions post join auth.users u on u.id=post.author_id
   where post.id=new.discussion_id and post.visibility='visible' and post.author_id<>new.author_id
   on conflict do nothing;
 end if; return new;
end $$;
create trigger notify_discussion_reply after insert on public.community_discussion_replies for each row execute function community_private.notify_discussion_reply();
create function public.community_my_activity() returns table(id uuid,kind text,path text,created_at timestamptz,read_at timestamptz)
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 return query select n.id,n.kind,case when n.kind='comment_reply' then p.canonical_path else '/wiki/discussion-center/?post='||d.id::text end,n.created_at,n.read_at
 from community_private.activity_notifications n
 left join public.community_comments c on n.kind='comment_reply' and c.id=n.target_id and c.visibility='visible'
 left join public.community_comments parent on parent.id=c.parent_id and parent.visibility='visible'
 left join public.community_pages p on p.id=c.page_id and p.enabled
 left join public.community_discussion_replies r on n.kind='discussion_reply' and r.id=n.target_id and r.visibility='visible'
 left join public.community_discussions d on d.id=r.discussion_id and d.visibility='visible'
 where n.recipient_id=auth.uid() and ((c.id is not null and parent.id is not null and p.id is not null) or d.id is not null)
 order by n.created_at desc limit 100;
end $$;
create function public.community_activity_read(p_id uuid) returns void language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 update community_private.activity_notifications set read_at=coalesce(read_at,now()) where id=p_id and recipient_id=auth.uid();
 if not found then raise exception 'Notification unavailable'; end if;
end $$;
revoke all on function public.community_my_activity(),public.community_activity_read(uuid) from public,anon,authenticated;
grant execute on function public.community_my_activity(),public.community_activity_read(uuid) to authenticated;
commit;
