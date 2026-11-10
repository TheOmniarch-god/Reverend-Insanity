# Images foundation implementation

The existing `/wiki/images` view now uses `js/gallery.js` within the shared wiki
shell. It derives 11 unique image-file records from existing article assets,
deduplicating exact asset paths and retaining all related article links. These
are existing published files, not the twelve Drive images in the research log.
No Drive originals, expiring thumbnails or unreviewed source files are published.

Implemented: search, subject and artist filters, unassigned-volume browsing,
counts derived from data, reset/empty state, explicit spoiler reveal, uncropped
thumbnails, full-image dialog with native focus trapping/Escape, return focus,
artist credit, related article links, responsive layout and shared theme tokens.

All source records default to work `reverend-insanity`, unknown creation method
and unassigned volumes. There is intentionally no inferred volume assignment,
AI grouping without evidence, artist biography or future-book navigation. The
volume selector currently has only All placements / Not yet assigned. Other
volume collections and reviewed AI-labelled records will be added with evidence.
This is a working foundation, not the complete proposed collection architecture.

Research remains outside the export allowlist. Original credits are inherited
from article metadata; no artwork licence is implied by the viewer. The story
ledger, chapter counts and translation-driven article expansion are unchanged.

Validation:

```sh
node --check js/gallery.js
node --check js/app.js
node scripts/export-pages.cjs --custom-domain
python3 scripts/check-pages.py
# Install test-only dependencies outside the source checkout:
npm install --prefix /tmp/ri-gallery-test jsdom --no-audit --no-fund
NODE_PATH=/tmp/ri-gallery-test/node_modules node tests/gallery.cjs
```

DOM tests cover unique asset paths, existing files, hidden images by default,
reveal/re-hide, empty search, reset, artist selection, current volume state,
viewer close and returned focus. Native browser dialog behaviour and mobile/dark
visual appearance still need browser review; jsdom is not a visual audit.

## Temporary public preview

`Publish gallery preview` manually publishes only `/previews/gallery/` in the
public repository. It shares the production publishing concurrency lock, never
syncs over the root, never writes CNAME, and includes noindex/nofollow/noarchive
on every HTML page. Noindex is not access control: preview files are public.
Normal publishing preserves `/previews/`. Remove the gallery subdirectory from
the public repository when the preview is retired.

Build with `node scripts/export-pages.cjs`, then
`node scripts/export-gallery-preview.cjs`. Local browser validation covered
prefix routing, 11 cards, related article navigation and reload, noindex, local
resource responses, and horizontal overflow at 390px. Production publishing
remains a separate manual operation; merging source does not publish to root.
