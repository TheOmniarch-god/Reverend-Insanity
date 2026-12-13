-- Register the apology and Eight Honours post for community discussion.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-articles-apology-eight-honours','/wiki/articles-apology-eight-honours/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-articles-apology-eight-honours' and canonical_path='/wiki/articles-apology-eight-honours/' and enabled) then raise exception 'Page identity conflict: wiki-articles-apology-eight-honours'; end if;
end $$;
commit;
