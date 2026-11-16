# Import checkpoint — the 854-file import is complete (2026-11-16)

Where the Drive artwork import stands, and exactly what a later session can
check without repeating the work.

## Done

- **All 974 eligible source files across 15 collections have a per-file
  inventory**: Drive id, MD5, byte size, folder and filename, one TSV per
  artist in `research/art/manifest/import-inventory-2026-11-16-artist-*.tsv`.
  Each file declares its own `# folders:` key → folder-name mapping.
- `scripts/verify-import-inventory.py` passes, including a byte check of every
  staged original against its recorded MD5 and size.
- `research/art/manifest/staging-defects-2026-11-16.json` records the defects
  the inventory exposed; the verifier checks all 28 claims against the rows.
- **All 854 staging-ready originals were downloaded by Drive id, one connector
  call each, and settled by MD5 and size** (`scripts/settle-downloads.py`
  → `settled N/N`, no mismatch in 854 files). The plan is exhausted.
- `scripts/import-drive-batch.py build` converted them: 853 catalogue records
  and one alias, 434 MB of originals reduced to 156 MB of published
  derivatives (full size 129.8 MB, thumbnails 26.7 MB).
- Final state, from the verifier: **971 of 974 files published, 2 excluded by
  policy, 1 recorded as an alias**; 0 waiting to be staged.
- `scripts/review-duplicates.py` reviewed 350 near-variant pairs across the
  whole catalogue: 13 same image (12 identity groups), 57 same picture in a
  different rendering, 35 visible variants, 245 different pictures. Both
  groups are visible in the gallery now (a "copies" note and a link to the
  other rendering), and no record was merged.
- Image review of the three collections flagged in step 5 was done on contact
  sheets of every imported file (artist-114: 68, artist-123: 94, artist-120:
  38). Nothing was found that changes a maturity label or requires a second
  refusal. The one visible item worth recording: artist-123's 123w folder is
  the mature register that already supplied the two refused `corruption 4`
  files; the imported `corruption` files from 123c are behind the gate.

## What is deliberately not done

- 165 records sit behind the NSFW gate: 162 from the seven mature folder keys
  and the 3 reviewed earlier. The blur is 2.5px, unchanged.
- Titles are the source filename stem, disambiguated by folder key where two
  collections reuse a name. No title, subject, creator or rights conclusion is
  invented; `classificationEvidence` still says individual review is pending.
- The originals live only in `.cache/art-import-staging/google_drive/`
  (gitignored). A fresh sandbox will not have them; the catalogue, the
  derivatives and the reconciliation log are the durable record.

## How to re-verify this without redoing it

1. `python3 scripts/verify-import-inventory.py` — must print
   `971 of 974 files published, 2 excluded by policy, 1 recorded as an alias`,
   and (where the staging area exists) a byte match for all 854 originals.
2. `node scripts/build-gallery-data.cjs`, `node scripts/export-pages.cjs`,
   then `python3 scripts/check-pages.py`, `node tests/catalogue.cjs`,
   `NODE_PATH=/tmp/ri-gallery-test/node_modules node tests/gallery.cjs`.
3. Private-field and refusal scans are inside `check-pages.py` and the
   catalogue test: `exactDerivativeAliasOf`, `aliasEvidence`,
   `originalFilename`, `matureBasis` and the rest must not appear in
   `js/gallery-data.js`, and `corruption 4 (p1)/(p2)` must appear nowhere.
4. The per-file evidence is `import-reconciliation-2026-11-15.jsonl` (one row
   per source id: md5, size, dimensions, artwork id, status) plus
   `duplicate-review-2026-11-16.jsonl` and `image-identity-groups-2026-11-16.json`.

If a Drive file is ever re-downloaded: key on Drive id, compare its MD5 to the
plan, and file it as `<staging>/<Drive id><ext>`. Never resolve a file by name;
20 names are reused inside a single artist.

## Standing rules that the inventory is easy to get wrong against

- **Only `corruption 4 (p1)` and `(p2)` are excluded**, by MD5
  `68efd21ce499e214baaa970728e3167a` / `53134a697b4f623aab96fd1ed42e355c`.
  `corruption`, `corruption 2` and `corruption 3` are **already published behind
  the mature gate** and must not be removed or re-gated. The old queue
  `nextAction` said to exclude all five; that was wrong and is fixed.
- Adult artwork stays in the grid as a **2.5px** blurred thumbnail that opens on
  tap. No red. Title reads exactly `NSFW`.
- Credit from a visible signature overrides folder credit; never infer credit
  from a folder name, and never author a title or subject the source does not
  carry. artist-122's `“Call of the Ancient.”` keeps its curly quotes and
  trailing stop.
- Private editorial fields never enter `js/gallery-data.js`:
  `matureBasis`, `creatorCreditBasis`, `originalFilename`,
  `hideOriginalFilename`, `folderResolution`, `exactDerivativeAliasOf`,
  `aliasEvidence`.
- `dist/` is gitignored — re-run `node scripts/export-pages.cjs` before any audit.

## Duplicate review

Done for the whole catalogue by `scripts/review-duplicates.py`, not by eye:
350 candidates, 13 same image (12 identity groups), 57 same picture in another
rendering, 35 visible variants, 245 different pictures. Verdicts are on the
published WebP derivatives; nothing is merged, renamed or deleted. Never use
`compare -metric RMSE`/`NCC` for this — the script's own thresholds are stated
in `duplicate-review-2026-11-16.jsonl` so a later reviewer can disagree with the
line rather than reverse-engineer it.
