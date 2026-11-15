# Artist delivery 01 — work in progress (durable branch copy)

Private editorial material. Copied from Drive's
`artist-batch-01-checkpoint-2026-11-09-four-reconciled.md` on 2026-11-15 so the
handoff survives workspace resets. **The Drive checkpoint describes a session
whose uncommitted work was lost; see "Branch reconciliation" below for the
actual state of this branch.** Do not treat this as proof of attribution,
licensing, subject confirmation or individual creator-post investigation.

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
  (`artist-113`) 39/39, 颜值染料 (`artist-115`) 40/40, and occ东方树叶
  (`artist-100`) 92/92 — **232 sources, 232 catalogue records and 464
  derivatives**. See `manifest/import-inventory-2026-11-15.tsv`, `…-b.tsv`,
  `…-c.tsv`, and the three matching `import-reconciliation-2026-11-15*.jsonl`
  files. The previously blocked occ source is included and checksum-verified.
- All five of the checkpoint's advanced/reconciled Big/High artists are now
  restored in Git. The branch has **1,567** source records and **3,134** WebP
  derivatives. This is one more source record than the lost session's 1,566:
  the blocked occ image is now imported, while that snapshot's 25 alias
  records and 1,541 distinct derivatives have **not** been reproduced.
  Alias/duplicate reconciliation remains open.
- Neutral numbered titles, provisional `others` category, no subjects,
  volume or chapter placement, filenames withheld from public data. Rights and
  individual creator-post research remain unverified.
- Export, privacy, catalogue, UI, syntax and whitespace checks passed after the
  final import. Changes are committed and pushed in three milestones; no PR,
  deployment or publication has been triggered.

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

## Next actions

1. Continue the remaining 15 artists in the 20-artist queue, prioritizing
   High. For each, paginate and recursively inventory, checksum imports,
   record exceptions, check duplicates and variants, and test; do not count a
   partial import as completed. The blocked occ source and full occ inventory
   are now resolved on this branch.
2. Reproduce alias/duplicate reconciliation separately; this branch has no
   alias records yet. Review near-duplicates, subject classifications and
   rights without inventing matches.
3. Update this checkpoint and Drive project memory at each milestone.
   Creator-post investigations are tracked separately; no licence is inferred
   from access to a folder. Verify publication intent before any PR/deploy.

## Batch queue

| Artist ID | Collection folder credit | Group | Status on this branch |
| --- | --- | --- | --- |
| `artist-098` | 饕餮童子 | Big/High | Not imported; paginated inventory needed |
| `artist-100` | occ东方树叶 | Big/High | Source import reconciled 92/92, including previously blocked source; attribution and rights unverified |
| `artist-105` | 十转净网蛊的漏网之鱼 | Big/High | Not imported; paginated inventory needed |
| `artist-106` | 卯月的理想世界 | Big/High | Not imported |
| `artist-107` | 夜观梧 | Big/High | Source import reconciled 27/27; attribution and rights unverified |
| `artist-109` | 欧卡Q | Big/High | Source import reconciled 34/34; attribution and rights unverified |
| `artist-110` | 灌木鸩 | Big/High | Inventoried in a previous session; not imported here |
| `artist-111` | 琼楼魔尊 | Big/High | Not imported |
| `artist-113` | 第晃 | Big/High | Source import reconciled 39/39; attribution and rights unverified |
| `artist-114` | 长生草【云道大宗师】 | Big/High | Not imported |
| `artist-115` | 颜值染料 | Big/High | Source import reconciled 40/40; attribution and rights unverified |
| `artist-117` | xiangqinxiangaiyijioren | Big/Mid | Not imported |
| `artist-118` | yiul | Big/Mid | Not imported |
| `artist-119` | zing | Big/Mid | Not imported |
| `artist-120` | 三点意思 | Big/Mid | Not imported |
| `artist-121` | 产品在天上飞 --- 点男攻 | Big/Mid | Not imported |
| `artist-122` | 大力村 | Big/Mid | Not imported |
| `artist-123` | 少爷佳 | Big/Mid | Not imported |
| `artist-124` | 居林白桦间 | Big/Mid | Not imported |
| `artist-125` | 易闻年 | Big/Mid | Not imported |
