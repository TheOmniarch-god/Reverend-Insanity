# Community foundation: not live

The owner approved a forum-style Discussion Center, image-capable participation, Google sign-in, an article-comments pilot and privately reviewed article suggestions. Supabase is a candidate, not a final provider decision; the budget is zero. This directory is **private source material**, not a deployed comments system. The site continues to use its existing external-community fallback. No Supabase project, account, OAuth provider or database has been configured by this change.

## First implementation slice: article identity

`page-identities.json` proposes three pilot articles: Fang Yuan, Spring Autumn Cicada and Qing Mao Mountain. These are initial candidates, not an enabled or exclusive list. Each has a stable ID, canonical wiki path and an explicit alias list. The IDs identify discussion subjects, not users and not authorization grants. IDs must remain stable if a title or URL changes: add a reviewed alias for the old path rather than creating a second conversation. Do not assign aliases without verifying the actual site redirect and meaning.

`scripts/community-page-identities.cjs` validates the registry and resolves a limited set of trusted wiki URLs or relative paths. It strips query/fragment and normalizes a trailing slash, while rejecting ambiguous and unrecognized paths. This is a local foundation for tests and future integration—not a server, access-control boundary or production canonicalization service. Future backend migrations must import reviewed identities into a server-controlled table and enforce eligibility there; never accept a client-provided page ID as proof of authorization. Do not merge reader chapter pages and wiki chapter-guide pages until their conversation relationship is explicitly decided.

Run after export:

```sh
node scripts/export-pages.cjs
node tests/community-page-identities.cjs
python3 scripts/check-pages.py
```

The test checks pilot paths exist in the actual static export, aliases/duplicates are validated, and untrusted hosts and ambiguous paths are rejected. Expand coverage with every route or alias added, including client-side navigation and exported route behavior when the UI is implemented.

## Backend design review before migrations

- Separate production and staging; no real users or content in tests. The project owner must approve service region, billing, operators and data retention before provisioning.
- Google OAuth requires provider setup and exact approved origins/callbacks; do not put client secrets or privileged database credentials in Git or browser assets. Publishable client keys are not authorization: secure every exposed table/function with RLS and explicit grants.
- Separate public profiles from private authentication data. Public reads return only visible comments/posts and public fields; reports, restrictions, roles, email, provider identifiers and moderation events are never public. Avoid granting unrestricted access to base tables when views or explicit functions are needed to protect columns.
- An author may create or change only their own eligible content, within server-side rules. Only trusted moderators may change moderation state; only trusted administrators can manage roles or approved identities. Parent replies must reference the same thread, with a bounded depth, and visibility must be checked across parent/child records.
- Writes remain disabled until server-side abuse controls, a write-disable switch, moderation workflows, privacy and safety policies, account-deletion handling, backup/restore, and role-specific adversarial tests have all passed. No UI-only permission or rate limiting.
- Design reviewed edit suggestions with private proposer/moderator access, stale-revision detection, and a distinct published state set only after an editor applies and deploys a real source revision. Image attachments require an interchangeable storage adapter, moderation, spoiler protection, secure processing and zero-cost quota controls.
- Review public spoiler-safe listing behavior, stable IDs, deletion/tombstones, pagination and shareable static-host-compatible URLs before schema is finalized. The canonical mapping stays independent from the forum presentation.

## Next work

Choose a zero-budget-capable backend and image storage after verification, then write and test migrations and access controls in an isolated staging environment. Build read-only article threads before authenticated posting. Configuration and real publishing require an owner-controlled backend project and Google OAuth setup; never ask for passwords, tokens or secrets in chat. Agree on moderation staffing, policy, budget and pilot pages before a public launch. See `COMMUNITY-QNA-PLAN.md` for the complete phased plan.

## Visible concept preview

`community/preview.html` is an isolated, local-only design concept for discussions, images, article comments and the reviewed-edit flow. It is deliberately outside the public export and contains fictional examples. Its interactions run only in the browser tab; there is no network submission, account or database. Closing/reloading loses changes. Approval in the demo is not a real approval or publication. The file picker creates a temporary local image preview; no image is uploaded.

For development, serve the repository locally and visit `/community/preview.html`; do not expose private source files on a public server. Run `node tests/community-preview.cjs` with jsdom installed. This prototype is not the security model, a production API, or a substitute for the moderation and upload checks required before launch.

## Integrated site prototype

For the entire static site with the concept integrated into the actual Discussion Center, Community and encyclopedia articles, run `node scripts/build-community-preview.cjs`, then serve `dist/` locally. The build adds demo code to the generated output only; the normal exporter and publishing workflow deliberately exclude it. Nothing is transmitted or saved by the prototype. Reloading clears the draft. The preview accepts up to six JPG/PNG/WebP images, at most 20 MB per input file, locally resizes them to at most 2048 pixels and tries to compress each below 500 KB. It can reject files the browser cannot safely process. These temporary prototype limits do not establish production upload policy, security or capacity. The preview can be edited again after previewing and individual images can be removed. The article comment and reply area is local-only on registered wiki pages (apart from the separate Discussion Center); separate threads stay in memory only until reload. An article-top jump shows the number of local preview comments and replies, not live activity. It does not provide actual shared commenting or authentication. Build the preview and serve it before running `tests/community-integrated-preview.cjs` with Playwright and a Chromium binary installed.

## Local suggestion-policy reference (not a backend)

`community/suggestion-policy-reference.cjs` and `tests/community-suggestion-policy.cjs` model a narrow edit-suggestion lifecycle with synthetic users: private author/moderator visibility, author-owned revisions, moderator decisions, stale-source checks, an emergency write switch, and a separate publication step. The publication model requires evidence of an actual deployment and binds approval to the reviewed contents; approval by itself is not publication. Run `node tests/community-suggestion-policy.cjs`.

This is an executable **specification**, not a deployed service or access-control mechanism. It accepts actor roles, page eligibility, current revisions and deployment evidence as trusted inputs; a real backend must obtain and verify all of these server-side, enforce permissions and transitions atomically, and protect every database and storage access path. It does not implement Google login, persistence, rate limiting, moderator audit logs, upload handling, actual deployment verification, backup, or database authorization. Its tests do not prove any real provider is secure. Keep it out of the public export and do not connect real users to it. Provider selection, operating decisions and an independent security review remain prerequisites for staging and public writes.

## Local moderation-policy reference (not a backend)

`community/moderation-policy-reference.cjs` models reporting visible content, private report access, moderator hide/restore and report resolution, and admin-only member restrictions. `node tests/community-moderation-policy.cjs` tests synthetic roles, ownership and the write-disable switch. This model treats inputs as trusted and stores nothing; it is not an authorization boundary. In particular it does not protect database queries, image object URLs or caches, validate an identity, generate an audit log, enforce rate limits, prevent duplicate reports, or implement an appeals process. The current model pauses all modeled writes when the switch is off, including moderator actions; the final incident workflow must decide how authorized moderation can safely continue while public posting is paused. Backend permissions and storage protection must be tested independently before use with real people.

## Local read-only database pilot

`migrations/001_read_only_pilot.sql` is an **unapplied candidate** for a Supabase-compatible PostgreSQL setup, not a selection or a deployment. It creates a server-controlled page list and top-level comments with row-level security, exposes only enabled pages and visible comments, limits public columns, and grants neither anonymous nor authenticated writes. No real data or pilot pages are seeded. Spoiler text is still readable through the public API: a future UI must hide it by default, and labels are not access control. Replies, accounts, posting, reports, images, private edit suggestions and moderation operations are not implemented by this migration.

The isolated synthetic-data test uses PGlite (embedded PostgreSQL); for example, install `@electric-sql/pglite` outside the repo and run `NODE_PATH=/path/to/node_modules node tests/community-read-only-db.cjs`. It tests anon and authenticated roles, hidden/deleted comments, disabled pages, private columns and write denial. It does **not** reproduce the full Supabase API, auth, default grants, service roles, storage policies or deployment environment. Before any staging deployment, independently review the SQL and verify role inheritance/default privileges and API exposure in the actual provider. Do not apply to production or collect real data without the operating decisions and owner approval described above.

`tests/community-local-flow.cjs` also runs an offline synthetic flow against a temporary on-disk PGlite database: a fictional comment survives reopen, stays on its own page, is reported, hidden from anonymous reads and restored. Run it with the same `NODE_PATH` as the read-only database test. The test deletes its temporary database afterward. Its comment and report writes use a privileged local fixture, and its identities are fabricated; this is not a real sign-in, public write API, persistent production report queue, or end-to-end test of provider authorization. No real data, images or email are involved.

`tests/community-local-image-flow.cjs` is an offline storage experiment with two synthetic attachments: it checks persistence across database reopen, spoiler-aware responses in a test-only gateway, hiding a parent or an individual attachment, restoring a parent, and deleting stored bytes. It uses a private fixture table and real sample image bytes in a temporary database; run with the same PGlite `NODE_PATH`. It is not an upload API or storage-provider implementation, and does not test hostile files, image validation/re-encoding, authentication, public object URLs, CDN caches, backups, or complete deletion from external systems. The privileged gateway exists only inside the test. A real service must enforce visibility and spoiler behavior on every delivery path and handle all of those issues independently before uploads can be enabled.

## Local image processing experiment

`image-processing.cjs` is an offline Node/Sharp experiment that checks JPEG/PNG/WebP signatures and decoded format, rejects oversized inputs, excessive pixels and multiple frames, re-encodes to WebP with bounded dimensions and output size, and strips metadata by default. It handles small images as well as resizing larger ones. Its limits match the preview's rough targets but are **not** approved production upload policy. It never uploads or stores images. Install the pinned dependencies with `npm ci --prefix community`, then run `npm --prefix community run test:images`.

Tests exercise real image decoding, EXIF removal, transparency, resizing, noisy output compression and malformed/oversized inputs. This is not a complete security guarantee: safe production deployment still needs isolated processing with resource/time/concurrency limits, an independently reviewed decoder/dependency update policy, private quarantine, robust object authorization, upload quotas, content moderation, cleanup, backups, and tests against the selected provider. Never trust browser-side compression or MIME types as authorization or validation.

## Local persistent comment API (development only)

`local-comment-server.cjs` is the first working local HTTP implementation, not just a reference model. On Node 22+ it stores synthetic comments, one-level replies, reports and moderation visibility in SQLite across restarts for the three proposed pilot identities. `node tests/community-local-comment-server.cjs` starts it on loopback with a temporary database, exercises isolation, role simulation, hide/restore, private report access, reply rules, persistence and the write-disabled state, then removes the database. Node's built-in SQLite is experimental on Node 22.

To run manually for development, set a random `LOCAL_COMMUNITY_TOKEN` of at least 32 characters and run `node community/local-comment-server.cjs`; it binds **only** to `127.0.0.1:8787`. Calls must supply `x-local-token` and a synthetic `x-test-user` (`reader`, `other` or `moderator`). The default local database is `.local-community.sqlite` and is ignored by Git. There is no site UI connected to this API yet; do not enter real data.

**Never expose this server to the internet or use it for production.** Test identities are deliberately selectable by the caller, not authenticated; the token only limits accidental local access. It has no Google OAuth, production authorization, rate limiting, abuse controls, true private storage, backup, image upload, moderation audit, or integration with Supabase. This local SQLite data does not synchronize with the future backend. The read-only Postgres migration and production security/operations requirements remain separate.
