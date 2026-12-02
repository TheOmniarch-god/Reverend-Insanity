# Community rollout: implementation checklist

Status: planning and safety review. This document does not enable public posting.

## Scope

- Extend article discussions beyond the three existing pilot identities. Every eligible article needs a stable server-controlled identity; aliases and redirects must resolve to the same thread, including client-side navigation and static exports. Inventory actual routes before importing them. Do not use client-provided paths as authorization.
- Complete Discussion Center posting, replies, reporting and moderation. A comment on a discussion post belongs to that post, not to an article thread. Keep the moderator-only pilot and write switches in place until launch checks pass.
- Art: owner decision pending. Prefer a private correction/suggestion tied to a stable artwork ID for naming or attribution errors; do not expose general artwork comments by default. Preserve correct attribution and artist context.
- Display Moderator and Admin badges based on trusted server-side roles, never on display names or client-provided flags. The existing moderators table is private and supports moderator authorization; it does not establish a separate admin role. Define admin provisioning and permissions before adding an admin badge. Do not expose email or private role-management data.

## Launch gates

- Verify identity mapping for all eligible articles, aliases, redirects, and exports; confirm how reader chapters and chapter guides relate before joining their threads.
- Exercise real sign-in, moderator-only posting/replies, reports, hide/restore, image authorization, navigation and error handling; test role spoofing, restricted users, throttles, emergency switches and private report access.
- Verify account deletion, image lifecycle and a backup restore; review moderation staffing and abuse controls. Keep posting disabled for the public until these checks and owner approval.
- Configure transactional SMTP and verify real signup/confirmation and password recovery separately; email delivery is not yet operational for the public. Google sign-in remains available independently.
- Apply migrations only after review and tests; never expose privileged credentials or allow clients to grant themselves roles.

## Article identity maintenance

`node scripts/generate-community-article-pages.cjs` derives the content registry from the site route data, excluding gallery routes and policy pages. `--check` detects changes. Review the generated identities, retain old IDs across renames, and register additions on the server with a reviewed migration before deploying the new bundle. Wiki chapter-guide discussions remain separate from reader routes. Never accept a client path as authorization.

The public badge function returns labels only for visible content; roles remain private and must be provisioned by an operator. An Admin badge is a presentation role and does not itself grant moderation or database privileges.
