-- Register the published Chapter 13 guide and its sourced creature article.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-chapter-13','/wiki/chapter-13/',true),
 ('wiki-dragon-pill-crickets','/wiki/dragon-pill-crickets/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-chapter-13' and canonical_path='/wiki/chapter-13/' and enabled) then raise exception 'Page identity conflict: wiki-chapter-13'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-dragon-pill-crickets' and canonical_path='/wiki/dragon-pill-crickets/' and enabled) then raise exception 'Page identity conflict: wiki-dragon-pill-crickets'; end if;
end $$;
commit;
