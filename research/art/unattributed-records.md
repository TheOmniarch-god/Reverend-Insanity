# Unattributed records: what the 2,489 actually are

Written after measuring, because an earlier estimate of "862 unattributed" was
wrong and should not be repeated.

## The two axes, which are constantly confused

| question | count | state |
|---|---|---|
| Does this record name anyone in the picture? | **527** unnamed of 2,538 | Reviewed and left blank on purpose, not a backlog |
| Is this record tied to a creator's own post? | **2,489** unattributed of 2,538 | 49 attributed; blocked, see below |
| Does this record have a machine placeholder title? | **85** | Fixable now, see below |

**Attributed** is the union of two evidence sets: 40 records in
`manifest/creator-post-matches-*.json` and 9 that appear only in
`manifest/creator-project-titles-2026-11.json`. The 49 in
`500-match-investigation.md` is that union, so that note is correct — the 40 and
the 49 are different sets, not a discrepancy.

## Why 2,489 is not a queue anyone can work through

Attribution means matching a local file to the creator's own upload. Every
manifest says the same thing: the pages are readable but the images are not.

- Bilibili and TikTok retrieval returns page text, not video frames. mc人祖 (415
  records), 瑞光Pro (155), 春天 (79) and the rest publish as video.
- ArtStation projects are the exception and they now return `Not found`; the
  album URL in `500-match-investigation.md` is dead, and the image CDN refuses
  direct requests (`AccessDenied`). Ullasseu's 30 known project titles are
  already recorded — that lead is exhausted, not unfetched.
- The remaining path is a logged-in browser session inside the creator's
  platform, which no script in this repository has.

So the honest position: **2,489 records cannot be attributed from here.** What
*can* be resolved is the visual side.

## What is actually fixable

1. **85 placeholder titles.** `Reverend Insanity artwork 71` and
   `Fang Yuan — artwork 37` are the gallery's own numbering standing in for a
   name. The artwork page already prints the source state beside it, but the
   title itself says nothing. 75 of the 85 already carry reviewed subjects, so
   the picture has been looked at and only the label was never written.
2. **The 527 unnamed subjects**, concentrated: pakawad 108/124, OSOT 98/172,
   diouer 76/92 — together 282 of the 527. These need a person to look, and the
   surfaces now exist (`scripts/review-sheets.py`).

## Naming rules that constrain how either is fixed

- **A title is the artwork's own name, never a description of it.** Where a
  source filename is a description ("Fang Yuan kills Paradise Earth Immortal
  Venerable"), that filename is evidence for the *subject*, not a licence to
  publish the sentence as the artwork's name.
- **A creator's project title is not the artwork's name.** `name-from-sight.py`
  deliberately leaves `Reverend Insanity artwork 16` in place when a
  `creatorTitle` is recorded, because the gallery shows the two separately.
- **A reviewed decision outranks a filename rule**, and both
  `identify-artworks.py` and `name-from-sight.py` refuse to overwrite one.
- **pakawad's unnamed frames are fan-comic panels with English dialogue.** The
  lettering often names the speaker ("Lord Fang Yuan please be magnanimous"),
  which makes those frames reviewable from the sheet alone — but the panel title
  must come from the artwork, not from a speech bubble.

## Current tooling

```bash
python3 scripts/review-sheets.py                      # what is left, by artist
python3 scripts/review-sheets.py --artist artist-102  # numbered contact sheets
python3 scripts/review-sheets.py --all                # every collection in turn
```

Writes `manifest/review-sheets/`: numbered sheets, `review-queue.tsv`
(number → record → source filename) and `decisions.template.jsonl` in the
`visual-naming.jsonl` shape. Fill it, then
`python3 scripts/name-from-sight.py --apply`.
