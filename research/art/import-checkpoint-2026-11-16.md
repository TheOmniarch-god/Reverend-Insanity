# Import checkpoint — queue inventory complete (2026-11-16)

Where the Drive artwork import stands, and exactly what the next session can
pick up without re-reading this repository.

## Done

- **All 974 eligible source files across 15 collections have a per-file
  inventory**: Drive id, MD5, byte size, folder and filename, one TSV per
  artist in `research/art/manifest/import-inventory-2026-11-16-artist-*.tsv`.
  Each file declares its own `# folders:` key → folder-name mapping.
- `scripts/verify-import-inventory.py` passes and is negative-tested (a dropped
  row, a duplicated Drive id and a removed exclusion each make it fail).
- `research/art/manifest/staging-defects-2026-11-16.json` records the defects
  the inventory exposed; the verifier checks all 28 claims against the rows.
- 118 files are published, 2 are excluded by policy, 854 are staging-ready.

## Not done, and why

The 854 staging-ready originals have **not been downloaded**. This sandbox has
no network route to `drive.google.com` (`curl` returns `000`); only
`registry.npmjs.org`, `pypi.org`, `github.com` and `codeload.github.com` resolve.
The Drive connector reads metadata, not bytes. Downloading, re-checksumming,
reviewing and building derivatives needs a session that can reach Drive.

## The next action, precisely

1. Download the 854 rows that are neither in `catalogue.json` nor excluded.
   **Key on Drive id.** 20 filenames are reused inside a single artist (root vs
   child folder) with different MD5s and sizes; resolving by name will fetch or
   overwrite the wrong picture. Keep the source folder in the staged path.
2. Re-checksum and compare to the inventory MD5. Any mismatch means the Drive
   file changed after 2026-11-16; re-list that folder rather than importing.
3. Normalise whitespace in 8 filenames (list in the defect report). Normalising
   introduces no new collision.
4. Import artist-106's `Fang Yuan Blood Skull Gu (p4).jpg` **once**: it exists as
   two Drive files with the same MD5 (`14789dab…`). Record the second id as an
   alias; do not publish two records.
5. Impression-review artist-114 and artist-123 in full before publishing either;
   both carry an explicit or mature register. Check artist-120's four sub-10 KB
   chibi files for whether they are real pictures or thumbnails.
6. Re-run `python3 scripts/verify-import-inventory.py`, then the export and the
   three test suites, then the private-field and excluded-artwork scans.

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

## Prime duplicate candidates for the next review pass

Not yet reviewed by image: artist-121's `Great Love and Bai Ning Bing (p1)/(p2)`
(359,638 / 359,603 bytes) and `Hei Tu (Fang Yuan) and Bai Ning Bing (p1)/(p2)`
(208,321 / 208,318 bytes). Different MD5s, so not copies — but the closest size
pairs in the queue. Use `scripts/review-duplicates.py`, never `compare -metric`.
