-- Register category discussions without changing existing identities or permissions.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-category-buildings-and-institutions','/wiki/category-buildings-and-institutions/',true),
 ('wiki-category-cultivation-anatomy','/wiki/category-cultivation-anatomy/',true),
 ('wiki-category-cultivation-practices','/wiki/category-cultivation-practices/',true),
 ('wiki-category-cultivation-ranks','/wiki/category-cultivation-ranks/',true),
 ('wiki-category-food-and-drink','/wiki/category-food-and-drink/',true),
 ('wiki-category-inheritances','/wiki/category-inheritances/',true),
 ('wiki-category-living-world','/wiki/category-living-world/',true),
 ('wiki-category-materials-and-resources','/wiki/category-materials-and-resources/',true),
 ('wiki-category-natural-places','/wiki/category-natural-places/',true),
 ('wiki-category-organizations','/wiki/category-organizations/',true),
 ('wiki-category-settlements','/wiki/category-settlements/',true),
 ('wiki-category-social-paths','/wiki/category-social-paths/',true),
 ('wiki-category-treasures','/wiki/category-treasures/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-category-buildings-and-institutions' and canonical_path='/wiki/category-buildings-and-institutions/' and enabled) then raise exception 'Page identity conflict: wiki-category-buildings-and-institutions'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-cultivation-anatomy' and canonical_path='/wiki/category-cultivation-anatomy/' and enabled) then raise exception 'Page identity conflict: wiki-category-cultivation-anatomy'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-cultivation-practices' and canonical_path='/wiki/category-cultivation-practices/' and enabled) then raise exception 'Page identity conflict: wiki-category-cultivation-practices'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-cultivation-ranks' and canonical_path='/wiki/category-cultivation-ranks/' and enabled) then raise exception 'Page identity conflict: wiki-category-cultivation-ranks'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-food-and-drink' and canonical_path='/wiki/category-food-and-drink/' and enabled) then raise exception 'Page identity conflict: wiki-category-food-and-drink'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-inheritances' and canonical_path='/wiki/category-inheritances/' and enabled) then raise exception 'Page identity conflict: wiki-category-inheritances'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-living-world' and canonical_path='/wiki/category-living-world/' and enabled) then raise exception 'Page identity conflict: wiki-category-living-world'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-materials-and-resources' and canonical_path='/wiki/category-materials-and-resources/' and enabled) then raise exception 'Page identity conflict: wiki-category-materials-and-resources'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-natural-places' and canonical_path='/wiki/category-natural-places/' and enabled) then raise exception 'Page identity conflict: wiki-category-natural-places'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-organizations' and canonical_path='/wiki/category-organizations/' and enabled) then raise exception 'Page identity conflict: wiki-category-organizations'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-settlements' and canonical_path='/wiki/category-settlements/' and enabled) then raise exception 'Page identity conflict: wiki-category-settlements'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-social-paths' and canonical_path='/wiki/category-social-paths/' and enabled) then raise exception 'Page identity conflict: wiki-category-social-paths'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-treasures' and canonical_path='/wiki/category-treasures/' and enabled) then raise exception 'Page identity conflict: wiki-category-treasures'; end if;
end $$;
commit;
