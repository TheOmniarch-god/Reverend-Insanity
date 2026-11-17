# Unattributed records: what the 2,489 actually are

Written after measuring, because an earlier estimate of "862 unattributed" was
wrong and should not be repeated.

## The two axes, which are constantly confused

| question | count | state |
|---|---|---|
| Does this record name anyone in the picture? | **298** unnamed of 2,538 | Reviewed and left blank on purpose, not a backlog |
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
2. **The 169 remaining unnamed subjects**, concentrated in a handful of artists
   (occ东方树叶 23, TOUZI 20, 毛民0906 18, 瑞光Pro 7, OSOT 4, 春天 1). These need a person to
   look, and the surfaces now exist (`scripts/review-sheets.py`, including
   `--reason all` to sheet a whole collection rather than only its gaps). The
   largest collections that were in this list — pakawad, diouer and OSOT — are
   done; see "Working the queue artist by artist" below.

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

## The lettering inside the artwork

OSOT (and others) letter the artwork itself: a quoted line of dialogue along the
bottom, and a credit line naming the illustrator. That is evidence a filename
cannot supply, and it settles cases the folder labels contradicted.

The clearest one: OSOT's frames were filed under both `Bo Qing vs Li Huang` and
`Fang Yuan vs Li Huang`, and the review left all 28 unnamed rather than choose.
The caption in that sequence reads 厉煌！你是在给自己披麻戴孝吧！ — *"Li Huang! You
are putting on mourning robes for yourself!"* — spoken **to** Li Huang. So the
bearded figure is Li Huang and the silhouette he fights is Fang Yuan. 20 decisions
now record what was read, each citing the tile. Where a frame says nothing — a
winged rider over a sea of pale eyes — the source's own title is used and no
subject is assigned.

Some artists also incise a vertical name plate into the canvas
(天元大仙分魄, 苍白仙姑, 虫祖, 三庚童子). Those are the artwork's own names, which is
the strongest title evidence available apart from a creator post.

### Working the queue artist by artist

These passes have taken it from 446 to 169 unnamed.

**pakawad (artist-102), 108 → 0 unnamed.** The frames are one English-lettered
comic. It prints its own cast list in narration — "Xue San Si also had rank four
middle stage cultivation, she felt that her strength was about the same as
Tyrant Heng Mei and Fai Li" — carries a caption block on the Fai Li pages
("*Fang Yuan vs Fai Li"), and names the antagonist in dialogue ("Sky Tiger Xue
San Si isn't here?"). The 83-frame Xue San Si run is asserted on Fang Yuan alone:
most of its frames are close-ups and impacts, so the opponent stays for a pass
that can confirm him frame by frame.

**diouer (artist-116), 54 → 0 unnamed.** The collection filed one 53-image Fate
War comic under two different names by alternating files. The comic plates its
own cast instead: 陸畏因 (Lu Wei Yin), 方源分魂 (Fang Yuan's divided soul),
氣海老祖 (Qi Sea Ancestor), 樂土傳人. Duke Long is in none of the frames. Both
folders number from 1 and their fingerprints sit 24–68 bits apart, so the two
sequences are not duplicates of each other and each keeps its own numbering.
Eighteen of the frames are lettering cards (我要站起來, 我要再戰) and carry no
subject: a card states a line, not who is in the frame.

**Ullasseu (artist-104), 29 → 0 unnamed.** The "Spectral Soul Past Manhua"
run, English-lettered, following the Spectral Soul Demon Venerable; one page
incises the plate 幽魂魔尊 3. Two of the four are a title plate and a landscape,
so they are titled for what they are and carry no subject.

**mc人祖 (artist-099), 28 → 1 unnamed.** Not portraits: the records are named
techniques and objects (Immortal Killer Move — Summer Fan, Ancient Sword Dragon
Transformation), and the artwork carries the creator's caption line across the
bottom edge. The one left is the collection's cover image.

**春天 (artist-108), 27 → 1 unnamed.** This collection's frames are a monochrome
manhua, and for most of them the subject is the *sequence's*, not a figure legible
in the panel: the chosen run is a cocoon splitting and a butterfly emerging, and
the neighbouring panels are boots, bamboo, a crow and a pair of open palms. The
collection already records its own convention — the same "Fang Yuan" sequences
carry Fang Yuan on (p1), (p3), (p5), (p7), (p9), (p11) — so the same cast was
recorded on the frames that were missing it, which is the rule used for the
Farewell Friend Wind sequence. Where a title names two people (Fang Yuan and Chu
Du), both are recorded, matching the part of that sequence already named.

The one left open is `Qing Mao Mountain`, and it is worth saying why: it is a
cast portrait — seven or eight faces against black, the central figure in a dark
robe — and the file names a *place*, not a person. The central figure was checked
against this artist's named Fang Yuan drawings and does not match them cleanly, so
no subject was recorded. Naming him would mean asserting a face nobody lettered
and the artist draws differently elsewhere; naming Qing Mao Mountain instead would
put a location subject on a `characters` record and leave a standing
category-mismatch warning. Both are wrong, so the record waits for a person who
knows the cast.

**瑞光Pro (artist-112), 27 → 7 unnamed.** Its filenames are already descriptive and
name the subject, so this pass mostly recorded what the collection had settled
rather than inventing anything: the three-part Bo Qing beast sequence, the
five-part Feng Jiu Ge chapter-1760 sequence, the Fate War frames whose sibling
already carries Duke Long, and the Wu Yi Hai sequence the catalogue files under
Fang Yuan. Two things were deliberately *not* done. The frames whose figures are
anonymous — the Faceless Elder pavilion, the football-match joke pieces, the
crocodile-elephant, the great-era group plate, the blood maw — were left blank
rather than given a name their picture does not carry. And "Qin Bai He" and "You
Chan", named in one title, appear nowhere in the catalogue, so only Fang Yuan was
recorded from that one instead of introducing two unsupported names.

One call was withdrawn rather than shipped: "Fang Yuan Volume 1" was first noted
as the group line-up against white cloud, which is a different frame; the picture
is actually the blood-red maw with a figure standing inside the teeth, so the
decision was dropped and the record left unnamed.

**OSOT (artist-101), 37 → 4 unnamed.** Every one of the collection's 172 records
was put on a numbered contact sheet (`--artist artist-101 --reason all`, six
sheets, index at `manifest/review-sheets/osot-index.md`) and the 37 gaps were
read at full size. What settled them was the sequence each frame belongs to, not
resemblance: difference hashes put every one of the 37 at least 38 bits of 256
from its nearest already-named picture, so no duplicate carried a name across.
The subjects are the figures the pieces are about, and where the drawing fixes
one — the purple-haired giant of the five-part Duke Long fight, the bearded Li
Huang of the captioned 厉煌 sequence, the chibi holding the lotus, the Ascension
pair whose artist-post title is *"The Immortal Regrets, But I Do Not"* — the
sequence's own naming is what is recorded. Four are still open, and each is open for a different reason. Two are the
underwater frame under two filenames — the figures in it are anonymous, so it is
a *scene* and asserting a person would be a guess; one is a splash of blood and
blades with no figure at all; and `Reverend Insanity artwork 27` already carries
the artist's own title from a curated creator-post match, so the naming pass
deliberately left it alone.

The seven Wu Yong / Chen Yi frames were recorded rather than left blank: the
sequence's own title names both men ("Farewell Friend Wind"), the frames are one
two-hander about the parting, and the other eight frames of it already carry
both names — so the sequence's cast is recorded on each frame. That is the rule
the guard states for a sequence title, and deciding *which* of the two faces a
given close-up shows would be a guess the art never answers.

**OSOT (artist-101), 39 → 37 unnamed.** Two of its frames are the same *pixels*
as records already named from the caption, one bit apart in a 256-bit difference
hash: a conflicting folder label loses to an identical image. The rest stay
blank, because the series' purple-tentacled figure is never named on the canvas
and each "Find The Siren" part shows a different character. Guessing there would
be exactly the silhouette-naming the rules forbid.

Two bugs in the naming pass surfaced while doing this, both now fixed and
covered by `tests/naming-pipeline.py`:

- `resolve()` applied "only unnamed records are renamed" to folder-scoped
  decisions and returned early for id-scoped ones, so a decision listing
  explicit ids rewrote records a later review had already settled.
- `describe()` compared against the catalogue on disk rather than against what
  the run had already decided, so an applied decision was re-reported as a
  change on every run and two decisions touching one record fought over it.

A decision may also carry a per-record `titles` map, alongside `numbers`, for a
retitle whose new name cannot be derived from the source's own count.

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
