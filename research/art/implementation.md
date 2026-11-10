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
