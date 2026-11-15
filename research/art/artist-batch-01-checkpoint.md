# Artist delivery 01 — work in progress (durable branch copy, version 4)

Private editorial material. Copied from Drive's
`artist-batch-01-checkpoint-2026-11-09-four-reconciled.md` on 2026-11-15 so the
handoff survives workspace resets. **The Drive checkpoint describes a session
whose uncommitted work was lost; see "Branch reconciliation" below for the
actual state of this branch.** Do not treat this as proof of attribution,
licensing, subject confirmation or individual creator-post investigation.
Drive mirror: `artist-batch-01-checkpoint-2026-11-15-branch-restored.md`
(`14baP1MXWJnG7yOQIdz7YfZsteHhatj3R`), updated to version 4.

Snapshot: 2026-11-09. The user requested deliveries of 20 artists, prioritizing
High, with reconciliation alongside import. This delivery is **not finished**.
The proposed queue starts with 11 previously unrepresented Big/High credits,
followed by nine Big/Mid credits; existing started High artists also need
reconciliation. High is a folder label, not a judgment of quality or rights.
Folder credit is provisional.

## Branch reconciliation — 2026-11-15 (`arena/8981fbff-reverend-insanity`)

- Checkout started clean at `9eda0de` (PR #44): 228 artists, 1,335 source
  records, 2,670 WebP assets. None of the checkpoint's uncommitted work was in
  Git or on any remote branch.
- This session re-inventoried and re-imported, with Drive MD5/size checks:
  夜观梧 (`artist-107`) 27/27, 欧卡Q (`artist-109`) 34/34, 第晃
  (`artist-113`) 39/39, 颜值染料 (`artist-115`) 40/40, occ东方树叶
  (`artist-100`) 92/92, plus `artist-125` 32/32, `artist-118` 42/42 and
  `artist-117` 37/37 — **343 sources, 343 catalogue records and 686
  derivatives**. See `manifest/import-inventory-2026-11-15.tsv`, `…-b.tsv`,
  `…-c.tsv`, `…-d.tsv` and the four matching
  `import-reconciliation-2026-11-15*.jsonl` files. The previously blocked occ
  source and one d-inventory checksum transcription typo are resolved and
  checksum-verified.
- Eight of the 20 batch artists are now source-import reconciled on this
  branch. The branch has **1,678** source records and **3,356** WebP
  derivatives. The lost session's 1,566 records / 1,541 distinct derivatives /
  25 aliases are now exceeded by the recovered occ source and the 111 later
  Mid-queue imports.
- All 15 remaining queue artists were recursively inventoried in
  `manifest/queue-folder-resolution-2026-11-15.json`: 974 eligible image files,
  815 root entries, 793 root image files, 19 child folders, 181 child image
  files, three root non-image files and nine resolved folder links. One
  `WARNING !!!` child in `artist-123` holds five `corruption*.jpg` files that
  require individual content/rights review before import or public exposure.
  863 eligible sources remain unimported.
- Duplicate/alias reconciliation is reproduced as private annotations:
  25 exact-derivative aliases across 24 duplicate groups, 1,653 distinct
  full-size derivative byte streams, nine resolved folder links (61 non-null
  total) and 246 dHash near-variant candidates. No source record was merged,
  no attribution, subject or rights claim was inferred. See
  `manifest/duplicate-audit-summary-2026-11-15.json` and the three companion
  JSONL files.
- `scripts/build-gallery-data.cjs` strips `folderResolution`,
  `exactDerivativeAliasOf` and `aliasEvidence` from public data at every
  nesting level and fails closed on leakage. `scripts/check-pages.py` and
  `tests/catalogue.cjs` assert the private fields are absent from the exported
  catalogue while the research catalogue retains them.
- Neutral numbered titles, provisional `others` category, no subjects,
  volume or chapter placement, filenames withheld from public data. Rights and
  individual creator-post research remain unverified.
- Export, privacy, catalogue, UI, syntax and whitespace checks passed after the
  final import. Changes are committed and pushed in four milestones; no PR,
  deployment or publication has been triggered. Final milestone: this commit.

## Drive checkpoint — current progress as recorded in the lost session

- **夜观梧 (`artist-107`): source inventory/import reconciled, 27/27 images.**
  Folder `1XMYEEVgk5cDYBEVSpTJpPX6ToJ2oCF-k` had 27 JPEGs, no subfolders, no
  next page. Thumbnail review showed potential variant/crop pairs, retained
  separately pending closer review.
- **occ东方树叶 (`artist-100`): partial, 91/92 observed images imported.**
  Root: 50 images and five subfolders; children: 17, 8, 6, 6 and 5 images.
  One source remained missing: root file `Fang Yuan (p1).webp`, ID
  `1bWe39RxNoVBO0zOeqpMTRiSGVD6jNkOf`, size 142010, MD5
  `028608c8a3726a53f0574e3f1d77b39f`; earlier concurrent downloads had
  timeout/transfer failures. First-sequence page 4 is nearly blank except
  subtitles and was retained. **On this branch the missing source is resolved
  and all 92 are imported; see the branch reconciliation above.**
- **欧卡Q (`artist-109`): source inventory/import reconciled, 34/34 images.**
  Four root images, one in `all`, 29 in `Humanoid Gu`. The composite and
  individual depictions remain separate. Gu names are provisional collection
  filename labels, not verified creator titles.
- **颜值染料 (`artist-115`): source inventory/import reconciled, 40/40 images.**
  Complete root listing, no folders. Similar Crazed Demon Cave images remain
  separate pending closer visual/variant review; sequence participant labels
  were not automatically applied to every page.
- **第晃 (`artist-113`): source inventory/import reconciled, 39/39 images.**
  35 root and four `Chibi` images. Similar portraits retained as potential
  variants; the source-labelled uncertain Hei Lou Lan image has no subject
  assigned.
- Four of 20 batch artists had source inventory/import reconciled; 16 were
  incomplete, including occ. Already-started High artists were not declared
  complete. 灌木鸩 (`artist-110`) reconnaissance found 30 root images, 24
  `Chibi` images, one `other` image and one root text file; none imported. The
  text file links to a RedNote profile, a collection-supplied candidate
  account, not an independently verified artist identity or image match.
- Lost-session snapshot: 1,566 source records, 1,541 distinct derivatives,
  25 retained exact-derivative aliases, 58 creator-post matches and 1,483
  unmatched. These are not completed individual investigations. Comparison of
  optimized derivative bytes cannot establish original-byte identity and does
  not detect all near duplicates.
- Export and validation passed on that snapshot. Work was uncommitted,
  unpushed and unpublished. Source Drive originals were not modified;
  checksum-verified staging copies lived in `.cache/`.

## Reconciliation and privacy notes

- Exact MD5 groups are over optimized local WebP derivatives, not Drive
  original bytes. The 25 aliases are annotations on retained records; no
  record or derivative was merged, deleted or treated as proof of identical
  source files.
- The 246 near-variant pairs are dHash candidates at Hamming <= 8 for
  individual visual review. They do not confirm subjects, variants, creators
  or rights.
- Folder link resolution fills nine previously null `folderId` values from an
  exact folder-name match in the Big/Mid tier listing. It is a filesystem
  link, not creator attribution or publication permission.
- Private reconciliation fields stay in `research/art/catalogue.json` and the
  research manifests only. They are stripped from `js/gallery-data.js` and the
  exported `dist/` tree.

## Next actions

1. Continue the remaining **12** artists in the 20-artist queue, prioritizing
   the six High artists (`artist-098`, `105`, `106`, `110`, `111`, `114`) and
   then the six Mid artists (`artist-119`–`124`). For each, paginate and
   recursively inventory, checksum imports, record exceptions, check
   duplicates and variants, and test; do not count a partial import as
   completed. `queue-folder-resolution-2026-11-15.json` accounts for 863
   eligible sources still unimported; exclude the five `WARNING !!!`
   `corruption*.jpg` files in `artist-123` until individual content/rights
   review. The blocked occ source and full occ inventory are resolved on this
   branch.
2. Review the 246 near-variant candidates and 25 exact-derivative aliases by
   eye; do not merge, infer subjects or infer original-byte identity from hash
   comparisons. Review subject classifications and rights separately without
   inventing matches.
3. Update this checkpoint and Drive project memory at each milestone.
   Creator-post investigations are tracked separately; no licence is inferred
   from access to a folder. Verify publication intent before any PR/deploy.
   Rotate the plaintext GitHub PATs exposed in the older master-memory
   document; never echo, use or commit them.

## Batch queue

| Artist ID | Collection folder credit | Group | Status on this branch |
| --- | --- | --- | --- |
| `artist-098` | 饕餮童子 | Big/High | Inventoried 119 eligible images; not imported |
| `artist-100` | occ东方树叶 | Big/High | Source import reconciled 92/92, including previously blocked source; attribution and rights unverified |
| `artist-105` | 十转净网蛊的漏网之鱼 | Big/High | Inventoried 125 eligible images; not imported |
| `artist-106` | 卯月的理想世界 | Big/High | Inventoried 108 eligible images; one exact-source duplicate candidate retained separately |
| `artist-107` | 夜观梧 | Big/High | Source import reconciled 27/27; attribution and rights unverified |
| `artist-109` | 欧卡Q | Big/High | Source import reconciled 34/34; attribution and rights unverified |
| `artist-110` | 灌木鸩 | Big/High | Inventoried 55 eligible images; not imported |
| `artist-111` | 琼楼魔尊 | Big/High | Inventoried 74 eligible images; not imported |
| `artist-113` | 第晃 | Big/High | Source import reconciled 39/39; attribution and rights unverified |
| `artist-114` | 长生草【云道大宗师】 | Big/High | Inventoried 68 eligible images; not imported |
| `artist-115` | 颜值染料 | Big/High | Source import reconciled 40/40; attribution and rights unverified |
| `artist-117` | xiangqinxiangaiyijioren | Big/Mid | Source import reconciled 37/37; attribution and rights unverified |
| `artist-118` | yiul | Big/Mid | Source import reconciled 42/42; attribution and rights unverified |
| `artist-119` | zing | Big/Mid | Inventoried 41 eligible images; not imported |
| `artist-120` | 三点意思 | Big/Mid | Inventoried 38 eligible images; not imported |
| `artist-121` | 产品在天上飞 --- 点男攻 | Big/Mid | Inventoried 58 eligible images; not imported |
| `artist-122` | 大力村 | Big/Mid | Inventoried 34 eligible images; not imported |
| `artist-123` | 少爷佳 | Big/Mid | Inventoried 103 eligible images; five `WARNING !!!` files excluded pending content/rights review |
| `artist-124` | 居林白桦间 | Big/Mid | Inventoried 40 eligible images; not imported |
| `artist-125` | 易闻年 | Big/Mid | Source import reconciled 32/32; attribution and rights unverified |
