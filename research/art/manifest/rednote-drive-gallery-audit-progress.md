# Rednote Drive archive vs published gallery — reconciliation status

**Review pass:** 2026-12-02  
**Status:** inventory and staged-file identity checks are complete; the visually confirmed duplicate leads and obvious derivative relationships are recorded. The remaining unrepresented/related works are **not** import recommendations: attribution, publication permission, and a few set/variant choices remain open. The ledger filename retains its original `2026-11-16` identifier for continuity; all 75 row-level `reviewDate` values now reflect the 2026-12-02 reconciliation.

## Scope and inventory

- Drive folder: [`1m66kYPt9UoQqwXPjNCWnMzFHs09tD9i8`](https://drive.google.com/drive/folders/1m66kYPt9UoQqwXPjNCWnMzFHs09tD9i8)
- Drive catalog: [`12e9AUURdFPjVNHY7PqGdkaWAmFD7rngJ`](https://drive.google.com/file/d/12e9AUURdFPjVNHY7PqGdkaWAmFD7rngJ/view). The local catalog copy lists 69 posts and declares 123 images.
- A complete parent-scoped Drive listing returned **127 items**: 126 images (125 JPEG + 1 PNG) and the catalog. Three images are not represented in the 69-row catalog: two files from post #70 and one from post #71. Post #70 is `6afe66ce000000002b03affe` (two same-composition monochrome/color-calligraphy stages); post #71 is `6aca342f0000000015016bf2` (one image).
- The catalog's image total includes post #21's merged panorama (`5 orig + 1 merged full`); a naïve parser that reads only the first number reports 122 instead of 123.
- The local `google_drive/` staging directory has **75 images**, covering all files for posts #32–71: 4 are already recorded as imported-new in `rednote-user-submission-import.jsonl`, and 71 were screened in this pass. The other **51** images are posts #1–31; those were handled in the earlier `rednote-import-2026-11-duplicate-audit.md` pass (29 repost/redundant files, 22 distinct files retained). Those 51 were not downloaded or re-IDed in this continuation.
- Current catalogue query: 4,588 artwork records and 26 Rednote-source records across 19 post IDs. This count is provenance metadata, not a claim that each archived image is a separate work.

## Staged-file identity reconciliation

- A complete current parent-scoped Drive listing was paginated at 25 items per call: five pages of 25 and a final page of 2 (127 total items: 126 images plus the catalog). I checked all 75 audit rows against the Drive metadata: each `source.driveFileId` resolves to the exact staged `source.filename` as Drive's `name`, and each ledger `source.md5` equals Drive's `md5Checksum`. All 75 IDs are unique and in the folder; no name, ID, or checksum mismatches were found.
- The independent folder-scoped search using the 37 timestamp prefixes from the 71-file signature scan returned 71 files and no next-page token. Each basename matched one staged filename, all 71 Drive IDs were unique, and **all 71 staged MD5s matched Drive's `md5Checksum`**. The four earlier imported files were separately verified against their recorded Drive IDs, folder parent, and MD5s.
- The ledger initially carried `reviewDate: 2026-11-16`; because this reconciliation was completed on 2026-12-02, I corrected the `reviewDate` on all 75 ledger rows to `2026-12-02`. The file-level source, post, checksum, screening, disposition, and attribution caveat are in [`rednote-drive-gallery-audit-2026-11-16.jsonl`](rednote-drive-gallery-audit-2026-11-16.jsonl). The four `already-imported` rows preserve their existing import facts; `rednote-user-submission-import.jsonl` was not edited.

## Review result for 71 unimported staged images

The updated signature screen compared 71 staged images with 4,588 catalogue records and returned **26 HIGH, 3 LOOK, and 42 different/no-near-hit** results. All 29 HIGH/LOOK nearest-record leads were visually checked in the side-by-side sheets and confirmed as the same existing gallery images. The lead tier is only a triage signal; the decision comes from the visual comparison.

- **29 exact gallery matches:** record as `duplicate-confirmed`; do not create another gallery record. Examples include posts #32, #33, #46–#51, #55–#58, #60–#61, #64–#69, and #71. The complete incoming-file-to-gallery-ID pairs are in the JSONL ledger.
- **18 related derivative/process/component files:** 13 detail crops, 4 Procreate/editor views, and one transparent character cutout. They belong to posts whose full image already matches a gallery record (#33, #44–#49, #57, #64); they are not separate finished works for import.
- **24 files remain unassigned to an existing gallery record or remain a related-variant set.** “No close match” is not an exhaustive manual search of every gallery image and is not a declaration of unique authorship. These are held without an import recommendation:
  - #34: relay bonus image; contributor/artist attribution unresolved.
  - #38, #39, #54, #63: no close fingerprint match; additional exhaustive comparison and source/permission review remain open. The `怜缚雪` signature on #63 is only recorded as on-image evidence.
  - #40: red/green butterfly color variants of one composition; the visible `Sample / 禁止盗用 LRyoma` mark is a rights caution.
  - #41: 4:3 cover and wide video frame are alternate framings of one Duke Long video artwork, not two independent works.
  - #42: commission showcase sheet is marked `Sample / For Display Only / 保存禁止`; do not recommend publication.
  - #43: commission/showcase context; the uploader is not assumed to be the artist and permission is not established.
  - #52: stacked diptych plus its two standalone panels; keep as one linked panel set and defer file selection.
  - #53 image 2: neon recolouring related to existing gallery parts `art-b6597cc557031831` and `art-e12a92965bae422a`, but not an exact duplicate; no separate-variant import decision.
  - #59: WIP/final-stage pair for one work, not two independent pieces; source notes prohibit AI use and unauthorized edits.
  - #62: two compositions with color/grayscale variants and a diptych relationship; no close match, and the set should remain grouped pending a retention decision.
  - #70: monochrome sketch and colored/calligraphy version of one composition; likely stages/variants, not two unrelated works. The nearest fingerprint candidates are unrelated; full gallery review and treatment remain open.

The six nearest-gallery sheets for no-hit rows were triage only, not an exhaustive comparison. No artist identity, license, or permission is inferred from a source/uploader account, visual resemblance, watermark, or signature. In particular, do not credit a birthday-relay organizer as the artist by default.

## Accounting snapshot

| Archive segment | Files | Finding |
|---|---:|---|
| Posts #1–31, covered by the prior duplicate audit | 51 | 29 repost/crop/derivative files; 22 distinct files retained in the gallery. |
| Posts #32–71 already imported | 4 | Existing imported-new rows from #35–37; unchanged. |
| Posts #32–71 visually confirmed exact gallery matches | 29 | No duplicate gallery records created. |
| Posts #32–71 redundant crops/process/component files | 18 | No separate artwork records recommended. |
| Posts #32–71 unresolved/related-variant files | 24 | Held; no import recommendation or rights conclusion. |
| **Drive image total** | **126** | 51 + 4 + 29 + 18 + 24. |

## Files changed and next step

Only this progress report and the new file-level audit ledger were written. No catalogue/artwork record, import manifest, signature file, website asset, or Google Drive file was changed; no artwork was imported, deleted, merged, or credited to a new artist.

Next decisions, if publication is intended: resolve contributor attribution for #34; respect the explicit display-only restriction on #42; obtain commission/creator permission clarity for #43 and other commission/showcase material; decide whether to retain any related variant sets (#40, #52, #53, #59, #62, #70); and run exhaustive gallery comparison only for the remaining no-hit images that are otherwise cleared for consideration. Keep the 51 posts #1–31 anchored to the earlier duplicate-audit report rather than restaging them without a new need.

## Verification update (2026-11-16)

- **Targeted live Drive check.** A Drive query scoped to folder `1m66kYPt9UoQqwXPjNCWnMzFHs09tD9i8` returned 22 image records for the 2026-02 to 2026-10 files not covered by the ledger or cache. Their IDs, names, MD5s and sizes match the local staged bytes (`.cache/rednote-review/drive-refresh-22.tsv`). This is not a full folder re-listing; the full paged listing still needs to be re-saved.
- **Drive-ID discrepancy resolved.** The cached row for MD5 `5954e238bd893f2f3a0b8d064dbc48d7` (2026-11-11 `…_5.jpeg`) had a typo in its ID. Live Drive returns `1CnLXIGCQjcUl8UO1kVrVs-Em0v-gMWPe` with that MD5, which matches the ledger. The cache file now carries the corrected ID. No checksum conflict remains.
- **Coverage.** All 126 staged images are accounted for once by the union of the 75-row ledger, the 51-row cache (22 overlapping ledger rows) and the 22-row targeted check. The ledger, cache and targeted rows have no MD5/name conflicts with local files.
- **OCR (RapidOCR, local only).** Six staged files were read for visible text. Two `2026-11-30_09.32.15` files carry repeated "private manuscripts are prohibited from being stolen for display only" watermarks and a "commission" marker. Two `2026-12-02_09.40.10` files carry "LRyoma" and "禁止盗用" marks. One `2026-11-29_06.33.09` file shows only a few stray characters. OCR text is evidence for the rights and attribution review only; it does not establish authorship or permission. These files are not in the 75-row ledger, and their post numbers are not yet assigned.
- **Date anomaly.** Some staged filenames are dated after today (2026-11-30, 2026-12-02). Confirm their Drive date metadata before relying on them.

No files were imported, published, or credited to a new artist. Unresolved items remain held.

## Publication update (2026-12-02)

- **Published 22 Rednote images that had no duplicate in the gallery** (`scripts/import-rednote-remaining.py`; manifest `research/art/manifest/rednote-remaining-publish-2026-12.jsonl`). These are posts #34, #38, #39, #40, #41, #52, #53, #54, #59, #62, #63 and #70. Each has a WebP and thumbnail under `assets/collection/`.
- **Held, not published:** post #42 (the image is marked "for display only, saving prohibited") and post #43 (commission; permission not established). Both need the artist's or commissioner's permission first.
- **Attribution:** each Rednote account is recorded as provenance only. Where a Rednote account has the same name as a Drive-folder artist, the posts are filed under a separate "(Rednote)" artist, because the folder listings are enumerated and must reconcile exactly. Subjects come from the post titles, not from visual identification.
- **Totals:** 4,610 gallery images (was 4,588), 278 artist records (was 268). `tests/site-metrics.cjs` is updated to match.

## Withdrawals (2026-12-02)

- Withdrawn from the published set: ryoma post #40 image 2 (the same painting as image 1 in another colour; image 1 is kept), and post #59 image 1 (the work-in-progress portrait; the finished landscape, image 2, is kept). Both are marked `withdrawn` in `rednote-remaining-publish-2026-12.jsonl`. The gallery now has 4,608 images.
