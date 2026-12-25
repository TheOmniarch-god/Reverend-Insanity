-- Register Chapter 14's discussion identity used by the Reader and wiki guide.
begin;
insert into public.community_pages(id,canonical_path,enabled)
values ('wiki-chapter-14','/wiki/chapter-14/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-chapter-14' and canonical_path='/wiki/chapter-14/' and enabled) then
  raise exception 'Page identity conflict: wiki-chapter-14';
 end if;
end $$;
commit;
