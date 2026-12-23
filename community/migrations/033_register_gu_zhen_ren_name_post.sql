-- Register the Gu Zhen Ren title and naming essay for community discussion.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-articles-gu-zhen-ren-name','/wiki/articles-gu-zhen-ren-name/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-articles-gu-zhen-ren-name' and canonical_path='/wiki/articles-gu-zhen-ren-name/' and enabled) then raise exception 'Page identity conflict: wiki-articles-gu-zhen-ren-name'; end if;
end $$;
commit;
