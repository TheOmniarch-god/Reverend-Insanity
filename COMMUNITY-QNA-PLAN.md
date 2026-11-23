# Community Q&A: a plan, not yet built

This is a plan for turning the Community hub from a directory of outside links
into a real place to post and answer questions on this site, backed by
Supabase. Nothing in this document is implemented yet - the hub today is
still the static card-based directory described in the main README/DEPLOY
notes. This file exists so the direction is written down before any of it is
built, and so a future session (or another contributor) can pick it up with
the scope and open questions intact rather than guessing at intent.

## Why Supabase

The site is a static export (see `DEPLOY.md`): plain HTML/CSS/JS with no
server of its own, published to GitHub Pages. A real Q&A system needs a
database, authentication and row-level permissions that a static export can't
provide by itself. Supabase was the owner's stated choice because it gives
all three (Postgres, auth, and row-level security policies) behind a
generated REST/JS client, without standing up and maintaining a custom
backend - the client-side JS the site already uses can talk to it directly.

## Scope of a first version

Keep the first version small and moderate-able by one person:

- Sign in (Supabase Auth - email magic link, or a Discord OAuth login since
  the community already centers on the Discord server).
- Post a question, scoped to one of the existing sub-communities/categories
  shown on the hub today (general, fan art, theories, translations, etc. -
  reuse the hub's existing category demarcation rather than invent a new
  taxonomy).
- Reply to a question (flat replies to start; threaded replies are a later
  iteration, not v1).
- Upvote a question or reply (simple signal for sorting; not a full
  reputation system).
- Basic moderation: hide/delete own post, and a site-owner-only moderation
  view (role check against a Supabase table, enforced by RLS, not just
  hidden in the UI).

Deliberately out of scope for v1: notifications, private messages, markdown
rendering beyond plain text and links, search, and any kind of reputation or
badge system. Each of those is a reasonable v2+ addition once the basic loop
(ask, answer, upvote) is proven.

## Rough data model

```
profiles        id (= auth.users.id), display_name, avatar_url, created_at
categories      id, slug, label            -- mirrors the hub's existing demarcation
questions       id, author_id, category_id, title, body, created_at, pinned
replies         id, question_id, author_id, body, created_at
votes           id, user_id, target_type ('question'|'reply'), target_id, created_at
```

Row-level security sketch:
- Anyone (including signed-out visitors) can `select` from `questions`,
  `replies`, `categories` - the hub should stay readable without an account,
  the same way the rest of the encyclopedia is.
- `insert`/`update`/`delete` on `questions`/`replies` requires
  `auth.uid() = author_id`.
- `votes` has a unique constraint on `(user_id, target_type, target_id)` so a
  user can't vote twice; `insert`/`delete` requires `auth.uid() = user_id`.
- A separate `moderators` table (or a boolean column on `profiles`, checked
  in policies) gates hide/delete of other users' content. Keep moderator
  status server-side only - never trust a client-supplied flag.

## How this fits the static site

The exported site stays static; the Q&A screens become a small set of pages
that load the Supabase JS client and render client-side, the same pattern
`js/app.js` already uses for the rest of the single-page shell. No build
step changes are needed in `scripts/export-pages.cjs` beyond allow-listing
the new JS file and making sure the Supabase project URL/anon key (public by
design in Supabase's model - access is enforced by RLS, not by hiding the
key) are included in the export.

## Open questions for the owner before building this

1. **Auth provider:** email magic link, Discord OAuth, or both? Discord OAuth
   matches the existing community but adds a Discord app registration step.
2. **Moderation staffing:** who else, if anyone, gets the moderator role
   besides the owner? This affects whether the `moderators` table needs an
   admin UI in v1 or can just be edited by hand in the Supabase dashboard.
3. **Content moved or linked?** Should existing Discord/Reddit conversations
   stay purely external links (as today), or should the new Q&A system
   eventually try to mirror/import highlights from them? Recommend: keep
   them fully separate at first - don't attempt a Discord/Reddit import for
   v1.
4. **Spam/abuse handling at zero moderators online:** a simple per-IP or
   per-account rate limit (e.g. Supabase Edge Function or a Postgres
   function checked on insert) should land before this opens publicly, not
   after.

## Suggested order of work (once scoped/approved)

1. Create the Supabase project; write the schema and RLS policies above as
   SQL migrations checked into the repo (not just clicked together in the
   dashboard), so the schema is reviewable and reproducible.
2. Build the read-only views first (list questions by category, open a
   question and its replies) against seed data, wired into the existing
   Community hub card design so it feels like part of the same site.
3. Add auth and posting once the read path is solid and reviewed.
4. Add voting and the moderator view last.

Each step should ship with its own tests (the repo's existing
`tests/*.cjs`/`tests/*.py` pattern) before moving to the next.
