# Community foundation: not live

The owner approved moving forward with a forum-style Discussion Center and Supabase as the intended backend, with Google sign-in and an article-comments pilot. This directory is **private source material**, not a deployed comments system. The site continues to use its existing external-community fallback. No Supabase project, account, OAuth provider or database has been configured by this change.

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
- Review public spoiler-safe listing behavior, stable IDs, deletion/tombstones, pagination and shareable static-host-compatible URLs before schema is finalized. The canonical mapping stays independent from the forum presentation.

## Next work

Write and test migrations and RLS in an isolated staging environment, then build read-only article threads before authenticated posting. Configuration and real publishing require an owner-controlled backend project and Google OAuth setup; never ask for passwords, tokens or secrets in chat. Agree on moderation staffing, policy, budget and pilot pages before a public launch. See `COMMUNITY-QNA-PLAN.md` for the complete phased plan.
