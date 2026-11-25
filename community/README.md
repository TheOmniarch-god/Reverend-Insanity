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

For the entire static site with the concept integrated into the actual Discussion Center, Community and encyclopedia articles, run `node scripts/build-community-preview.cjs`, then serve `dist/` locally. The build adds demo code to the generated output only; the normal exporter and publishing workflow deliberately exclude it. Nothing is transmitted or saved by the prototype. Reloading clears the draft. The preview accepts up to six JPG/PNG/WebP images, at most 20 MB per input file, locally resizes them to at most 2048 pixels and tries to compress each below 500 KB. It can reject files the browser cannot safely process. These temporary prototype limits do not establish production upload policy, security or capacity. The preview can be edited again after previewing and individual images can be removed. The article comment and reply area is local-only on registered wiki pages (apart from the separate Discussion Center); separate threads stay in memory only until reload. It does not provide actual shared commenting or authentication. Build the preview and serve it before running `tests/community-integrated-preview.cjs` with Playwright and a Chromium binary installed.
