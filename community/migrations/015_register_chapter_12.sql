-- Register the published chapter without changing the posting switches.
begin;
insert into public.community_pages(id,canonical_path,enabled)
values ('wiki-chapter-12','/wiki/chapter-12/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists (select 1 from public.community_pages where id='wiki-chapter-12' and canonical_path='/wiki/chapter-12/' and enabled) then raise exception 'Chapter identity conflict'; end if;
end $$;
commit;
