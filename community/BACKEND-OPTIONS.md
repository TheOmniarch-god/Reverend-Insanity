# Backend options for a $0 community pilot

Research date: 2026-11-15. This is a recommendation for review, not a configured service or approval to collect data. Terms and limits may change; confirm them in the provider dashboard before provisioning.

## Recommendation

Use **Supabase Free as the first staging candidate**, with its database, Google OAuth and private object storage, because the intended pilot fits its documented free product stack and our read-only PostgreSQL experiment is compatible in principle. Do not upgrade to paid billing or assume its free plan will support the eventual full community. This is not an assurance that its free service will meet our backup, moderation, abuse prevention or image-processing requirements; verify those in a synthetic staging project before considering production.

The existing PostgreSQL migration is an **unapplied candidate**, not a secure production system. Free-tier availability and exact quota-enforcement behavior must be tested. Build a write-disable control and usage safeguards before enabling any real writes; limits in the browser are not security. Keep static GitHub Pages usable if community services stop working.

## Comparison

| Option | Benefits | Zero-budget concern |
| --- | --- | --- |
| Supabase Free | Documented free Postgres, auth and object storage; 500 MB database/project, 1 GB storage, 5 GB uncached egress and 5 GB cached egress, plus up to two free projects subject to account limits. [Pricing](https://supabase.com/pricing), [billing](https://supabase.com/docs/guides/platform/billing-on-supabase). | Small image capacity, possible inactivity pause after one week, no automatic backups on Free. [Pricing](https://supabase.com/pricing). Quota exhaustion can interrupt service. Verify what limits apply across projects and whether suitable server-side abuse and image processing controls can be operated for $0. |
| Cloudflare Workers + D1 + R2 | Workers/D1 offer free allowances; R2 standard storage includes 10 GB-month and free direct egress. [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [R2 pricing](https://developers.cloudflare.com/r2/pricing/). | R2 requires a subscription checkout; usage above its allowance is metered. Spending limits do not guarantee a maximum invoice. [R2 setup](https://developers.cloudflare.com/r2/get-started/), [billing](https://developers.cloudflare.com/billing/understand/usage-based-billing/). Not suitable for a strict no-billing commitment without further proof. Google login and authorization also need additional design. |
| Firebase + Cloud Storage | Has managed authentication and database products. | Cloud Storage requires the pay-as-you-go Blaze plan even when usage is within free allowances. [Firebase storage FAQ](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024). Not the first choice for a strict $0/no-billing pilot. |

## What 1 GB means for images

These are simplified **decimal GB** estimates, not upload limits or capacity promises. Our preview's 500 KiB compression target is not a guaranteed output size and is not production policy. Quarantine, thumbnails, replacement versions, metadata, other files and backups reduce actual capacity. Storage and traffic are different limits.

- At an average **100 KB** stored per image, 1 GB holds at most about **10,000** images before overhead.
- At an average **500 KiB**, 1 GB holds at most about **1,953** images before overhead.
- **35,000** images averaging 500 KiB would need about **17.9 GB** for one copy alone—far beyond 1 GB.
- 5 GB of uncached transfer corresponds to about **9,765** deliveries of 500 KiB images if nothing else consumes the quota. Cache behavior and database/auth traffic affect the real figure; cached and uncached quotas are distinct.

Do not promise unlimited uploads or permanent free availability. Enforce server-side per-file, per-user and total limits, reserve headroom for quarantine and cleanup, monitor capacity, and stop uploads **before** exhausting available storage. Total quota checks must be concurrency-safe and must include pending uploads and retained objects. Confirm alerts and limits in the actual provider; application safeguards alone cannot guarantee zero cost if paid billing is enabled.

## Durability and launch gates

Comments and images must survive refresh and ordinary restarts. Neither a free account nor this prototype guarantees permanent retention. Before real usage, agree who maintains exports, where independent encrypted database and image backups are kept, how often they run, retention/deletion and access controls, and how to restore them. The free pricing page excludes automatic backups; measure a real export and restore using synthetic data. Inactivity pauses, quotas, provider policy changes and account loss are operational risks.

Before a live launch, independently verify Google OAuth, RLS and API grants in actual staging; quarantine and safely decode/re-encode images; strip metadata; protect object access, hidden/spoiler delivery and caches; enforce roles, rate limits and quotas server-side; test reporting, account deletion and moderation; and approve privacy, rights and moderation operations. Images and text are both launch requirements, not a promise that text-only posting goes live first.

## Owner action

No action is required yet. Before creating projects, the owner will need to approve the service, ownership, region, staging/production arrangement and backup plan. Never share passwords, OAuth secrets, verification codes or service-role keys in chat. Google performs Google sign-in and any required verification itself.
