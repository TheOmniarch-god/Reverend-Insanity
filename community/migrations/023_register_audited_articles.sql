-- Register reviewed encyclopedia articles without changing community posting switches.
begin;
insert into public.community_pages(id,canonical_path,enabled) values
 ('wiki-bai-village','/wiki/bai-village/',true),
 ('wiki-black-wild-boar','/wiki/black-wild-boar/',true),
 ('wiki-brother-feng','/wiki/brother-feng/',true),
 ('wiki-category-plants','/wiki/category-plants/',true),
 ('wiki-fang-lineage-inheritance','/wiki/fang-lineage-inheritance/',true),
 ('wiki-first-gu-yue-clan-leader','/wiki/first-gu-yue-clan-leader/',true),
 ('wiki-fourth-gu-yue-clan-leader','/wiki/fourth-gu-yue-clan-leader/',true),
 ('wiki-gu-chamber','/wiki/gu-chamber/',true),
 ('wiki-gu-refinement','/wiki/gu-refinement/',true),
 ('wiki-gu-yue-academy','/wiki/gu-yue-academy/',true),
 ('wiki-gu-yue-aunt','/wiki/gu-yue-aunt/',true),
 ('wiki-gu-yue-clan-leaders-pavilion','/wiki/gu-yue-clan-leaders-pavilion/',true),
 ('wiki-moon-orchid','/wiki/moon-orchid/',true),
 ('wiki-spear-bamboo','/wiki/spear-bamboo/',true),
 ('wiki-spirit-spring','/wiki/spirit-spring/',true),
 ('wiki-ten-great-mystical-gu','/wiki/ten-great-mystical-gu/',true),
 ('wiki-xiong-village','/wiki/xiong-village/',true),
 ('wiki-younger-brother-zhang','/wiki/younger-brother-zhang/',true)
on conflict (id) do update set enabled=true where community_pages.canonical_path=excluded.canonical_path;
do $$ begin
 if not exists(select 1 from public.community_pages where id='wiki-bai-village' and canonical_path='/wiki/bai-village/' and enabled) then raise exception 'Page identity conflict: wiki-bai-village'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-black-wild-boar' and canonical_path='/wiki/black-wild-boar/' and enabled) then raise exception 'Page identity conflict: wiki-black-wild-boar'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-brother-feng' and canonical_path='/wiki/brother-feng/' and enabled) then raise exception 'Page identity conflict: wiki-brother-feng'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-category-plants' and canonical_path='/wiki/category-plants/' and enabled) then raise exception 'Page identity conflict: wiki-category-plants'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-fang-lineage-inheritance' and canonical_path='/wiki/fang-lineage-inheritance/' and enabled) then raise exception 'Page identity conflict: wiki-fang-lineage-inheritance'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-first-gu-yue-clan-leader' and canonical_path='/wiki/first-gu-yue-clan-leader/' and enabled) then raise exception 'Page identity conflict: wiki-first-gu-yue-clan-leader'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-fourth-gu-yue-clan-leader' and canonical_path='/wiki/fourth-gu-yue-clan-leader/' and enabled) then raise exception 'Page identity conflict: wiki-fourth-gu-yue-clan-leader'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-gu-chamber' and canonical_path='/wiki/gu-chamber/' and enabled) then raise exception 'Page identity conflict: wiki-gu-chamber'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-gu-refinement' and canonical_path='/wiki/gu-refinement/' and enabled) then raise exception 'Page identity conflict: wiki-gu-refinement'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-gu-yue-academy' and canonical_path='/wiki/gu-yue-academy/' and enabled) then raise exception 'Page identity conflict: wiki-gu-yue-academy'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-gu-yue-aunt' and canonical_path='/wiki/gu-yue-aunt/' and enabled) then raise exception 'Page identity conflict: wiki-gu-yue-aunt'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-gu-yue-clan-leaders-pavilion' and canonical_path='/wiki/gu-yue-clan-leaders-pavilion/' and enabled) then raise exception 'Page identity conflict: wiki-gu-yue-clan-leaders-pavilion'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-moon-orchid' and canonical_path='/wiki/moon-orchid/' and enabled) then raise exception 'Page identity conflict: wiki-moon-orchid'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-spear-bamboo' and canonical_path='/wiki/spear-bamboo/' and enabled) then raise exception 'Page identity conflict: wiki-spear-bamboo'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-spirit-spring' and canonical_path='/wiki/spirit-spring/' and enabled) then raise exception 'Page identity conflict: wiki-spirit-spring'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-ten-great-mystical-gu' and canonical_path='/wiki/ten-great-mystical-gu/' and enabled) then raise exception 'Page identity conflict: wiki-ten-great-mystical-gu'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-xiong-village' and canonical_path='/wiki/xiong-village/' and enabled) then raise exception 'Page identity conflict: wiki-xiong-village'; end if;
 if not exists(select 1 from public.community_pages where id='wiki-younger-brother-zhang' and canonical_path='/wiki/younger-brother-zhang/' and enabled) then raise exception 'Page identity conflict: wiki-younger-brother-zhang'; end if;
end $$;
commit;
