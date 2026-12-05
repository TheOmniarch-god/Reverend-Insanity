-- Register new sourced encyclopedia entries and their categories without altering posting switches.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-category-cosmology','/wiki/category-cosmology/',true),
 ('wiki-category-creatures','/wiki/category-creatures/',true),
 ('wiki-category-objects','/wiki/category-objects/',true),
 ('wiki-green-bamboo-wine','/wiki/green-bamboo-wine/',true),
 ('wiki-gu-yue-village-inn','/wiki/gu-yue-village-inn/',true),
 ('wiki-jiang-ya','/wiki/jiang-ya/',true),
 ('wiki-predicaments','/wiki/predicaments/',true),
 ('wiki-river-of-time','/wiki/river-of-time/',true),
 ('wiki-strength-gu','/wiki/strength-gu/',true),
 ('wiki-vital-gu','/wiki/vital-gu/',true),
 ('wiki-wisdom-gu','/wiki/wisdom-gu/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists (select 1 from public.community_pages where id='wiki-category-cosmology' and canonical_path='/wiki/category-cosmology/' and enabled) then raise exception 'Page identity conflict: wiki-category-cosmology'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-category-creatures' and canonical_path='/wiki/category-creatures/' and enabled) then raise exception 'Page identity conflict: wiki-category-creatures'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-category-objects' and canonical_path='/wiki/category-objects/' and enabled) then raise exception 'Page identity conflict: wiki-category-objects'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-green-bamboo-wine' and canonical_path='/wiki/green-bamboo-wine/' and enabled) then raise exception 'Page identity conflict: wiki-green-bamboo-wine'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-gu-yue-village-inn' and canonical_path='/wiki/gu-yue-village-inn/' and enabled) then raise exception 'Page identity conflict: wiki-gu-yue-village-inn'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-jiang-ya' and canonical_path='/wiki/jiang-ya/' and enabled) then raise exception 'Page identity conflict: wiki-jiang-ya'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-predicaments' and canonical_path='/wiki/predicaments/' and enabled) then raise exception 'Page identity conflict: wiki-predicaments'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-river-of-time' and canonical_path='/wiki/river-of-time/' and enabled) then raise exception 'Page identity conflict: wiki-river-of-time'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-strength-gu' and canonical_path='/wiki/strength-gu/' and enabled) then raise exception 'Page identity conflict: wiki-strength-gu'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-vital-gu' and canonical_path='/wiki/vital-gu/' and enabled) then raise exception 'Page identity conflict: wiki-vital-gu'; end if;
 if not exists (select 1 from public.community_pages where id='wiki-wisdom-gu' and canonical_path='/wiki/wisdom-gu/' and enabled) then raise exception 'Page identity conflict: wiki-wisdom-gu'; end if;
end $$;
commit;
