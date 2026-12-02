-- Enable comments for the Gu article without changing global switches.
begin;
insert into public.community_pages(id,canonical_path,enabled)
values ('wiki-gu-worm','/wiki/gu-worm/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-gu-worm' and canonical_path='/wiki/gu-worm/' and enabled) then raise exception 'Gu identity conflict'; end if;
end $$;
commit;
