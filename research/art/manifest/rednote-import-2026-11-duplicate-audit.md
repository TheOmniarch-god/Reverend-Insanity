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
