-- Local/staging candidate for a Supabase-compatible PostgreSQL database, NOT production-ready.
-- Requires existing anon and authenticated roles. No user-facing writes are granted.
-- No records are inserted: pilot pages must be reviewed and provisioned separately.
begin;
create table public.community_pages (
  id text primary key check (id ~ '^wiki-[a-z0-9]+(-[a-z0-9]+)*$'),
  canonical_path text not null unique check (canonical_path ~ '^/wiki/[a-z0-9]+(-[a-z0-9]+)*/$'),
  enabled boolean not null default false
);
create table public.community_comments (
  id uuid primary key,
  page_id text not null references public.community_pages(id),
  author_id uuid not null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  body text not null check (char_length(body) between 1 and 2000),
  spoiler boolean not null default false,
  visibility text not null default 'hidden' check (visibility in ('visible','hidden','deleted')),
  created_at timestamptz not null default now()
);
create index community_comments_page_created_id_idx on public.community_comments(page_id, created_at, id) where visibility = 'visible';
alter table public.community_pages enable row level security;
alter table public.community_comments enable row level security;
revoke all on public.community_pages, public.community_comments from public, anon, authenticated;
grant select (id, canonical_path) on public.community_pages to anon, authenticated;
grant select (id, page_id, display_name, body, spoiler, created_at) on public.community_comments to anon, authenticated;
create policy community_pages_public_read on public.community_pages for select to anon, authenticated using (enabled);
create policy community_comments_public_read on public.community_comments for select to anon, authenticated using (
  visibility = 'visible' and exists (select 1 from public.community_pages p where p.id = community_comments.page_id)
);
commit;
