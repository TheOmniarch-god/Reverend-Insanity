-- Register Moon Shadow Gu's discussion identity from its wiki article.
begin;
insert into public.community_pages(id,canonical_path,enabled)
values ('wiki-moon-shadow-gu','/wiki/moon-shadow-gu/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-moon-shadow-gu' and canonical_path='/wiki/moon-shadow-gu/' and enabled) then
  raise exception 'Page identity conflict: wiki-moon-shadow-gu';
 end if;
end $$;
commit;
