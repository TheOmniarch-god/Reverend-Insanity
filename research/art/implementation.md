# Images: category-led rebuild

## Scope

Replaces the eleven-asset filter grid with the owner's original structure,
adjusted by later decisions: no portals, volume-first story browsing, AI-labelled
works under Others while retaining subjects, no invented biographies/rankings.

Implemented:
- Four featured artists, category panels and recent-import thumbnail gallery.
- All 228 source artist-folder names in a searchable alphabetical directory.
- 228 artist collection routes (not a claim of 228 imported artist galleries).
- 13 visually reviewed Drive image files imported across six artist credits.
- 52 exact source folder links reconciled; remaining entries use clearly labelled
  source-tier links, never fabricated artist folder URLs.
- Category/subject collections; real imported counts; explicit pending states.
- Volume 1 source-labelled collection and unassigned-volume collection. No guesses
  about other volume titles or story placement.
- Individual artwork pages: uncropped image, artist, source file/folder, dimensions,
  evidence, content notes, related versions/works, no false licence assertion.
- Subject articles link to their gallery with a later-story warning; they do not
  embed later-story thumbnails or acquire new factual article coverage.
- Separate thumbnail/full-size local assets, exact source filenames in metadata,
  preservation of credit marks; no Drive hotlinks and no raw originals in Git.
- Responsive category layout and shared light/dark palette, keyboard links and
  forms, and responsive image browsing.

This is a structured first import, NOT the full Drive collection. Many category
panels have no imported artwork yet. Artist directory coverage and imported-image
coverage are deliberately counted separately. Future-book fields are limited to
`work: reverend-insanity`; no future-book navigation is shown.

## Source and build

- `source/user-structure.md`: owner-supplied baseline.
- `source/artist-inventory.csv`: original 228-row inventory.
- `catalogue.json`: editable artist and reviewed artwork records.
- `register-pages.js`: gallery-only wiki routes.
- `scripts/build-gallery-data.cjs`: generates `js/gallery-data.js`.
- `scripts/export-pages.cjs`: rebuilds catalogue data before exporting the website.

Only the generated public metadata and optimized images enter the website.
Research, scripts, tests and original Drive downloads are excluded from export.
Translation ledger and translated chapter count are unchanged.

## Validation

```sh
node --check js/gallery.js
node --check js/gallery-data.js
node scripts/export-pages.cjs --custom-domain
python3 scripts/check-pages.py
node tests/catalogue.cjs
npm install --prefix /tmp/ri-gallery-test jsdom --no-audit --no-fund
NODE_PATH=/tmp/ri-gallery-test/node_modules node tests/gallery.cjs
```

Catalogue tests validate IDs, evidence, linked artists, categories, AI multi-filing,
volume labels, related versions, local assets, detail routes and export isolation.
DOM tests exercise every artist and artwork page, search, pending categories,
volume/AI collections and the browser smoke actions.

Chromium smoke tests exercised hub → directory → artist → artwork → deep reload;
mobile overflow on six routes at 390px; no JS/local-resource errors. Desktop,
mobile and dark screenshots were captured for internal inspection. Chinese text
requires a CJK-capable system font (the minimal headless environment lacks one).

No merge or production publishing is required to validate these files locally.
Production remains automatic only when the changes are merged to main.

## Presentation revision after owner feedback

Reviewed the supplied Tolkien Gateway mobile category screenshot after converting
its truncated JPEG to a readable PNG (outside the repository). Reduced the index
to featured artist vignettes, plain category groups and recent images. Three
artists plus a dedicated alphabetical-directory entry replace four large artist
cards. Category links use readable serif text with small directional markers;
removed repeated imported counters, pending-status labels, discover strip and
introductory dashboard summary. Preserve source counts in the footer and detail
pages, and keep all existing directory, metadata and artwork records. No claim
that the original site's layout has been restored pixel-for-pixel.

## Screenshot-led revision after owner feedback

Reviewed eight supplied Tolkien Gateway mobile screenshots as a complete browsing experience, not as isolated visual details. Implemented:

- large rectangular featured-artist tiles and an A–Z directory entry (instead of circular thumbnails);
- visible, enclosed category panels with serif links beneath;
- category/collection pages separated into alphabetised **Subcategories** and **Media in this collection**;
- natural-aspect, dense media wall with direct captions and dimension metadata;
- an in-page artwork viewer with close, previous/next artwork, fullscreen, keyboard arrow navigation and source-detail links;
- global search modes for All entries and Search media, media result thumbnails and matching-text highlighting, with the search surface dimming the page;
- no hide-artwork control, hidden placeholders or hidden titles.

The layout uses the site's existing Gu Zhen Ren palette and responsive conventions rather than Tolkien Gateway markup. Real upload dates are not shown because Drive timestamps were not previously treated as part of the collection metadata. Availability is stated in scope-forward terms (in-review import, only 13 visually reviewed files currently imported).

## Revision — 2026-11-09 (Drive enumeration, Poppins, single search, six volume galleries)

### Collection manifest (verified, resumable)

`research/art/manifest/collection-full.jsonl` — 373 records, all via `search_files`
(`include_all_drives=true`, `'<folderId>' in parents`, minimal field mask,
paginated). Unique IDs verified programmatically. Scope honesty: this is a
**direct-children enumeration of 7 artist folders plus the collection root and
its `1080p` subfolder only** — 轮回画室子不修 (root, 38), 1080p (31), OSOT (70),
TOUZI (42), Ullasseu (64), 春天 (79), mc人祖 (9), pakawad (40). The other ~220 of
228 inventoried artist folders and the 27 nested subfolders discovered (OSOT 8,
TOUZI 1, Ullasseu 2, 春天 0, mc人祖 8, pakawad 7, plus root/1080p) are **not**
file-enumerated yet; BFS is pending. Total in the verified set: 346 files,
2.59 GB, 27 subfolder records. 134 of the 346 files are ≥8 MB (≈2.27 GB) and are
recorded, not imported.

- `collection-raw.jsonl` (32 records, deprecated `list_files` enumeration) is
  superseded: exactly one ID overlaps (`Ancient Sword Dragon Transformation.png`,
  parent confirmed `1YUvdOTv…`); the remaining 31 raw-only records stay
  unverified and are excluded from all counts.
- 13 extension/MIME mismatches flagged (e.g. `.jfif`↔`image/png`, `Tao Zhu.jpg`↔`image/png`,
  `Spectral Soul 2.webp`↔`image/jpeg`, `Bo Qing (p2).png`↔`image/jpeg`,
  `Spectral Soul Yi Tian Mountain 2.png`↔`image/jpeg`). Values are recorded
  verbatim; nothing was "fixed" on the Drive side.
- Duplicate name+size kept as distinct IDs (e.g. two `Fang Yuan with Star
  Thoughts Gu.png`, 7,080,212 B each) — dedupe is by ID, never by name.
- `research/art/manifest/summary.json` — aggregates (totals, per-parent counts,
  volume/chapter filename evidence, oversized count).
- `research/art/manifest/artists.json` — normalized 228-entry inventory
  (folderId, bucket, tier); source of truth for artist IDs.

### Volume evidence (filename-only, never guessed)

Exactly one volume-named file exists in the verified set:
TOUZI `Fang Yuan vs Bai Ning Bing Volume 1.png`
(`1V2lGfOfIpc_hQwBXvnA3E4SmThUZnkkL`, 1,462,220 B) — already the imported
`volume-one-duel` asset. No other file in that initial verified snapshot referenced Volume 2–6; this is not a claim about the artist portfolios or later imports. Six volume
galleries now exist: `images-volume-1` … `images-volume-6` plus
`images-volume-unassigned`. Volume 1 shows its single source-labelled import
(placement source-labelled, not text-verified). Volumes 2–6 render honest empty
states ("not in this encyclopedia yet; no source-labelled imports; no
placement is guessed"). The Volumes index (`images-volumes`) lists all six with
real counts and the unassigned bucket. No volume titles exist for V2–V6 and
none are invented; the only volume title asserted remains Volume 1:
Demonic Nature Never Changes.

Owner-assigned exception: the Rednote post #39 portrait (`art-ddb4e2a317b1c67b`) is placed in Volume 1 and tagged `Young Fang Yuan` on the owner's visual review, recorded as `owner assignment; not text-verified`. It is the only record besides the source-filename duel with a volume field.

Chapter-named files (6) are noted but create no chapter galleries; the detail
page states the filename reference is not text-verified.

### Import policy (webp, size)

Imports stay **WebP only** (already the case for all 13 masters + 13 thumbs in
`assets/collection/`). Full-size PNG/JPEG masters are not committed to the
repository; the biggest verified masters are 15–50 MB (e.g. OSOT
`Fang Yuan vs Li Huang.jpg`, 34,867,183 B; TOUZI `Wu Shuai (backstory) (p1).png`,
48,489,960 B; 轮回画室子不修 `Duke Long Destroys The Dragonmen Lineage.png`,
25,228,364 B; `Thieving Heaven Immortal Killer Move 1.png`, 31,036,301 B). Even
re-encoded WebP exceeds sensible repo limits for these, so masters are recorded
in the manifest with Drive sourceIds instead of imported. Import ≠ catalogue:
only visually reviewed files are imported, and most of the collection has not
been visually reviewed; nothing new was imported this pass.

### UI/UX changes

- **Poppins everywhere**: all Georgia/EB Garamond stacks removed from
  `css/main.css` (Images/collection block, `:root` tokens, dead serif
  `@import`); global Poppins `!important` rule now wins everywhere; no serif
  stack remains anywhere in the stylesheet.
- **Single search overlay**: mode toggle (`All entries` / `Search media`),
  `[data-media-search]` buttons and the `search-modes` styles removed. One
  overlay now returns a unified list — article/artist entries rank first,
  matching imported artwork follows (labelled `Artwork · <artist>`), capped at
  12. The Images library nav no longer embeds its own search button.
- Six volume routes registered (`research/art/register-pages.js`) and exported;
  Volume 2–6 documented as honest empty buckets.
- `tests/gallery.cjs` extended: V2–V6 render empty states, Volumes index shows
  7 panels, no `[data-media-search]` in the rendered library.
- Validation rerun green: `node --check` on gallery/gallery-data,
  `node scripts/export-pages.cjs --custom-domain` (374 routes),
  `python3 scripts/check-pages.py` (61,450 references), `node tests/catalogue.cjs`,
  `node tests/gallery.cjs` (jsdom). Chromium screenshot pass not repeated
  (no layout-affecting markup changes beyond the above).

### Explicitly not done / not claimed

- The ~220 unenumerated artist folders and all 27 nested subfolders are not
  file-catalogued; counts above cover only the verified set.
- No new artwork imports; no visual review of the newly enumerated files.
- No licence is asserted or inferred for any artwork; attribution remains
  folder-based. No fan-content moderation claims.
- No Google Drive files were made public, renamed, moved, transcribed or
  modified in any way; enumeration was read-only.

## Addendum — 2026-11-10 (Six featured cards; nothing empty)

- Images home now features exactly six artist cards, matching the six artists that
  have imported, visually reviewed artwork: TOUZI (3 files; volume-one-duel cover),
  Ullasseu (3; ordinary-abyss), mc人祖 (3; hope-gu), OSOT (2; footless-bird),
  diouer (1; bai-ning-bing-study), 毛民0906 (AI; air-bubble-fish, AI-labelled
  caption). No stock images; each cover is an actual imported file. The
  A–Z artist directory moved to the "Featured artists → All artists" heading link
  (still reachable, no longer a false fourth/seventh tile). `.collection-featured`
  grid now flows to 6 columns (3 at ≤800 px, 2 at ≤600 px).
- Volume pages (images-volume-1..6) are no longer blank. Each carries a clearly
  labelled general-knowledge block about 蛊真人 (Reverend Insanity): Bu Ku (不苦),
  Qidian serialisation, hiatus at chapter 2,334 in 2019, the Gu-worm cultivation
  system (一转..九转 + 大道), the Five Regions (五域), and Fang Yuan’s Spring
  Autumn Cicada reincarnation. Series-level facts only; volume titles/boundaries
  beyond Volume 1 remain unverified and are explicitly marked approximate and
  uncited. Artwork placement is untouched (nothing guessed; Volume 1 keeps its
  single source-labelled import; Volumes 2–6 keep the zero-card state with the
  explanation, plus the background text so the page is never empty).
- Cache-bust: main.css v32, gallery.js v7. Tests updated (six featured cards with
  expected hrefs, library link, volume background assertions). Export (374
  routes), check-pages (61,450 refs), catalogue and gallery suites all PASS.
- Honesty: the general-knowledge paragraphs are widely available facts about a
  widespread novel, provided because the owner asked the pages not to be empty;
  they are not cited to source texts on this wiki yet and are labelled as such.
  No artwork was assigned to any volume based on this text.

## Addendum — 2026-11-10 (Images portal IA: remove top row, two-level category tree)

- The top category strip (`.collection-nav`: Images · Artists · Characters ·
  Volumes · All imported artwork) is removed from the Images library; CSS for it
  removed too. Navigation is now: wiki chrome + featured sections + the
  category tree. A–Z artist index remains linked from the Featured artists
  heading ("All artists →").
- The flat 15-panel category grid is replaced by a Tolkien-Gateway-style
  two-level tree (bold parents → indented children, live counts, existing
  routes only): Characters (9 imported; incl. subject links Fang Yuan 5,
  Bai Ning Bing 5, Bo Qing 2, Ren Zu 1, Little Hu 1, Hei Lou Lan 1, Fairy Li
  Shan 1) · Gu & cultivation (Gu Worms 2, Gu Houses 1, Ranks 0, Cultivation 0,
  Objects 0) · World & places (Locations 1, Factions 0, Maps 0, Legends of
  Ren Zu 1) · Events & scenes (5) · Creatures & beasts (2) · Adaptations &
  fan takes (1) · Story placement (Volumes browse, Vol 1 = 1,
  unassigned 12) · Other collections (Others 2, AI-labelled 1, all 13).
- Zero-count category pages (ranks, cultivation, factions, objects, maps) now
  open with a labelled general-knowledge block (uncited, "not cited on this
  wiki", verify before quoting) so no route is mute. No artwork, licence,
  rank table, clan roster or map is fabricated; imports remain tracked by the
  Drive manifest only, and are never placed by resemblance.
- Tests updated: 6 featured cards, no `.collection-nav`, 8 tree groups with
  expected hrefs and live counts, background blocks on the five empty routes.
  Validation: export (374 routes), check-pages PASS, catalogue + gallery PASS.

## Addendum — 2026-11-10 (Images/Community heading vs rail label mismatch)

- The rail/hero nav labels "Gallery" (images) and "Community Hub" (community)
  disagreed with the routed page headings ("Images" / "Community"). Fixed at every
  layer: article DB `t` in all 58 HTML shells (`images` → "Gallery",
  `community` → "Community Hub"), the two shells' static <title>, og:title,
  #omni-page chip, <h1 id="wiki-title"> and #crumb-here, and js/ui.js's
  route-label humaniser (now prefers the OMNIARCH_ARTICLES title, falling back
  to humanised slug).
- URLs unchanged (/wiki/images/, /wiki/community/). No new routes, no content
  changes; cache-bust ui.js v3. Export (374 routes), check-pages (61,450 refs),
  catalogue + gallery suites all PASS.

## Addendum — 2026-11-10 (Portal rail on Images and Community Hub)

- The `.portal-tabs` rail (Volumes & Chapters … Community Hub, active tab
  highlighted) previously existed on index portals (chapters, adaptations …)
  but not on Images nor Community Hub: `images` returned the gallery from
  portalHTML without the strip, and Community had no index key so it rendered
  as a bare article.
- `js/app.js`: extracted `portalTabs(slug)`; images route now returns
  `portalTabs + renderImagesGallery`; portalHTML returns tabs-only for portals
  with no index-matching keys (instead of empty grids/boxes); Community Hub
  article gained `index:'community'` (renders its rail in an Explore section,
  active tab = Community Hub; infobox/lead and See also unchanged).
- tests/gallery.cjs now boots the full shell + all scripts once per route and
  asserts the rail (12 tabs, correct `.on`) on Images AND Community Hub.
- Cache-bust: app.js v20. Export (374 routes), check-pages (61,450 refs),
  catalogue + gallery PASS.

## Addendum — 2026-11-11 (Community Hub rail-first; Images rail pulled)

User feedback after #13: "Community rail Done wrongly and gallery reverted to
former style 💔". Resolved on `arena/e4e877bb-reverend-insanity`:
- `/wiki/images/`: portal rail pulled — the strip read as the former
  portal-index design and undid the gallery identity (routes, slugs and the
  gallery itself unchanged; pre-#13 look restored).
- `/wiki/community/`: rebuilt on Tolkien Gateway's community-portal pattern
  (tab strip first, then the welcome lead, then a "Get involved" section with
  the official channels and a see-also). Article infobox dropped; the channel
  handles are the same ones the community shares (Discord invite matches the
  Talk banner). Community article def is now k:"Index" (like the other index
  portals) in index.html AND all 57 checked-in shells, so JS and stale-shell
  views render the same page. Channels: Discord, YouTube @Oudenarch,
  X @Oudenarch, TikTok @godoffictionofficial.
- Checked-in wiki shells are NOT re-baked generally (user decision); only the
  community def line and the app.js cache-bust were synced across them.
- Cache-bust: app.js v21. Export (374 routes), check-pages (61,450 refs),
  catalogue + gallery PASS. jsdom full-boot: both routes verified (images
  rail-free; community rail-first, Community Hub active, no infobox).

## Addendum — 2026-11-11 (Rail restored to Gallery; keyless portals un-blanked)

User sent their own screenshot (Brave Android, live site, /wiki/adaptations):
"Rail is the row where Adaptations and media which is in red because it's
selected and the rest of the main categories line… Just add the damn rail to
gallery." The Gallery rail pulled in #14 was not what they wanted — restored.
- js/app.js: images branch returns portalTabs + renderImagesGallery again;
  keyless index portals (adaptations, glossary, timeline …) now return
  tabs + their labelled PORTAL_CATS boxes instead of a bare rail (the blank
  page the user was staring at; standing rule: never blank).
- css untouched: .wiki-view.is-index hides the "Explore" h2 by design.
- tests/gallery.cjs: asserts images rail (12 tabs, Gallery active, above the
  gallery) and adaptations boxes; community rail-first assertions unchanged.
- Mobile full-boot (headless Chromium 153, 720px): gallery renders rail +
  artists + categories + artwork; adaptations renders rail + By Medium Open
  slots; no page errors; no horizontal overflow. Cache-bust: app.js v22.

## Addendum — 2026-11-11 ("Recent uploads")

User: "The images below says available artwork instead of the wanted and
referenced from Tolkien's gateway - Recent uploads 💔". Renamed the hub section
"Available artwork" → "Recent uploads" (js/gallery.js), link "All images →" →
"All uploads →", and the registered sub-page title "Recently added artwork" →
"Recent uploads" (js/gallery-data.js + research/art/register-pages.js). The
card grid is unchanged (visual style already approved); recency = import
order (no upload dates exist in gallery-data — none were invented). Note: TG's
"Recent uploads" is Special:NewFiles ("Gallery of new files"); we follow its
name, not its bare-row layout. Cache-busts: gallery.js v9, gallery-data.js v4
across all shells. Shell <title> for /wiki/images-recent/ left as-is per the
standing decision not to re-bake checked-in shells (client-side H1/route
render "Recent uploads" regardless). tests/gallery.cjs asserts the new
heading/link and registry title. Mobile + desktop full-boot screenshots show
"Recent uploads". Export (374 routes), check-pages (61,450 refs), catalogue +
gallery suites PASS.

## Addendum — 2026-11-11 (Gallery in the standard centered content column)

User: "I will like the edit style of other main categories to be for images.
Actually, the way Tolkein's gallery did theirs… the featured artist, or
features to be the same centralized design in ALL categories." Implemented
CSS-only (no JS/markup changes), matching every other portal page:
- `.collection-library` capped at the same 1080px centred column as
  chapters/adaptations/community (margin-left/right:auto, box-sizing).
- `.collection-heading` restyled to the portal-page section divider look:
  left-aligned, 1rem semibold Poppins with 0.04em tracking, hairline bottom
  border (renders only where --tg-border-subtle is defined, i.e. dark theme —
  same as the portal pages in light theme), side ruled lines removed, link
  right-aligned static ("All artists →"/"All uploads →").
- No routes, no JS, no data, no rail changes. Cache-bust: main.css v34.
  Verification: headless Chromium 153 full-boot desktop+mobile (library
  centred at 1440px with 200px gutters; headings match portal pages; zero
  page errors), gallery/adaptations render unchanged otherwise. Export
  (374 routes), check-pages (61,450 refs), catalogue + gallery suites PASS.

## Gallery import batch — owner request

The owner requested that imports begin for the whole collection, including the
large images previously deferred. This first batch adds 18 files: 13 large PNG
originals (17–35 MB) from the 轮回画室丶不修 artist folder and five WebP images
from diouer's Chang Shan Yin / Hei Lou Lan subfolder. The gallery now contains
31 images in total. The five-part nested series is credited to its parent artist;
its subject label follows the enclosing folder name. Other titles and categories
follow source filenames rather than unverified story placements. None of the new
files are assigned to a volume; artist attribution is folder-based, creation
method and rights are not independently verified, and no licence is asserted.

Original dimensions are recorded; the site serves uncropped WebP derivatives at
up to 3200 pixels on the longest side, with 640-pixel thumbnails. Original Drive
files remain private and unchanged. This is a first batch, not completion: most
of the source collection still needs enumeration and importing. The owner did not
request a sitemap submission, and sitemap.xml is unchanged.

## Gallery import continuation

Added the remaining 23 image files directly in the 轮回画室丶不修 source
artist folder, bringing that folder's direct-image imports to 36 and the
whole gallery to 54 files. The separate 1080p subfolder has not yet been
imported; it is not included in the 36 direct files. These were 15–39 MB
originals, converted to uncropped 3200-pixel WebP derivatives and thumbnails.
The folder attribution follows the collection; placement and licence are not
inferred. Titles are neutral to avoid repeating plot-revealing source filenames;
those filenames remain in metadata for provenance but are not displayed on
the detail pages. The collection is still incomplete.

Three download calls reported file-transfer errors even though files were staged;
all three staged originals were checked against Drive's MD5 checksums before
conversion. No Drive originals or permissions were modified. Sitemap unchanged.

## Gallery: 100-image batch and artist presentation

Imported exactly 100 additional Drive image files (154 total): 31 from the
轮回画室丶不修 1080p subfolder, 60 previously unimported direct files by OSOT,
and 9 from the artist folder labelled 瑞光Pro. The latter was only partially
listed (100 results, continuation exists); its nine imported records are saved
in `manifest/ruiguang-imported.jsonl`, not a claim of a complete enumeration.
All source IDs remain distinct even when filenames or compositions overlap.
Files are uncropped web-optimized derivatives with source dimensions retained;
creation method and volume placement are unassessed. Neutral indexed labels
avoid reproducing potential plot spoilers; filename/subject evidence is only
provisional and some new files are filed in Others pending classification.
No originals or Drive permissions were changed. Filenames flagged as withheld remain in the research catalogue but are stripped from generated public data.

The featured section now has a four-column desktop / two-column phone grid of
square rounded covers: six artists with imported work, including 轮回画室丶不修
and 瑞光Pro, plus two directory/coming-soon links, one reserved for the requested future Pro spotlight. 瑞光Pro has been imported, but it is not confirmed to be the Pro artist the user meant. The collection-labelled
AI artist and mc人祖 are not featured. Artist pages have a blurred artwork-backed
introduction and social link slots. The exact-name Douyin account https://www.douyin.com/user/MS4wLjABAAAA3DBe_L6Fdxpl5wnsoeZqpKuAnxEDlDTgQcCAh6ksora77bULUdqfmvGc-d6Qk4sM
and Bilibili account https://space.bilibili.com/1673176646/ appear to represent
the same named studio, but a direct connection to the folder's works remains
unverified, so neither link nor its biography is shown as fact. OSOT's Bilibili account https://space.bilibili.com/62037719/ was referenced by
https://www.reddit.com/r/ReverendInsanity/comments/1eucbni/chinese_artist_osot_created_a_new_amazing/
and the artist name is corroborated by their own Bilibili work
https://www.bilibili.com/video/BV1BHT46tEUY/. Other artists have no asserted
social accounts. No social profile images or automatic updates were implemented:
all covers are from the imported art; sources need reliable access and verification
before an automated updater can be built. Sitemap remains untouched.

Four and then ten Drive download calls returned transfer errors even though the
files appeared locally; all 14 were checked against Drive MD5 checksums before
conversion. The source collection is far from completely imported.

## Next 100-image batch: 瑞光Pro

Imported another 100 distinct Drive files: 91 direct children of the artist's
folder and nine from its `New style` subfolder. The artist now has 109 imported
images and the overall catalogue has 254. Each downloaded original matched the
Drive MD5 checksum before conversion; `manifest/ruiguang-batch-2.jsonl` records
source ID, original name, MIME type, size, checksum and immediate parent. The
manifest records the actual file format where the supplied extension differs.
Original dimensions and source credits remain in the catalogue. New artwork has
neutral numbered titles, is temporarily under Others, and has no volume,
chapter or creation method inferred. Original filenames are withheld from the
public generated data; images themselves may still depict story events.

A name-sorted paginated listing reached the end of this artist folder's direct
children: 100 direct images including nine imported earlier, plus the two nested
folders `Filler` (`1g3KkCYVULljooh68wsvPH4oA9huV51f5`) and `New style`
(`1a_hod_FJ_k0PgU2ZGd2VNgIC3rnHM66c`). Only nine `New style` images are
imported so far; its first page also contains further images and another nested
folder, and a continuation token was returned. `Filler` remains unenumerated.
The overall Drive collection is still only partially inventoried. No source
files or sharing permissions were changed.

## Third 100-image batch: 瑞光Pro and OSOT nested folders

Imported 100 further distinct Drive files (354 total): 46 from artist-112
瑞光Pro and 54 from artist-101 OSOT, including large sources and sequences.
The folder credits are inherited from the collection; sequence contents and
subjects have not been independently attributed or classified. New files use
neutral titles and unassigned placement, with spoiler-bearing source names
withheld from public data. The record `manifest/batch-3.jsonl` preserves each
file's Drive ID, name, immediate parent, actual MIME, size and checksum.
All staged originals matched the Drive MD5 checksum, including files reported
as transfer failures even though their bytes were present on disk. No original
or Drive permission was changed.

The 瑞光Pro `Filler` folder was enumerated and its six files imported. Its
`New style` folder was enumerated to the end: the 31 remaining direct images
and all nine files in its one nested folder were imported. Combined with the
previous nine images, these listings are complete at the time of the query.
For OSOT, all listed entries in four nested folders (10, 12, 14 and 5 files)
were imported, along with 13 of 15 in the `Bo Qing vs Li Huang` folder; its
remaining two files are pending. Other OSOT folders remain unimported, including
19 items in `Fang Yuan vs Li Huang` and a paginated `Red Lotus past` folder.
These are inventory counts, not a claim that the full collection is known.

### Batch 4 and artist profiles (2026-11-09; branch work, not yet published)

- 100 additional distinct Drive files imported: 56 OSOT (the two remaining Bo Qing files, 19 Fang Yuan vs Li Huang files, all 34 Red Lotus past files and one Chibi), 27 TOUZI root images, and 17 Ullasseu root images. See `manifest/batch-4.jsonl` for source IDs, names, MIME, size, parents, checksums and folder credit. The collection now contains 454 catalogue records. Distinct Drive IDs are retained even where bytes are identical. Full original dimensions are recorded; public derivatives and thumbnails decode successfully. All 100 downloaded files match the Drive-provided MD5 values. Arena reported seven transfer failures, but those staged files were present and verified byte-for-byte; none required a retry.
- Drive originals were not modified or made public. Staged download copies are temporary and removed after verification. Filenames stay in research only; public data omits them. New records have neutral labels and no inferred volume or chapter assignments. The Chibi filename's claim of official status is not repeated as fact.
- Both TOUZI and Ullasseu folders have additional pages/subfolders beyond this selection, and the wider collection remains incompletely enumerated. Continue from existing inventory and compare source IDs; do not deduplicate by byte hash or skip nested folders. For Ullasseu, two files with identical names and MD5s but distinct Drive IDs were listed; retain both in a later batch.
- Artist profile sources and identity limits are recorded in `artist-profile-sources.md`. The head uses the same verified social-profile image for the squircle and blurred background where available; otherwise it labels the collection-art fallback honestly. TOUZI and 瑞光Pro lack verified profile images for now. Manythings remains unverified.

### TOUZI section completion (2026-11-09 snapshot; not yet published)

The OSOT root was re-enumerated through its final page and its eight direct
subfolders each listed to the end. The new listing counts (62 root files and
110 in subfolders) agree with the 172 catalogue records mapped to those
parents using earlier manifests. This is a count/parent reconciliation;
revalidate individual IDs before claiming a fresh complete ID-by-ID audit.
No additional OSOT files were imported in this pass.

TOUZI's source folder was then enumerated to the end: 41 direct images and
one child folder with 22 images and no further subfolders. All 63 current
source IDs have been compared with the artist's gallery records; the 30
already imported plus 33 new files exactly match the listing. The independent
ID snapshot is `manifest/touzi-inventory.json`; Drive may change afterward.
`manifest/touzi-completion.jsonl` preserves the new files' source IDs,
original names, immediate parents, Drive MIME, sizes and MD5s. All 33 staged
files, including the 48 MB original and those for which Arena reported
transfer failures, matched Drive size and checksum. Distinct IDs with equal
MD5s are intentionally retained. Both web derivatives of each source were
decoded, and original dimensions recorded. Original files remain private and
unchanged; no source sharing permissions were changed. Source filenames remain
in research only; new public titles are neutral and have no inferred volume or
chapter placement. This brings the overall catalogue to 487, with 63 TOUZI
artworks. TOUZI's verified Bilibili link remains in place; a profile portrait
and other accounts could not be verified, so the labelled artwork fallback
remains. No claim is made that the wider art collection is complete.

### Ullasseu section completion (Drive snapshot; not yet published)

Drive listing returned 62 root images, 22 under Other and 25 under Spectral
Soul Past Manhua, with no deeper folders. `manifest/ullaseu-inventory.json`
records the folder and source-ID snapshot; `ullaseu-pending.jsonl` records
metadata for the 89 sources not present before this pass. Of those, 88 were
imported initially after their staged bytes matched Drive size and MD5; both
WebP variants were decoded. This initially left one source unimported.
Identical bytes or names with distinct IDs are retained. All 89 verified
records are now in `ullaseu-verified.jsonl`.

The remaining source, `Star Constellation v2.jpeg` (ID
`1ogIfkE2lHm_RMynbVu9V0yka7yZ0LUJK`), was initially unavailable through the
connector (404) and the alternative page reader (HTTP 500); it was temporarily
linked as an external, unimported source. The user then supplied the original
as an attachment: its 6,871,091 bytes and MD5
`3b244c99b00f9a388e56d964397586c3` match Drive's metadata. Both WebP
derivatives were generated and decoded, and its 2,150 × 3,820 dimensions
match Drive. The artwork now has a normal gallery detail page with a source
link rather than a separate external-only entry.

All 109 enumerated Ullasseu IDs now reconcile with gallery records: 20
previously imported plus 89 verified in this pass. The overall catalogue
contains 576 records. Names remain private, public titles neutral, and
chapter/volume placement unassigned for the new items. Source files and
sharing permissions were not changed.

### 瑞光Pro source audit (Drive snapshot; no new imports)

Re-enumerated the complete folder tree: 100 root images; 40 direct images in
New style plus its nine-image child folder; and six images in Filler. Neither
leaf has further folders. `manifest/ruiguang-inventory.json` records each
folder's source IDs and links. All 155 distinct source IDs match the 155
existing artist records exactly; no artwork was added or removed in this
pass. This is a snapshot, not a guarantee against future Drive changes.

### diouer section completion (Drive snapshot; not yet published)

The source tree contained 15 root images and three leaf folders with 22, 26,
and 29 images respectively. `manifest/diouer-inventory.json` records all 92
source IDs and their folder structure; `manifest/diouer-source.jsonl` records
Drive names, MIME types, sizes, immediate parents and checksums for all 92.
Six images were previously catalogued. The remaining 86 originals matched
Drive size and MD5 before import; their 172 WebP derivatives were decoded.
The folders reuse names such as `file-1.webp`, so each folder's downloads
were checksum-verified and staged by source ID before the next folder was
downloaded. Files with different IDs but identical bytes were retained. No
new item was assigned a chapter or volume based on its filename or folder;
public titles are neutral and filenames are withheld. All 92 enumerated IDs
now match the artist's records, and the gallery contains 662 artworks total.
This is a snapshot, not a guarantee against later Drive changes. Source files
and sharing settings were not changed.

A search surfaced a third-party Pinterest attribution to a Douyin handle,
but no independently verified artist profile was found. Do not infer a social
account or profile portrait from that attribution alone; the labelled artwork
fallback remains in place.

### pakawad root batch (partial Drive snapshot)

The root held 33 images and seven child folders. The previously imported
Limitless illustration remains in place; the other 32 root images were
matched against their Drive-reported sizes and MD5 checksums, visually reviewed
as thumbnails, and imported as optimized WebP files. Source IDs, filenames,
checksums and dimensions are in `manifest/pakawad-root-batch.jsonl`. Public
titles are neutral, original filenames are withheld, and volume/chapter
placement is unassigned. Broad character/scene/legend categories are provisional;
no individual subject identity was added in this pass. Credit follows the
collection folder, not independent matching to an artist's original post.

The seven immediate subfolders were listed and contained 91 additional image
files (11, 12, 25, 9, 19, 8, and 7 respectively); they have not been imported.
They repeat filenames across folders, so future downloads must be staged by
source ID and checksum-verified before another folder is downloaded. The 春天
folder contained 79 direct images, of which only one was imported previously;
its remaining import is still pending. This is a snapshot, not a guarantee
against later Drive changes. No Drive content or sharing settings were changed.

### pakawad and 春天 completion (Drive snapshot)

Imported the remaining 91 pakawad files across the seven inventoried leaf
folders and 78 remaining 春天 root files together. The resulting totals are 124
pakawad and 79 春天 images. Drive-reported MD5 checksums were matched to every
new source file; 春天 source sizes were additionally checked against the earlier
inventory. Reused pakawad filenames were staged separately by folder and matched
by checksum, rather than by filename alone. The 169 records with Drive IDs,
parent folder IDs, names, sizes, checksums and dimensions are recorded in
`manifest/pakawad-chuntian-completion.jsonl`. The retained 33 pakawad root IDs
and one 春天 sample were verified in prior batches.

Contact sheets were reviewed; broad scene/character categories are provisional.
Sequence titles do not establish the identity of every person in each frame,
so the new records do not infer individual subjects. No chapter or volume was
assigned. The credit follows the collection folders, not independently matched
creator posts. Duplicate-looking versions with distinct Drive IDs were retained.
This completion refers to the enumerated Drive snapshot and does not guarantee
against subsequent changes. Source files and sharing settings were not changed.
