# Images: reference study and proposed architecture

Status: design proposal, not a published gallery. Twelve source images visually
reviewed so far; collection-wide classification remains incomplete.

## Reference inspection

Inspected the two supplied screenshots and fetched:
- https://tolkiengateway.net/wiki/Portal:Images (both text chunks)
- https://tolkiengateway.net/wiki/Category:Images_of_characters_in_The_Lord_of_the_Rings (first chunk)
- https://tolkiengateway.net/wiki/Category:Images_by_John_Howe (first chunk)
- https://tolkiengateway.net/wiki/File:John_Howe_-_A_Black_Rider.jpg (complete)
- https://tolkiengateway.net/wiki/Category:Images_from_The_Fellowship_of_the_Ring (complete)

This is a representative navigation-path study, not an exhaustive crawl or a
browser interaction/accessibility audit. Screenshots supply the visual evidence;
page extraction supplies the links and content structure.

Observed patterns:
- Hub separates featured artists, grouped subject categories, and recent uploads.
- Category pages use alphabetical subcategories, file counts and subject links.
- Artist category combines subcategories with a paginated thumbnail gallery.
- Book-related categories provide another route to the same images.
- A file page is the canonical record: full image, dimensions, credit/permission,
  history, usage and metadata. Uploader and artist are distinct.

Borrow the connected information architecture, not the portal namespace, green
palette, dense tiny text, file-name-first presentation or an entire MediaWiki stack.

## Existing site integration

Keep the existing `/wiki/images` entry and wiki shell. `index.html` already has
an Images index article and `js/app.js` has an empty images index list. Replace
that placeholder when a reviewed publication dataset is ready. No separate portal
navigation, unrelated app, or framework migration.

The exporter preserves existing static wiki pages, so changes to a shared article
or gallery must also account for `wiki/images/index.html` and deep-link exports.
Use one catalogue to generate gallery views; do not hand-maintain separate lists.

## Discovery layers

1. Images home: concise introduction, art-led editorial selection, search, subject
   directory, volume navigation, featured artists, recently published works.
2. Subject/artist/volume results: breadcrumbs, context, real counts, filters,
   paginated gallery, clear reset and empty states. Optional A–Z compact index
   for large subject directories rather than a wall of thumbnails.
3. Artwork detail: uncropped artwork, title, artist/source credit, collection
   attribution, source link, description, linked subjects, verified story placement,
   related versions/sets, permission status and technical information.
4. Article integration: a subject's article links to its gallery; artwork detail
   links back to the subject article. Reuse records, not copied captions.

Suggested subjects, provisional until broader review:
Characters; Gu; Gu Houses; Cultivation and killer moves; World and places;
Clans and sects; Beasts and other beings; Resources and objects; Events and scenes;
The Legends of Ren Zu. Promote subdivisions only when reviewed content supports them.

Formats are separate: illustration, comic, cover, map/diagram, study/design.
Style labels such as chibi are optional descriptive facets, not quality rankings.

## Volumes, chapters and spoilers

Store three distinct relationships:
- `depicts`: a scene/event placed in a verified volume/chapter.
- `cover_for`: artwork explicitly serving as a cover.
- `published_in`: an actual publication source, if documented.

A character appearing in a volume does not make every portrait of that character
an image of that volume. Do not infer chapter numbers from recognisable imagery
without verification. Store the reference and verification state with placement.
Use volume IDs and labels from the site's translation editorial record; do not
invent missing volume titles or boundaries.

Spoiler controls apply to thumbnails, captions, detail titles and search results,
not only the enlarged image. Unknown placement is not spoiler-safe. Filter counts
must describe the visible/eligible catalogue rather than leak hidden subjects.
Preference controls must be reversible and usable without hover.

## Catalogue model

Each artwork: stable ID, original filename, display title, original title where
known, artist ID(s), attribution evidence, source Drive file ID, source folder
path, source URL, collection credit (Kolev/KolevXD), visual description, subject
IDs, format, placements with evidence, spoiler state, creation-method evidence,
review state, permission state, publication date, and local derivative metadata.

Use `unknown`, not invented values. Folder attribution remains usable as supplied
by the owner but is distinguished from a legible signature or original artist URL.
AI labels require source evidence, not a visual guess. Collection tier stays
internal and does not power artist rankings.

Related records distinguish: alternate version, detail crop, page of sequential
set, and related work. A numbered filename is not enough to choose the relationship.
Count works, files and artists separately; two exports need not be two artworks.
Deduplication candidates are reviewed rather than deleted automatically.

## Visual direction

Use existing crimson/ink/parchment tokens and serif headings, including dark-theme
equivalents. Premium means legibility, coherent spacing, artwork fidelity and
fast interactions—not more decoration or an enormous hero above the catalogue.

- Desktop: balanced featured row; readable category panels; spacious gallery.
- Mobile: no horizontal page overflow, accessible filters, one/two-column cards
  as width permits, concise labels and visible attribution.
- Artwork thumbnails fit without cutting off signatures; portrait and comic
  formats need deliberate aspect-ratio handling. Full views are always uncropped.
- Use a consistent thumbnail canvas, not a masonry layout that scrambles keyboard
  reading order. Full long comics open in a dedicated scrollable reading view.
- Visible credit on each card; no hover-only essential controls.
- No auto-rotating carousel. Featured works remain stable until editorial change.
- Keyboard-operable viewer: labelled controls, focus management, Escape dismissal,
  return focus, zoom/full-image link, and reduced-motion support.

## Publication and implementation safeguards

Keep downloaded originals out of Git while reviewing. For publication, use local
optimized derivatives, not expiring Drive thumbnails or hotlinks. Preserve credit
marks, measure dimensions, use responsive sources, lazy-load below-fold images,
and avoid loading multi-megabyte comic originals in grid cards.

Only reviewed, approved records enter the public export. Research notes, tentative
classifications and permission records stay private unless deliberately published.
Rights/source information belongs on artwork pages; do not invent a licence.

Build/test sequence:
1. Broader visual review across artists and collection tiers; track exact coverage.
2. Finalize the data vocabulary and canonical volume/chapter reference.
3. Build the shared catalogue renderer in the existing shell with a small approved
   sample; implement search/filter/detail navigation and direct-link shells.
4. Validate mobile/dark mode, keyboard navigation, spoilers, image loading and
   local URLs. Compute counts from data, never hard-code promotional totals.
5. Expand in reviewed batches. Verify output excludes raw research and originals.

No live-site changes have been made as part of this reference study.

## Refinements from broader review

Keep content warnings independent of spoilers. Record source-labelled chapter
numbers separately from text-verified placement. Allow narrative illustrations
and fan reinterpretations to share character tags without implying both depict
canon events. Store artist signature spellings as attribution evidence/aliases.
For AI labels, distinguish collection labels from artist statements. See the
review log and reviewed-files.csv for exact coverage; this is not a complete
collection inventory or publication manifest.
