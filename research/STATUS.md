# Project status — confirmed 2026-11-15 (version 5)

> **Version 5 changes (this session).** The mature-content gate is built and
> tested, and `artist-123` (少爷佳) is inventoried from Drive. Its `WARNING !!!`
> folder was reviewed file by file: three files are gated as mature, two are
> **excluded from publication at any label**. See
> `research/art/mature-content-policy.md` and
> `research/art/manifest/excluded-artwork.json`. Nothing is imported into the
> published catalogue yet; the site still serves the 1,678 records of the
> `c2487f52` deployment.

Private editorial handoff. This file is deliberately outside the published
website; `scripts/export-pages.cjs` exports only an allowlisted `dist/` tree.
Drive mirrors: `encyclopedia-status-2026-11-15-branch-confirmed.md`
(`1CjKGivJvWmFYXaQRMeZiYIMWelgmzUug`) and
`artist-batch-01-checkpoint-2026-11-15-branch-restored.md`
(`14baP1MXWJnG7yOQIdz7YfZsteHhatj3R`), both updated to version 4.

## Place

| Item | Confirmed value |
| --- | --- |
| Repository | `TheOmniarch-god/Reverend-Insanity` (private source of truth) |
| Branch | `arena/8981fbff-reverend-insanity` (active) |
| Base / HEAD at session start | `9eda0de29da4125419c55e3d1eebd44660b2031c`, merge of PR #44 "Match additional creator artworks" |
| Working tree at session start | clean; no uncommitted or unpushed work |
| Open pull requests | none; PRs #1–#44 are merged |
| Latest deployment | the `main` publishing workflow deploys `dist/` to `TheOmniarch-god/TheOmniarch-god.github.io`; feature branches do not publish |
| Google Drive | connected; the recovery documents and all queue folders are readable |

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

That checkpoint work was **not in this checkout and not on any remote branch**
at session start. The repository had 228 artist records, **1,335** artwork
source records and 2,670 optimized WebP assets, i.e. exactly the merged PR #44
state. The extra 231 source records, five artists' derivatives and the private
import manifests described in Drive were lost with the previous session's
temporary workspace. The 80 MB `workspace-…zip` in Drive is an unrelated
vlog-editing archive, not a backup of that work. Drive originals and the
handoff documents remained the recovery sources, so continuing meant rebuilding
the imports from source rather than resuming an existing working tree.

## Work continued in this session

- Fresh, paginated, recursive Drive metadata inventories for all five of the
  checkpoint's advanced Big/High artists: 夜观梧 (`artist-107`, 27 files),
  欧卡Q (`artist-109`, 34 files across root / `all` / `Humanoid Gu`),
  第晃 (`artist-113`, 39 files across root / `Chibi`), 颜值染料
  (`artist-115`, 40 files), and occ东方树叶 (`artist-100`, 92 files across
  root / `Triple Qi Retraction` / three `First Fate War` parts / `idk`).
  Every listing returned no next page and no incomplete search. Recorded in
  `research/art/manifest/import-inventory-2026-11-15.tsv`, `…-b.tsv` and
  `…-c.tsv`.
- Re-downloaded all **232** originals and verified each byte-for-byte against
  Drive MD5 and size, including the previously blocked occ source
  `Fang Yuan (p1).webp` (ID `1bWe39RxNoVBO0zOeqpMTRiSGVD6jNkOf`, 142010 bytes,
  MD5 `028608c8a3726a53f0574e3f1d77b39f`). Originals were staged only in
  `.cache/` (excluded from Git and from snapshots); no Drive file was modified.
- Generated 232 optimized full-size WebP derivatives and 232 thumbnails,
  appended 232 neutral, provisional catalogue records (filenames withheld from
  public data, no subjects, volumes, attributions or licences invented), and
  wrote per-source reconciliation records to
  `research/art/manifest/import-reconciliation-2026-11-15.jsonl`,
  `…-b.jsonl` and `…-c.jsonl`.
- Recursively inventoried all **15 remaining queue artists** and their 19
  child folders in `research/art/manifest/queue-folder-resolution-2026-11-15.json`:
  974 eligible image files, 815 root entries, 793 root image files, 181 child
  image files, three root non-image files, and nine null `folderId` links
  resolved. One `WARNING !!!` child in `artist-123` holds five
  `corruption*.jpg` files that require individual content/rights review before
  import or public exposure. No source original was modified.
- Downloaded, MD5/size-verified and staged **111** additional originals for
  `artist-125` (32/32), `artist-118` (42/42) and `artist-117` (37/37) from
  `research/art/manifest/import-inventory-2026-11-15-d.tsv`. One inventory MD5
  transcription typo was caught by staging and corrected before build. Build
  produced 111 neutral records and 222 derivatives, with
  `research/art/manifest/import-reconciliation-2026-11-15-d.jsonl` recording
  `status: imported` for every row. Total restored sources in this session is
  now **343** across eight of the 20 batch artists.
- Reproduced the lost session's alias/duplicate reconciliation as **private
  annotations** in `scripts/reconcile-art-duplicates.py`: nine folder links
  resolved (61 non-null folder links total), 25 exact-derivative aliases
  retained across 24 duplicate groups, **1,653** distinct full-size derivative
  byte streams, and 246 dHash near-variant candidate pairs at Hamming <= 8.
  Exact matches compare optimized local WebP bytes, not Drive original bytes;
  near variants are review candidates only. See
  `research/art/manifest/duplicate-audit-summary-2026-11-15.json`,
  `folder-link-reconciliation-2026-11-15.jsonl`,
  `exact-derivative-alias-reconciliation-2026-11-15.jsonl` and
  `near-variant-review-2026-11-15.jsonl`. No record was merged or deleted.
- Hardened `scripts/build-gallery-data.cjs` with an explicit denylist that
  strips `folderResolution`, `exactDerivativeAliasOf` and `aliasEvidence` from
  every nesting level before writing `js/gallery-data.js`, and fails closed if
  a denylisted key survives. `scripts/check-pages.py` and `tests/catalogue.cjs`
  now assert those private annotations are absent from public data while the
  research catalogue still contains them.
- Catalogue now has **1,678** artwork source records (1,335 at session start)
  and `assets/collection/` has **3,356** WebP derivatives (2,670 at session
  start). Public `js/gallery-data.js` is rebuilt from the annotated research
  catalogue with private fields and spoiler-bearing original filenames removed.
- This is source inventory/import reconciliation only: creator attribution,
  individual creator-post investigation, subject confirmation and publication
  rights remain unverified. Folder credits, filenames, duplicate checks and
  alias annotations are not attribution, rights clearance or publication
  permission.

## Validation

`node scripts/export-pages.cjs`, `python3 scripts/check-pages.py`,
`node tests/catalogue.cjs`, `NODE_PATH=/tmp/ri-gallery-test/node_modules node
tests/gallery.cjs`, JS/Python syntax checks and `git diff --check` all passed
after the final import and public-data hardening. Export produced **2,325**
article routes, **2,231** legacy Gallery redirects and **354,380** checked
HTML references. `dist/` is generated and ignored by Git; it is not part of the
commit. The catalogue test reports 228 artists, 61 reconciled folder links and
1,678 image records.

## Publication state

Nothing has been published. No PR was opened and no deployment was triggered.
Changes are committed and pushed on `arena/8981fbff-reverend-insanity` in four
milestones: `29db995` (first 100 sources), `ad240a1` (颜值染料, 40 sources),
`950d0d2` (occ东方树叶, 92 sources) and the fourth milestone (this commit:
three Mid-queue artists, duplicate reconciliation and private-data hardening). A durable
checkpoint copy is in `research/art/artist-batch-01-checkpoint.md`, and matching
status/checkpoint documents were mirrored to Drive at version 4. The branch
stays unpublished until the owner explicitly approves a release, as the Drive
plan requires.

## Next starting point

1. Continue the remaining **12** artists in the 20-artist queue, prioritizing
   High, using the same inventory → checksum → derivative → reconciliation →
   test cycle. `research/art/manifest/queue-folder-resolution-2026-11-15.json`
   accounts for **863** eligible sources still unimported; five of those are
   the `WARNING !!!` files in `artist-123` and must stay excluded until
   individual content/rights review. Do not call a partial import complete.
2. Review the 246 near-variant candidates and 25 exact-derivative aliases by
   eye; do not merge, infer subjects or infer original-byte identity from hash
   comparisons. Continue creator-post research separately; do not count gallery
   imports, folder credits or alias records as individual investigations.
3. Before any release: re-run export, privacy checks, catalogue and UI tests,
   verify publication intent and rights, then update the Drive checkpoint and
   project memory at the milestone. Rotate the plaintext GitHub PATs exposed in
   the older master-memory document; never echo, use or commit them.

## Session follow-up — page metadata and sitemap (2026-11-16)

The published site was serving **2,276 generated wiki pages with the home
page's `<title>`, description and Open Graph tags, and no `<link rel=canonical>`
at all**. Every artist, artwork, chapter, category and A–Z page was therefore
an identical document to a crawler, and a shared link unfurled as the site
name instead of the article. Found while surveying the queue; fixed before any
further import work.

`scripts/export-pages.cjs` now writes a per-route `<head>` for every exported
shell (title, description, `og:title`, `og:description`, `og:url`, canonical),
including the 58 prebuilt article pages, the A–Z letters and the redirect
stubs. The client router still overwrites these tags on in-app navigation.

The sitemap was a hand-maintained list of 55 URLs. It is now generated from
the routes the export actually wrote: **2,360 URLs**, including all 228 artist
pages and the NSFW page.

`scripts/check-pages.py` fails the build if any published page lacks a
canonical, claims an address another page also claims, or shows the bare site
title; it also fails if a canonical address is missing from the sitemap. It
reports, without failing, the **200 reused source titles** (the collection
reuses names such as "Reverend Insanity artwork 38" for different pieces);
giving those invented titles would break the no-fabrication rule, so they keep
their own addresses instead.

Validation after the fix: export 2,333 routes, `check-pages.py` PASS (354,028
references, 2,359 unique canonicals, 1,699 unique titles), `tests/gallery.cjs`
PASS, `tests/catalogue.cjs` PASS, private-field and excluded-artwork scans
clean, 3 records behind the mature gate.

Still open and unchanged: **863** eligible queue sources unimported (11 artist
pages are live but empty), 246 near-variant pairs and 25 exact aliases
unreviewed, and Drive originals cannot be downloaded in this sandbox (no
egress), so the next bulk import needs a session with Drive download access.

## Session follow-up — titles, duplicates, privacy, queue (2026-11-16)

### Shared source titles (was: 200 titles, 855 files)
The collection gives the same source title to several different artworks —
"Reverend Insanity artwork 38" names five different pictures by five different
artists, and nine artists each number their own files from "Artwork 1".
Card captions and route titles now append the credited artist when a title is
shared (`Artwork 1 — yiul`), and the detail page states how many artworks share
the title and that none is invented. No artwork was renamed: the artist is a
fact from the source folder, a new title would be a fabrication.
Result: **1,685 of 1,685 artwork pages have a distinct title.**

### Duplicate review (was: 246 pairs "candidates", never looked at)
`scripts/review-duplicates.py` settles each proposed pair on the published
derivatives: mean channel difference and correlation at 1600x900, with the
thresholds written into the output so a later reviewer can disagree with the
line. Findings in `research/art/manifest/duplicate-review-2026-11-16.jsonl`:

- **9** pairs are the same image (mean channel difference <= 5 of 765 and
  <= 0.25% of pixels beyond encoder noise). Confirmed by eye on contact sheets.
- **28** are the same picture in a different rendering; **11** are the same
  artwork with a visible crop or text overlay. Both are kept as separate files.
- **198** are different pictures that the perceptual hash merely proposed. The
  candidates are rejected rather than left open.
- **25 of 25** exact-derivative aliases confirmed by MD5 byte identity.
- **8** image identity groups cover 17 records. An artwork page whose image the
  collection holds more than once now says so once. Nothing is merged.

### Source filenames are now private for every file
`originalFilename` and `hideOriginalFilename` are on the build denylist, not
just for the spoiler-flagged files. 31 records were publishing a Drive
filename; 0 do now. All 1,685 names stay in `research/art/catalogue.json`.

### Queue: 3 collections inventoried from Drive (288 of 974 files)
The sandbox has no network route to Drive, so originals cannot be downloaded
here; the Drive *connector* can still read metadata, which is enough to build
the inventory the import needs. Captured complete listings — no next page, no
incomplete search — and reconciled them against the manifest:

| Artist | Files | Size | Folders |
| --- | --- | --- | --- |
| artist-105 十转净网蛊的漏网之鱼 | 125 | 40.9 MB | root + `Chibi` + `other` |
| artist-106 卯月的理想世界 | 108 | 133.5 MB | root |
| artist-110 灌木鸩 | 55 | 21.9 MB | root + `Chibi` + `other` |

`scripts/verify-import-inventory.py` re-checks every captured inventory against
the manifest counts and fails on a malformed row, a duplicate Drive id, an
artist outside the queue, or a file already in the catalogue. It already caught
one real defect: artist-106's root holds **two Drive files with identical MD5**
(`Fang Yuan Blood Skull Gu (p4).jpg`), which must be aliased rather than
imported twice.

**Still to do:** 686 files across 12 artists, then download, re-checksum, review
and build derivatives — which needs a session with Drive download access.

### Validation
Export 2,333 routes, `check-pages.py` PASS (358,750 references), both Node test
suites PASS, private-field and excluded-artwork scans clean, 3 records behind
the mature gate.

## Session follow-up — queue inventory complete (2026-11-16)

### All 974 files across 15 collections now have a per-file inventory
The previous entry left 686 files across 12 artists uncaptured. Every one of
those folders — roots and child folders — has now been listed through the Drive
connector and written to `research/art/manifest/import-inventory-2026-11-16-artist-<n>.tsv`.
Each file carries its Drive id, MD5, byte size, folder and filename, so the
import is mechanical once bytes are reachable.

| Artist | Files | Size | Folders |
| --- | --- | --- | --- |
| artist-098 饕餮童子 | 119 | 85.3 MB | root + `Fang Yuan A rank advancement` + `Gu` |
| artist-105 十转净网蛊的漏网之鱼 | 125 | 40.9 MB | root + `Chibi` + `other` |
| artist-106 卯月的理想世界 | 108 | 133.5 MB | root |
| artist-110 灌木鸩 | 55 | 21.9 MB | root + `Chibi` + `other` |
| artist-111 琼楼魔尊 | 74 | 29.7 MB | root + `Comic` + `Quote` |
| artist-114 长生草 | 68 | 55.7 MB | root + `Chibi` + `other` |
| artist-117 xiangqinxiangaiyijioren | 37 | 46.2 MB | root (already imported) |
| artist-118 yiul | 42 | 14.3 MB | root (already imported) |
| artist-119 zing | 41 | 6.2 MB | root + `chibi` |
| artist-120 三点意思 | 38 | 2.6 MB | root + `chibi` |
| artist-121 产品在天上飞 | 58 | 12.3 MB | root + `Chibi` |
| artist-122 大力村 | 34 | 11.4 MB | root + `Call of the Ancient` + `Old Bai…` |
| artist-123 少爷佳 | 103 | 44.6 MB | root + `chibi` + `random shit` + `WARNING !!!` |
| artist-124 居林白桦间 | 40 | 11.1 MB | root + `chibi` |
| artist-125 易闻年 | 32 | 4.2 MB | root (already imported) |

State: **118 already live, 2 excluded by policy, 854 waiting to be staged.**

Two rows are not artwork and were excluded rather than counted: artist-105's
`1. info.txt` and artist-117's `desktop.ini` (102 bytes of Windows folder
metadata). Both are recorded in the inventory headers so the root counts
reconcile with the manifest's entry counts.

### What the cross-check found
`scripts/verify-import-inventory.py` now reconciles every folder separately
against the manifest (not just the artist total), reads a per-file `# folders:`
declaration so a key can never be inferred wrongly from a folder's first letter
(`chibi`/`Chibi`, `Comic`/`other`), checks identity across the whole queue, and
verifies every claim in `staging-defects-2026-11-16.json` against the rows it
points at. Negative-tested: a dropped row, a duplicated Drive id and a removed
exclusion all fail the check.

- **No cross-artist duplicates.** Across all 974 files the only repeated MD5 is
  still artist-106's `Fang Yuan Blood Skull Gu (p4).jpg` under two Drive ids —
  one artwork, two source files, to be aliased not imported twice.
- **20 filenames are reused inside one artist**, across root and child folders,
  with different MD5s and different sizes. Staging must key on Drive id and keep
  the folder in the path. Two more rows are the same name in the same folder
  (the artist-106 pair above).
- **8 filenames need whitespace normalisation** (double spaces, or a space
  before the extension). Normalising introduces no new collision.
- **19 pairs are prime re-render candidates** for the duplicate review,
  including artist-121's `Great Love and Bai Ning Bing (p1)/(p2)` at
  359,638/359,603 bytes and `Hei Tu (Fang Yuan) and Bai Ning Bing (p1)/(p2)` at
  208,321/208,318 bytes.
- **artist-114 carries explicit Drive titles** on a run of variant-human pieces,
  and **artist-123's `WARNING !!!` folder is the source of the excluded pair**
  (`corruption`, `corruption 2`, `corruption 3` are the 3 already-published
  mature records; `corruption 4 (p1)` and `(p2)` stay excluded at any label).
  Both need impression review before any of their files are published.
- **artist-120 has four chibi files under 10 KB** (5,086–9,768 bytes) that may
  be thumbnails or broken uploads; check dimensions before publishing.

### Validation
Export 2,333 routes, `check-pages.py` PASS (358,750 references, 2,360 sitemap
URLs), `tests/catalogue.cjs` PASS, `tests/gallery.cjs` PASS, `corruption 4`
appears nowhere in `dist/` or `js/`, and no new private field reaches the public
data file.

**Still blocked:** downloading the 854 originals, re-checksumming, reviewing and
building derivatives needs a session with a network route to Drive. The
inventory removes the guesswork from that step; it cannot perform it.

### Follow-up: the exclusion and the mature gate are now cross-checked
Two checks were added after the live verification above, because a passing
build was not proving what it appeared to prove:

- `verify-import-inventory.py` now reads the authoritative exclusion record
  (`excluded-artwork.json`) and requires the inventory to agree with it on Drive
  id, MD5, size and filename. Corrupting one checksum in the artist-123
  inventory — while leaving the file count correct — now fails, where before it
  would have slipped through because the excluded set was hardcoded in the
  checker itself.
- `tests/gallery.cjs` now names the three published mature records and asserts
  each still carries the flag, has a blurred-derivative pair and appears on the
  NSFW route. It counts only real records: the earlier fixture-based assertions
  could not catch a lost flag, and the synthetic NSFW fixture in the same list
  masked one when tested. Removing the flag from a published record now fails
  the suite.
