# Collection review log

Collection: KolevXD's Art Collection, Drive folder
`11XDqdJtAsHKcWamlkRzEREJXy1fgAUYL`.
User identifies Kolev/KolevXD as their collection pseudonym.
Research only: no website or publishing changes.

## Confirmed access and source notes

Drive connector successfully lists folders, downloads images and stages them for
visual inspection with read_file. Images used for inspection are kept outside
Git; this is not a publication manifest.

Read Info.txt (`1koERkkCVrbW2_4gp8mdjAfQ_-OnBTfFh`):
- 0: almost no arts; Small: small amount; Big: large amount.
- High: detailed arts / unique art styles.
- Mid: low detailed arts / has some detailed arts but most are low quality.
- Low: not many details. Explicit warning: LOW DOES NOT MEAN BAD QUALITY.
These are collection labels, not an editorial ranking for the website.

## Coverage so far

Listed root, Big, Big/High (19 artist folders), and TOUZI (42 entries,
including one nested folder). This is NOT a complete collection inventory.
Visually reviewed only the two files below; all other artwork remains unreviewed.

## Visual observations

Artist folder: Art by TOUZI, `15KqpqWjgKwYuZcqxPRZpJ-rPQnGWG0vE`.

| File | Drive ID | Visual review |
| --- | --- | --- |
| Bo Qing (p1).webp | 1m-8xkWUnZvH39UJPI8a5Gpy3CPrAiDjt | Landscape illustration: central long-haired figure in flowing dark/teal robes, pale blue textured background, red seal at left, embedded TOUZI credit at bottom right. Subject identification comes from filename. |
| Bo Qing (p2).webp | 1p5UiFtKzbXpuSQlEGnr1Zz6Ch-JBaQZd | Very similar composition and embedded credit; small visual differences warrant comparison before deciding whether it is an alternate version. Do not automatically treat p1/p2 as sequential narrative pages. |

## Taxonomy implication

Distinguish sequential sets from alternate versions/crops/exports. A numbered
filename alone does not establish a comic or reading order. Preserve both source
records until visual comparison is complete.

## Second review batch

Listed mc人祖's top level (9 entries: 8 folders and one JPEG) and OSOT's top
level (70 entries). Queries beneath mc人祖's Gu, Gu House and Domains returned
5 images in total. A separate combined query beneath Beasts, Killer Moves,
idk and Other returned 3 images, all under Other. Queries beneath OSOT/Chibi
and TOUZI/Wu Shuai backstory returned zero visible entries. Zero results are
recorded as API observations, not proof of complete access or intentional emptiness.
None of these counts is a recursive collection total.

Five additional images visually inspected, bringing the reviewed total to 7:

| Artist-folder credit | File | Drive ID | Visual observations / provisional classification |
| --- | --- | --- | --- |
| mc人祖 | Hope Gu.png | 1YARkIpJQPu3tKq9DJk2uxgvqBNEY3pEb | Wide blue/cyan landscape with luminous wing-like central form, drifting lights, water and Chinese verse along bottom. Gu illustration according to source title; landscape composition is not sufficient to classify the subject as a location. No clear artist signature read. |
| mc人祖 | Divine Bean Palace.jpg | 17-CHIUroshUltOEgvJ804TyP4-9QRcUS | Frontal multi-tier palace/gateway among clouds, teal roofs, Chinese inscriptions. Gu House subject according to source title; cross-tag architecture, not simply a geographic location. No clear artist signature read. |
| mc人祖 | Treasure Yellow Heaven.png | 1u-i6-3i-bKTaMtV6pwaUeSrXLaJsF3mH | Gold/purple fantastical environment, luminous towering forms and reflective foreground, Chinese caption along bottom. World/places subject according to source title. No clear artist signature read. |
| OSOT | Fang Yuan and Bai Ning Bing Footless Bird [COMIC].jpg | 1bHKMfBwnqUmK0oE9NIlMG-wworBw4cb3 | Tall five-panel sequential composition with two figures, a skeletal flying bird, Chinese dialogue and OSOT marks. Comic format confirmed visually, character names supplied by filename. Dialogue transcription and exact chapter unverified. |
| OSOT | Fang Yuan and Bai Ning Bing Footless Bird.jpg | 14o1rxSZIPaVG0Iajqb0JzJFHAZlTE8Gc | Wide standalone illustration of white-haired and dark-haired figures on a pale skeletal bird; OSOT signature and red seal visible. Related to the comic by subject and visual motifs, but not a duplicate export of the full comic. |

### Structural implications supported by this batch

- Add **Gu Houses** as a distinct subject facet, accessible under Gu/cultivation.
  Architecture is a visual/composition tag; it does not replace the in-world subject.
- Keep **Killer moves**, **domains/realms**, and **Gu Houses** distinguishable when
  encountered; do not flatten everything into generic objects or landscapes.
- Separate depicted subject from format: a Gu can be rendered as a landscape;
  a scene can exist as both a standalone illustration and a comic.
- Relate works using explicit links: `related_work`, `alternate_version`,
  `detail_crop`, `page_of`. Do not infer a specific relationship from filenames alone.
- Store original Chinese captions and signatures without cropping them out.
  Translations, when verified, should be separate editorial text.
- Attribution should identify its evidence: folder attribution versus visible
  signature. Absence of a readable signature does not negate folder attribution.
- Spoiler status and chapter placement remain unassessed for these five items.

Next coverage priorities: inspect other Big/High artists, then include Mid/Low
and Small/0 examples before proposing a stable navigation hierarchy. Full review
is still pending; no implementation or publication approval is implied.

## Third review batch

Broadened coverage beyond Big/High:
- Small contains High/Mid/Low folders, but combined child queries returned zero
  visible artist folders. Do not infer that the original CSV inventory is wrong;
  visibility/completeness remains unresolved.
- Big/Mid returned diouer, 三点意思, 长青无为; Big/Low returned 毛民0906 (AI).
- Listed diouer and 毛民0906 (AI): 7 combined top-level entries.
- Listed Ullasseu (Big/High): 64 entries, including folders and repeated filenames.
  Two Star Thoughts Gu entries have identical names and sizes but distinct IDs;
  these are duplicate candidates only, not confirmed duplicates.

Five additional images visually inspected, total now **12 files** across six
artist-folder credits (TOUZI, mc人祖, OSOT, diouer, 毛民0906 (AI), Ullasseu).
This is still a small sample of the collection, not a completed review.

| Folder credit | File | Drive ID | Visual observations / classification evidence |
| --- | --- | --- | --- |
| 毛民0906 (AI) | Air Bubble Fish Gu.webp | 1WUQOY4DmBq8BBy2XHqSAuN52ZEyxzhir | Portrait-format blue/turquoise aquatic illustration; central rounded fish with translucent inflated lower body. Gu identity comes from filename. Creation method is collection-labelled AI, not independently verified or inferred from appearance. |
| diouer | Bai Ning Bing 2.png | 1XFFXfLDrlts6cUeUZ3lwq8Ay1OZgY13C | Tall monochrome portrait, long white-haired figure with dragon imagery behind, brush-like black/white contrast. Subject supplied by filename; do not infer exact transformation, scene, chapter or rank from dragon imagery. No clear artist signature read. |
| Ullasseu | Ren Zu Ordinary Abyss.jpeg | 1FMtupIbIXcYb3GvSv4aQn0_7GlQjjamd | Dark landscape: injured/blood-marked central figure among thorns, blue spectral figure, orange and purple luminous forms. Bottom-left ullaseu signature visible (folder spelling Ullasseu differs; keep both as evidence, do not silently rename). Ren Zu / Ordinary Abyss identification from filename. Legends of Ren Zu candidate; exact parable unverified. |
| Ullasseu | Fang Yuan and Bai Ning Bing Chapter 133.jpeg | 1PkAnPocCyP0xerJhdTs179vsG3uA1igu | Wide snowy forest, blood-marked white-haired foreground figure and dark-clothed figure above on a branch. Bottom-right ullaseu credit visible. Chapter 133 is source-labelled, not yet checked against the text; volume not assigned. |
| Ullasseu | Fang Yuan Little Hu Hei Lou Lan and Fairy Li Shan Christmas.jpg | 1zWz0fwUdej77Lok_y1JQ6typrNZP3FRI | Four figures around a decorated tree, Santa hat and wrapped gift; ullaseu signature visible. Holiday fan reinterpretation, not evidence of an in-story Christmas event; no narrative chapter/volume should be forced onto it. |

### Additional structural decisions

- Add `contentWarnings` independently of `spoilerState` (e.g. visible blood).
- Add `storyRelation`: narrative illustration / fan reinterpretation / unknown.
  Fan reinterpretations can still be found through their depicted characters,
  without appearing as verified depictions of canon events.
- Distinguish `source_labelled` from `text_verified` chapter placement.
- Artist display names and signature spellings need alias/evidence records.
- `collection_labelled_ai` is a source claim, not an artist declaration. Do not
  upgrade it to `artist_declared_ai` without original-source evidence.
- Small/0 coverage is incomplete; Big/High examples alone must not determine
  the final taxonomy or artist-feature policy.

## Category-led rebuild / import batch

Reopened the user's original structure and preserved it as
`source/user-structure.md`; the supplied 228-row inventory is preserved alongside it.
Individual Small/High and Big/Mid queries returned 31 and 23 artist folders
respectively. This resolves the earlier zero results from combined queries: those
combined responses were incomplete for our purposes, not evidence of empty tiers.

Reconciled 52 exact artist-folder links across Big/High, Small/High and imported
artists. The other inventory entries link to their known source tier explicitly,
not falsely to an exact artist folder. No total source work counts are asserted.

Visually reviewed a thirteenth file: TOUZI's `Fang Yuan vs Bai Ning Bing Volume 1.png`,
Drive ID `1V2lGfOfIpc_hQwBXvnA3E4SmThUZnkkL`. Wide illustration with a dark-clothed
figure at left and white-haired figure above a large serpent at right, rooftops
beneath, visible TOUZI credits. Identity/volume come from filename. Volume 1 is
source-labelled, not checked against the chapter text. No chapter label inferred.

Prepared 13 reviewed files as uncropped local WebP derivatives with separate
thumbnail copies (about 4.1 MB combined). Originals remain outside Git.
No additional source artwork is implied to be imported by listing its artist.

`catalogue.json` is the editable research/editorial source; `register-pages.js`
registers gallery-only routes. `scripts/build-gallery-data.cjs` produces the
public data module. No future-book content or translation ledger changes.
