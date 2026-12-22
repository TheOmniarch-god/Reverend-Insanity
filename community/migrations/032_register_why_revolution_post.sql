-- Register the Revolution terminology essay for community discussion.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-articles-why-revolution','/wiki/articles-why-revolution/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-articles-why-revolution' and canonical_path='/wiki/articles-why-revolution/' and enabled) then raise exception 'Page identity conflict: wiki-articles-why-revolution'; end if;
end $$;
commit;
