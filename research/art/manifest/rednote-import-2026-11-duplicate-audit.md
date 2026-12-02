# Rednote (Xiaohongshu) import, 2026-11 — duplicate audit

Source: 9 Rednote posts (18 candidate images) by Edoma, 少爷佳, 炼骨道无上大宗师,
大爱盟人事处 (relay/event account), and 虫儿春. Images were downloaded via
XHS-Downloader into Google Drive folder `1m66kYPt9UoQqwXPjNCWnMzFHs09tD9i8`,
then pulled into this repo's `google_drive/` staging directory.

## Method
64-bit dHash (9x8 grayscale `convert` sample, ImageMagick) computed for the
full-size WebP derivative of all 18 candidate images and compared by Hamming
distance against the full-size derivative of every other record already in
`research/art/catalogue.json` (4544 records at the time of the check). Every
candidate pair at distance <= 10 was confirmed or rejected by visual
side-by-side comparison; this is the same method used for other reconciliation
passes in `scripts/reconcile-art-duplicates.py`, applied ad hoc to this batch.

## Result: 7 of 18 images are exact reposts already in the catalogue

| New image | New post | Matches existing record | Existing artist | Decision |
|---|---|---|---|---|
| (Happy Birthday, Fairy 1/2) | 炼骨道无上大宗师, post `6af3c703000000002a01341d` | `art-c51d71c77581c9ee` "Fang Yuan, part 1" | artist-160 | dropped |
| (Happy Birthday, Fairy 2/2) | same post | `art-41a3fbb8f47e6683` "Fang Yuan, part 2" | artist-160 | dropped |
| (Birthday Relay, 41st Leg) | 大爱盟人事处, post `6aead7df0000000003009e34` | `art-196b82d98385c823` "Fang Yuan 6" | artist-243 | dropped |
| (Birthday Relay, 61st Leg 1/2) | 大爱盟人事处, post `6aead99b000000000301693d` | `art-ed34d5439f191555` "Sovereign Immortal Fetus Body, part 2" | artist-243 | dropped |
| (Birthday Relay, 61st Leg 2/2) | same post | `art-0a01e83c86294e68` "Sovereign Immortal Fetus Body, part 3" | artist-243 | dropped |
| (Demon) | 虫儿春, post `6a60fbfa000000000a039a1b` | `art-a71e2dbf09ecef68` "Fang Yuan, Previous Life" | artist-257 | dropped |
| (Looking Down at the World, 4/4) | 少爷佳, post `6ad253fd000000000201293b` | `art-66dffff5dd3c6b05` "Great Love 2" | artist-123 | dropped, kept images 1-3/4 |

This confirms the earlier suspicion that the 大爱盟人事处 "生贺接力" (birthday relay)
posts are a pure repost/compilation chain, not original art: **every image in
both of its posts (#7 and #8) is a repost of art already credited to other
artists** (artist-243). Its posts contributed zero original artwork, so no
`artist-262` record was kept.

The 炼骨道无上大宗师 post ("仙子生日快乐") also turned out to be a 100% repost of
existing artist-160 art, and the sole 虫儿春 image ("邪魔") a repost of existing
artist-257 art. Neither contributed any original artwork, so no artist record
was created for them.

## Net import
Only 11 of the 18 candidate images are new, unique artwork:
- **Edoma** (`artist-258`): 2 images, post `6b0b6f2b000000001601b768` ("I Only Love Myself More").
- **少爷佳** (`artist-259`): 9 images across 4 posts — "I'm Called Black Soil" (2),
  "Looking Down at the World" (3 of original 4 — 1 dropped as a repost), "Not
  Quite an Immortal's Grace, Nor a Crane's Bones" (2), "Twin Blossoms" (2).

No `artist-260`/`artist-261`/`artist-262` records exist in the catalogue:
they were created, found to carry no original artwork once checked, and
removed in the same pass rather than left as empty placeholders.

## Scope
This dHash pass only compares each new image against existing full-size
derivatives; it does not re-run the full collection-wide reconciliation in
`scripts/reconcile-art-duplicates.py` and does not relabel or merge any
pre-existing record. A clean dHash match (distance <= 2) was treated as
conclusive only after a visual check; one distance-9 candidate pair was
inspected and confirmed to be two different artworks (not merged).

## 2026-11-30 follow-up: 你是攻是受 (2 candidate images)

Two more images were added to the Drive folder for a 10th/11th post, by a new
account 你是攻是受 ("撩耳坠", note `6af59315000000002601292e`, and "醉生梦死",
note `6b08116e000000002b006ffd`). The same dHash check against the full
catalogue found:

| New image | Matches existing record | Existing artist | Decision |
|---|---|---|---|
| "Playing with the Earring" (撩耳坠) | `art-eb0f9732e39d268a` "Great Love 3" | artist-253 | dropped (exact repost, confirmed visually) |
| "Drunk on Life, Dreaming of Death" (醉生梦死) | no match | — | kept, new |

Net: 1 of 2 images was new. `artist-263` (你是攻是受) was created with only
the one genuine image ("Drunk on Life, Dreaming of Death").

## 2026-11-30 follow-up: batch 2 (31 candidate files, 20 posts)

A much larger batch landed in the Drive folder covering 20 more posts (per the
user's own catalog markdown in that folder: items #12-31). dHash against the
full catalogue (4538 files at the time) plus visual confirmation of every
match at distance <= 12 found:

**Confirmed reposts / redundant crops (21 files dropped, 0 new artist
records needed for them):**

| New image | Matches / reason | Existing record |
|---|---|---|
| 沐芸 "养胃男鬼概念" (2 images, credited 黑田柴犬) | exact repost | `art-f0a6636a544a79bd` (artist-200) |
| 烛熠真君 panel 1 | exact repost | `art-119d4f3dda76dab4` (artist-162, "part 1") |
| 烛熠真君 panels 2, 3, 4 | redundant crop-slices of the same wide artwork, fully contained in the merged panorama kept below; not published as separate partial-crop "artworks" | — |
| 烛熠真君 panel 5 | redundant low-res rotated mobile preview of the same artwork | — |
| 问天道源 image 2 | exact repost | `art-649c99889a0af966` (artist "十八子") |
| 鹿紫青九 images 1, 2 (WIP crops) | exact repost of this same artist's existing catalogued art | `art-ae691dc7324edb07`, `art-658db9ef7f0f9bc7` (artist-035) |
| 沐芸 "青茅山联手" | exact repost | `art-3d39eb13457338fb` (artist-200) |
| 大爱盟人事处 (6aeaddab, 12th leg) | exact repost | `art-fe537d314fc53391` |
| 大爱盟人事处 "江山如画" (13th leg) | exact repost | `art-d19d80d2dabac42c` |
| 沐芸 (18th leg, 16:00) | exact repost | `art-38f8869d8a095b99` (artist-200) |
| 沐芸 (17th leg, 17:00) | exact repost | `art-d27462415932824f` (artist-200) |
| 剑下皆无咎 (21st leg, 2 images) | exact repost | `art-83a84e81062c2430` |
| 大爱盟人事处 (6af6dc5d, 68th leg) | exact repost | `art-f17759919c785b0b` |
| 大爱盟人事处 (6af59631, 69th leg) | exact repost | `art-40a96d9eb0da90d7` |
| 大爱盟人事处 (6af281c6, 70th leg, 2 images) | exact repost | `art-c49e4dce3c804f7d`, `art-1c13d6afacbf4513` |

All of the above were visually side-by-side confirmed, not just hash-matched.
Two low-hash-distance candidates (distance 11-12) were also visually checked
and confirmed to be **false-positive** matches (genuinely different artworks
that happened to collide on the coarse dHash): 鹿紫青九 panel 3 (the full
11885x5613 panorama) vs an unrelated "Middle finger Fang Yuan" piece, and
提前卖煎饼果子少走三十年弯路's image vs an unrelated manga-screenshot piece —
both were kept as new, unique artwork.

**Net new: 10 of 31 files**, across 9 artists (6 new, 3 already catalogued
from earlier in this import):
- **左薏犬** (new `artist-264`): 2 images — "White Cloud & Black Earth" and
  "Fang Yuan, B-day Relay 67th leg".
- **路上种树** (new `artist-265`): 1 image — "Fang Yuan in the Bamboo Forest".
- **猖狂的人机66** (new `artist-266`): 1 image — "Solitude" (signed "odyssey").
- **问天道源** (new `artist-267`): 1 image — "Five Regions, Two Heavens, Only I Am Supreme".
- **特质渐变小猫** (new `artist-268`): 1 image — "Fang Yuan, ink portrait".
- **提前卖煎饼果子少走三十年弯路** (new `artist-269`): 1 image — "Sovereign Immortal Fetus Body Fang Yuan".
- **烛熠真君** (existing `artist-162`): 1 new image — the full 5221x2480
  merged/stitched panorama of "Blood Skull Gu" (the carousel's panels 2/3/4
  trimmed and seamlessly joined). Visually distinct (wider framing) from the
  two already-catalogued crop records of the same artwork, so kept as a third,
  more complete record rather than discarded as a duplicate.
- **沐芸（圆梦Ramin版）** (existing `artist-200`): 1 new image — "Am I Buddha or Demon".
- **鹿紫青九** (existing `artist-035`): 1 new image — the full 11885x5613
  "Shang Clan City" panorama (the post's final version; the post's two WIP
  crops were exact reposts of this artist's existing catalogued art).

## Unresolved from an earlier session: "Demon" / artist-261

An earlier working note in this session's memory flagged a possibly-erroneous
removal of a catalogue record `art-12d049f107e78baa` ("Demon", `artist-261`)
during an unrelated collection-wide duplicate pass, describing it as visually
different from the record it was flagged against. That id was searched for
across the full git history of `research/art/catalogue.json` in this repo and
never appears in any commit — meaning it was never part of a persisted/pushed
state, and the original file bytes are not recoverable from this repository.
This cannot be restored without the original source file; flagged here for
visibility rather than left silently dropped.

## Follow-up: requested posts #35–37

The user-provided Drive archive supplied the four originals for the three
requested Rednote posts. All four were compared with the existing site using
`scripts/artwork-signatures.py check` against the 4,547-record catalogue state
before import. The checker found no duplicate candidates (nearest fingerprint
distances: 91, 93, 87 and 89); these are similarity-screening results, not a
claim of authorship, licence or exhaustive manual duplicate proof.

| Archive item | Post | Gallery record(s) | Review / attribution note |
|---|---|---|---|
| #35 荔枝西瓜蛋 — `仙尊大人生日快乐🎂` | `6af483a9000000002501c065` | `art-7ed5df3645663b63` | Crowned monochrome Fang Yuan with candle; source account retained. |
| #36 别再sj我了 — `生意春常在，贞心晚更坚` | `6aef627c000000000302391b` | `art-1cdb5539ec3ae807` | Fang Yuan with blossoms; visible signature `玖醨` kept as a separate, unverified on-image credit. |
| #37 白凝冰 — `哪个滤镜好一点` | `6b095a58000000002b0375c3` | `art-fdc4c274f4d44df1`, `art-e66334d9e111e89a` | Cool-silver and warm-filter versions retained as related works; post is tagged `#稿件`, so the uploader is not asserted as the artist. |

Structured source-file checksums, dimensions and nearest-match metrics are in
`rednote-user-submission-import.jsonl`. The four web derivatives and catalogue
records are published; original JPEG staging files remain outside the website.
