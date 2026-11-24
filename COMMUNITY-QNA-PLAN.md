# Accounts, comments and community discussions: implementation plan

**Status: foundation in progress; not live.** The owner has approved the forum-style direction, Supabase as the intended backend, and an article-comments pilot. The site does not yet provide accounts or on-site posting. This plan supersedes the earlier Q&A-only proposal. It covers article comments, a separate Discussion space, accounts and the moderation needed to run them safely. It does not authorize creating a service, making accounts, collecting user data or opening posting without the owner's decisions and launch approval.

## 1. The experience we are building

The encyclopedia remains a reference work. Community contributions are clearly identified as member content, not verified encyclopedia facts. Readers can browse without an account; signing in is required to participate.

- **Article comments:** each eligible article has its own conversation beneath the content. Members can post and reply, flag spoilers and report content. Replies are linked to the article and parent comment.
- **Discussion Center:** a separate place for original posts such as questions, theories, observations, corrections and fan conversations. Each post has a title, body, category, author, timestamp and replies. An optional article reference connects a post to an encyclopedia page without turning it into an article edit. Whether the presentation should be a forum, feed or hybrid remains an owner decision; the model should support either.
- **Accounts:** Google sign-in is the initial sign-in method. A profile has a chosen display name; a public username/avatar and editable profile details are decisions for design, not assumed requirements. Google email and provider identifiers are not public. No passwords are stored by this site.
- **Spoilers:** distinguish unmarked content, explicitly hidden spoilers and, if feasible, a clear chapter/volume boundary. Hide both post previews and reply text until a reader chooses to reveal them; prevent accidental exposure in summaries, search and notifications. Spoiler labels are member-supplied, not guarantees.
- **Moderation:** report, review, hide/restore and account restriction must be available before strangers can post. Roles are enforced by the backend, not by hiding buttons. Community guidelines and appeal/contact paths are visible.

Editing the encyclopedia, private messages, automatic imports from Reddit or Discord, payment, rankings and public image/video uploads are **not part of the initial launch**. Link to external communities as before; do not import posts or user data without an approved rights and consent process. Adding these features later requires separate scope and safety review.

## 2. Current site and constraints

- The source repository exports an allowlisted static site to GitHub Pages (`DEPLOY.md`, `scripts/export-pages.cjs`, `.github/workflows/publish-pages.yml`). GitHub Pages cannot itself provide accounts, writable databases or trusted server-side moderation. Keep static publication independent from the community service.
- The existing Discussion Center in `js/app.js` directs people to external communities; article Discussion controls currently send readers there with a topic parameter. `tests/discussions.cjs` verifies this behavior. Replace this honestly and progressively, not with a form that only looks functional. Preserve external links and a useful fallback when the service is unavailable.
- Reader chapter URLs and wiki chapter-guide URLs are distinct. Choose intentionally where chapter comments appear, and keep wiki article identifiers stable across routes, redirects and renames. No duplicate threads should result from aliases, query strings or navigation between static shells and the client router.
- A previous plan identified Supabase as a possible fit. **Recommendation, subject to owner approval:** Supabase Auth with Google, Postgres and row-level security (RLS), plus trusted functions for operations needing stronger rate limits or orchestration. Confirm pricing, quotas, regional availability, retention and operational ownership before selecting it. Equivalent managed alternatives can be evaluated against the same requirements. Do not claim a project has been provisioned.
- Public client configuration (project URL and publishable key, if applicable) is not a secret and is safe only with correct RLS and backend checks. Never put service-role keys, OAuth client secrets, database credentials, private exports or moderation records in browser code, Git or the public site. Deployment must continue to export only approved files.

## 3. Decisions before implementation

1. **Discussion layout:** forum, social feed or hybrid? Recommendation: forum-style topics with readable chronological replies; it naturally accommodates longer questions and theories. Keep the choice open.
2. **Service and ownership:** approve the managed backend, billing owner, environment/region, backup plan and who administers it. Use separate development/staging and production projects.
3. **Scope of comments:** which wiki pages and Reader chapters get them first? Recommendation: pilot a few wiki articles, then expand once moderation and page identities are proven. Decide whether a chapter's reader and guide conversations are shared or separate.
4. **Moderation:** name an owner and any moderators, response expectations, escalation and appeal contact. Decide if new users need approval or are subject to stricter limits.
5. **Safety and policy:** approve community rules, minimum-age/eligibility policy, privacy notice, retention periods, report process, and legal review appropriate to the audience and operating jurisdictions. Do not invent consent or legal guarantees.
6. **Spoiler convention:** approve labels and the chapter/volume scale, especially when different translations use different numbering.
7. **Profile/account policy:** choose public profile fields, handle/display-name rules, and how deleted content or accounts appear in existing conversations.

## 4. Architecture and data boundaries

**Static frontend:** progressive enhancement in existing HTML/CSS/JS. Read views and forms use the chosen service over HTTPS; loading, empty, offline, disabled and error states must be explicit. Do not block encyclopedia content if the service fails. Only show a posting form when the feature is enabled and the service is actually usable.

**Authentication:** use the provider's official OAuth authorization flow with exact allowed production and staging origins and redirect URLs. Test callback and refresh on direct navigation and static route reloads. Maintain sessions using the supported client; protect against open redirects, XSS and token leakage. Support sign-out and account deletion; Google remains the identity provider, not a public display of email.

**Content identity:** maintain an explicit server-controlled mapping of canonical page IDs to approved paths, including historical aliases. Never treat a free-form URL or user-supplied title as the sole trusted identity. Redirects, `/wiki/.../` normalization and client navigation resolve to the same page ID. Keep reader and guide mapping under the owner's decision above.

**Proposed relational model (design, not a final schema):**

| Record | Purpose and constraints |
| --- | --- |
| profiles | Internal auth user ID, chosen display name, optional approved public fields, creation/status. Separate non-public account data. |
| page identities | Stable page ID, canonical path, aliases and eligibility for comments; maintained by trusted administrators. |
| discussion posts | ID, author ID, category, title, body, optional page ID, spoiler level, timestamps, visibility state. |
| comments/replies | ID, author ID, body, spoiler level, timestamps, visibility; references exactly one article or discussion post and optionally a parent in the **same** thread. Use foreign keys and a bounded reply depth. |
| reports | Reporter, content target, reason, status and timestamps; visible only to authorized moderators and the reporter as appropriate. Limit duplicate/abusive reports. |
| roles and moderation events | Server-managed roles, restrictions, moderation actions, reason, actor and timestamps. Private audit log with defined retention and restricted access. |

Use database constraints and transactional server operations for target validity, thread consistency, deletion behavior, state transitions and length limits. Use stable opaque IDs, pagination and indexes. Allow edits/deletions by the author within an agreed policy; preserve thread structure with a neutral placeholder where needed. Moderation status and role changes must never be writable by ordinary users. Start with plain text and safely rendered links; no raw HTML. Validate and escape all content, use safe URL schemes, and mitigate stored XSS, CSRF where applicable and link abuse.

**Security:** deny by default. Test RLS and trusted functions as anonymous users, two unrelated signed-in users, an author, moderator and administrator. Only published, non-hidden content and intended public profile fields are readable publicly. Hidden/deleted content, reports, emails, provider IDs and audit details are private. Use server-side authorization for every mutation, role and ownership check; never trust client-supplied authorship or role. Implement account and IP/edge rate limits where technically possible, quotas and abuse detection on trusted infrastructure—not localStorage or UI-only throttles. Document limitations of shared IPs and avoid exposing IP addresses publicly. Treat CAPTCHA and automated moderation as optional aids, not substitutes for moderation.

## 5. Delivery phases and acceptance gates

Each phase should have a small reviewable change, automated tests, accessible/responsive UI, a staging smoke test and a rollback path. Never use real users' data as test fixtures. No public posting before the safety gate.

### Phase 0 — Approve product and operations

- Resolve the decisions in section 3, especially presentation, backend, pilot scope and moderation ownership.
- Map current routes and Discussion entry points; document canonical page IDs and aliases. Confirm what the exporter publishes.
- Define launch budget, free-tier limits, support contact, incident ownership, backup/restore expectations and how to disable writes.
- **Gate:** owner approves scope, operating responsibilities and service choice. No external project creation or OAuth setup before approval.

### Phase 1 — Foundation in staging

- Create separate staging resources with owner authorization. Configure Google OAuth and explicit callback/origin allowlists; document setup without recording secrets in the repository.
- Write versioned schema migrations, RLS, minimal role provisioning and reproducible local/staging configuration. Seed only synthetic data. Use protected credentials and least privilege.
- Prove anonymous reads and authenticated session lifecycle, including sign-in, return to intended page, refresh and sign-out.
- **Gate:** permission tests prove users cannot read private fields or alter other users' content/roles. Restore and rollback migrations are documented and tested.

### Phase 2 — Article comments pilot

- Build read-only article threads with canonical page mapping and a useful signed-out state. Add Google sign-in, a comment composer, bounded replies, spoiler controls, edit/delete own content and reporting.
- Support keyboard navigation, visible focus, screen readers, mobile and all site themes. Preserve article reading if the service is down. Handle validation, retries and duplicate submissions.
- Test direct load, SPA navigation, aliases, refresh, two articles, unauthorized writes, private data access, malicious text/links, spoiler previews and network errors.
- **Gate:** limited pilot on approved pages; no cross-article leakage or duplicate threads; moderation/rate-limit gate below must be met before public writes.

### Phase 3 — Discussion Center

- Add the approved forum/feed presentation with categories, paginated lists, individual posts and replies, optional related article, spoilers and reporting. Search, likes and notifications are not launch requirements unless approved separately.
- Use stable shareable URLs compatible with the Pages export and direct refresh. If the export cannot emit dynamic post routes, use a tested query-based route or a real route mechanism; do not rely on a Pages 404 response pretending to be a successful deep link. Establish how public posts are indexed and avoid exposing hidden content in metadata.
- Replace the existing external-only text only when on-site posting works. Keep external community links and clearly distinguish them from site-hosted conversations.
- **Gate:** created posts persist and are discoverable, deep links work on production-like static hosting, permissions hold and fallback states remain useful.

### Phase 4 — Moderation and launch safety (required before public writes)

- Build a restricted report queue with content context, hide/restore, account restrictions and a private audit trail. Define who handles urgent abuse, escalation, appeals and moderator absence. Protect against moderator self-escalation; provision roles through a trusted administrative process.
- Implement server-enforced limits for posting and reporting, content limits, operational alerting and a tested global write-disable switch that leaves published content readable where safe. Have a manual escalation route and backup contact.
- Publish approved community rules and update privacy, deletion and contact notices to reflect the actual provider, purposes, public fields and retention. Make clear public posts can be read and copied by others. Confirm deletion/export procedures and how provider-side account removal is handled.
- **Gate:** moderation and security review, accessibility and spoiler review, backup/restore drill, incident/rollback rehearsal, owner sign-off and a small private or invited trial. Do not launch unmoderated public posting.

### Phase 5 — Gradual release and operations

- Enable a limited group, review abuse and feedback, then expand article eligibility and the Discussion Center in stages. Monitor errors, latency, quotas, failed logins, report backlog and service costs without logging sensitive text or tokens unnecessarily.
- Document support, daily moderation, backup verification, account deletion, retention schedules, provider outages, dependency updates and recovery. Restrict access to logs and backups.
- If abuse, cost or security exceeds capacity, disable writes, preserve static encyclopedia availability and communicate the status. Review the pilot before adding reactions, notifications, uploads or more sign-in methods.

## 6. Definition of done for the complete initial release

- A signed-out visitor can read public discussions; a member can sign in with Google, choose an appropriate display name, comment, reply, create a discussion post, report content, sign out and request account deletion through a working process.
- Comments stay attached to the correct canonical article; posts and replies survive reload and have shareable, functioning URLs. User-submitted content is clearly distinct from encyclopedia articles.
- Spoilers are hidden in every relevant display until revealed; accessibility, mobile and dark/light themes work. External links and encyclopedia reading remain available during service failure.
- Moderators can handle reports and abuse with server-enforced permissions, a private audit trail and a tested kill switch. Outsiders cannot read private account/report data, bypass ownership, promote themselves or write while blocked.
- Privacy and community rules describe the live system; backup/restore, quotas, maintenance and a named operational owner are in place. The feature is deployed only after staging and owner approval.

## 7. Next concrete step

The first proposed pilot identities and route-resolution tests are in `community/`. Next, review the backend schema and permissions, decide the exact pilot pages and operational ownership, and prepare isolated staging. Do not provision production, request credentials in chat, or collect real account data before the remaining operating decisions are agreed.
