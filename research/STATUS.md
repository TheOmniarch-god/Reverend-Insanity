# Project status — confirmed 2026-11-15

Private editorial handoff. This file is deliberately outside the published
website; `scripts/export-pages.cjs` exports only an allowlisted `dist/` tree.

## Place

| Item | Confirmed value |
| --- | --- |
| Repository | `TheOmniarch-god/Reverend-Insanity` (private source of truth) |
| Branch | `arena/8981fbff-reverend-insanity` (active) |
| Base / HEAD at session start | `9eda0de29da4125419c55e3d1eebd44660b2031c`, merge of PR #44 "Match additional creator artworks" |
| Working tree at session start | clean; no uncommitted or unpushed work |
| Open pull requests | none; PRs #1–#44 are merged |
| Latest deployment | the `main` publishing workflow deploys `dist/` to `TheOmniarch-god/TheOmniarch-god.github.io`; feature branches do not publish |
| Google Drive | connected; the recovery documents listed below are readable |

## Drive check

The newest private handoff set (uploaded 2026-11-15 19:27 UTC) is:

- `encyclopedia-project-memory-2026-11-09-four-reconciled.md`
- `artist-batch-01-checkpoint-2026-11-09-four-reconciled.md`
- `encyclopedia-all-artists-plan-2026-11-09-four-reconciled.md`

Earlier copies (`…-latest.md`, `…batch 01 checkpoint.md`, `…2026-11-09.md`)
are superseded snapshots. The newest checkpoint describes a **20-artist
delivery that is not finished**: four Big/High artists source-reconciled
(夜观梧 27/27, 欧卡Q 34/34, 颜值染料 40/40, 第晃 39/39), occ东方树叶 partial
(91/92), 灌木鸩 inventoried but not imported, and 1,566 source records /
1,541 distinct derivatives / 25 aliases / 58 creator-post matches. It says
that work was **uncommitted, unpushed and unpublished**.

## Important discrepancy

That checkpoint work is **not in this checkout and not on any remote branch**.
At session start the repository had 228 artist records, **1,335** artwork
source records and 2,670 optimized WebP assets, i.e. exactly the merged PR #44
state. The extra 231 source records, five artists' derivatives and the private
import manifests described in Drive were lost with the previous session's
temporary workspace. The 80 MB `workspace-…zip` in Drive is an unrelated
vlog-editing archive, not a backup of that work. Drive originals and the
handoff documents remain the recovery sources, so continuing means rebuilding
the imports from source rather than resuming an existing working tree.

## Work continued in this session

- Fresh, paginated, recursive Drive metadata inventory for all four of the
  reconciled Big/High artists: 夜观梧 (`artist-107`, 27 files, one folder),
  欧卡Q (`artist-109`, 34 files across root / `all` / `Humanoid Gu`),
  第晃 (`artist-113`, 39 files across root / `Chibi`), 颜值染料
  (`artist-115`, 40 files, one folder). Every listing returned no next page
  and no incomplete search. Recorded in
  `research/art/manifest/import-inventory-2026-11-15.tsv` and `…-b.tsv`.
- Re-downloaded all 140 originals and verified each byte-for-byte against
  Drive MD5 and size. Originals were staged only in `.cache/` (excluded from
  Git and from snapshots); no Drive file was modified.
- Generated 140 optimized full-size WebP derivatives and 140 thumbnails,
  appended 140 neutral, provisional catalogue records (filenames withheld from
  public data, no subjects, volumes, attributions or licences invented), and
  wrote per-source reconciliation records to
  `research/art/manifest/import-reconciliation-2026-11-15.jsonl` and `…-b.jsonl`.
  The reproducible inventory/checksum/derivative workflow lives in
  `scripts/import-drive-batch.py`.
- Resolved the checkpoint's blocked occ东方树叶 source: `Fang Yuan (p1).webp`,
  source ID `1bWe39RxNoVBO0zOeqpMTRiSGVD6jNkOf`, 142010 bytes, MD5
  `028608c8a3726a53f0574e3f1d77b39f`. A single fresh download matched both
  size and checksum. occ's other 91 sources are still not imported here.
- Catalogue now has **1,475** artwork source records (1,335 at session start). This is source
  inventory/import reconciliation only: creator attribution, individual
  creator-post investigation and publication rights remain unverified.

## Publication state

Nothing has been published. No PR was opened and no deployment was triggered.
Changes are committed and pushed on `arena/8981fbff-reverend-insanity`; the
first 100-image milestone is commit `29db995`. The branch stays unpublished
until the owner explicitly approves a release, as the Drive plan requires.

## Next starting point

1. Rebuild the remaining 92 occ东方树叶 sources, then the rest of the
   20-artist queue, using the same inventory → checksum → derivative →
   reconciliation → test cycle.
2. Reconcile already-started High artists and continue creator-post research
   separately; do not count gallery imports as individual investigations.
3. Before any release: run export, privacy checks, catalogue and UI tests,
   then update the Drive checkpoint and project memory at the milestone.
