-- Register encyclopedia subjects and categories, preserving posting controls.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-category-hidden-inheritances','/wiki/category-hidden-inheritances/',true),
 ('wiki-category-property','/wiki/category-property/',true),
 ('wiki-flower-wine-monk-treasure','/wiki/flower-wine-monk-treasure/',true),
 ('wiki-primeval-sea','/wiki/primeval-sea/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-category-hidden-inheritances' and canonical_path='/wiki/category-hidden-inheritances/' and enabled) then raise exception 'Page identity conflict: wiki-category-hidden-inheritances'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-property' and canonical_path='/wiki/category-property/' and enabled) then raise exception 'Page identity conflict: wiki-category-property'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-flower-wine-monk-treasure' and canonical_path='/wiki/flower-wine-monk-treasure/' and enabled) then raise exception 'Page identity conflict: wiki-flower-wine-monk-treasure'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-primeval-sea' and canonical_path='/wiki/primeval-sea/' and enabled) then raise exception 'Page identity conflict: wiki-primeval-sea'; end if;
end $$;
commit;
