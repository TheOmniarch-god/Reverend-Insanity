-- Owners can edit or remove their own visible comments. Author IDs remain private.
begin;
create function public.community_my_comment_ids(p_ids uuid[]) returns setof uuid
language plpgsql stable security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null or p_ids is null or cardinality(p_ids)>100 then raise exception 'Invalid request'; end if;
 return query select c.id from public.community_comments c where c.id=any(p_ids) and c.author_id=auth.uid() and c.visibility='visible';
end $$;
create function public.community_edit_my_comment(p_id uuid,p_body text,p_spoiler boolean) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 if p_body is null or length(btrim(p_body)) not between 1 and 2000 or p_spoiler is null then raise exception 'Invalid comment'; end if;
 if exists(select 1 from community_private.restricted_users where user_id=auth.uid()) or not coalesce((select writes_enabled from community_private.settings where singleton),false) then raise exception 'Editing unavailable'; end if;
 update public.community_comments set body=btrim(p_body),spoiler=p_spoiler where id=p_id and author_id=auth.uid() and visibility='visible';
 if not found then raise exception 'Comment unavailable'; end if;
end $$;
create function public.community_delete_my_comment(p_id uuid) returns void
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 update public.community_comments set visibility='deleted' where id=p_id and author_id=auth.uid() and visibility='visible';
 if not found then raise exception 'Comment unavailable'; end if;
end $$;
revoke all on function public.community_my_comment_ids(uuid[]),public.community_edit_my_comment(uuid,text,boolean),public.community_delete_my_comment(uuid) from public,anon,authenticated;
grant execute on function public.community_my_comment_ids(uuid[]),public.community_edit_my_comment(uuid,text,boolean),public.community_delete_my_comment(uuid) to authenticated;
commit;
