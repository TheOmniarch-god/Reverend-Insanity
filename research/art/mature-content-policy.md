# Mature content policy — Gallery

Private editorial record. Read this before importing anything from a source
folder that looks like it might contain adult material.

## Two different things, never to be confused

| Category | What it is | What happens to it |
| --- | --- | --- |
| **Mature** | Adult material: nudity, sexual content, adult themes involving adult-presenting figures. | Imported, flagged `mature`, reachable only through the gate at `/wiki/gallery-mature/`. |
| **Excluded** | Material that is not publishable at any label — most importantly sexualised depiction of minors or minor-coded characters. | Never staged, never converted, never catalogued, never routed. Recorded for audit in `manifest/excluded-artwork.json`. |

A maturity label is an access control, not a legality fix. Content in the
second row does not become publishable by putting a warning in front of it.

Do not infer either category from a folder name. `WARNING !!!` on a Drive
folder is the owner's label; it is not a review, and in the `artist-123` case
it covered three mild sketches and two files that had to be excluded outright.
Every file in a folio like that gets opened and looked at before it is listed.

## How the tier works

The collection owner's model: **it's all art, it stays in the gallery, it is
blurred, and tapping opens it.** That is what ships.

- `mature: true` on a catalogue record is the only thing that gates a file.
  `matureBasis` is the private editorial reason and is stripped from public
  data by `scripts/build-gallery-data.cjs`.
- A mature file appears where it belongs — its artist page, its category,
  Recent uploads, the NSFW page — as a blurred tile carrying an NSFW badge.
  It is not hidden away in a corner.
- The blur is a CSS `filter` over the real thumbnail, not a separate cover
  image. The tile keeps the artwork's own proportions, and there is no second,
  unblurred URL for a crawler to index.
- Tapping a blurred tile reveals it in place, for that page load only. It does
  not navigate, and the reveal is never written to storage.
- Artwork search (`GZR_MEDIA_SEARCH`) and article art links do not surface
  mature files, so a search result cannot open one. Those are the two surfaces
  where a blurred tile cannot be shown and a plain link would give the file
  away.
- `/wiki/gallery-mature/` explains the tier and holds one optional switch,
  stored under the single localStorage key `ri-gallery-mature`, which keeps the
  tier revealed in this browser instead of re-blurring on every visit. It is
  never sent, published, or attached to a record.
- Switching the tier off re-blurs immediately, including files already tapped
  in the current page load.

## Adding mature artwork

1. Review every file in the folder individually. Write down the reasoning.
2. Put the publishable ones in the inventory with content flag `mature`.
3. Put the rest in `manifest/excluded-artwork.json` with a verdict and reason.
4. Run `scripts/import-drive-batch.py stage`. Excluded bytes are refused at
   this step and named in the output; they are not silently skipped.
5. Run `build`. Check the count printed by
   `scripts/build-gallery-data.cjs` matches what you expect to be gated.
6. `tests/gallery.cjs` covers blurred listing, tap-to-open, no navigation, no
   stored reveal, and re-blur on switch-off. `tests/catalogue.cjs` fails the
   build if an excluded source ID reaches the catalogue.

## Where this came from

`artist-123` (少爷佳), `WARNING !!!` folder, reviewed 2026-11-15:

- `corruption.jpg`, `corruption 2.jpg` — clothed maid sketches, mild.
- `corruption 3.jpg` — bikini maid with cat ears and tail.
- All three gated, not excluded.
- `corruption 4 (p1).jpg`, `corruption 4 (p2).jpg` — childlike-presenting
  figure in underwear with visible nipples, bodily fluid, sexualised
  expression and a sex toy. **Excluded permanently.** See
  `manifest/excluded-artwork.json`.

The same review found that the folder is not one artist's work: `Great Love 6`
is watermarked `私人稿件 — 燃海`, a private commission by 燃海 sitting inside
少爷佳's folder. That attribution is recorded per image via
`SIGNATURE_CREDITS` in the importer and surfaces as the credit on the artwork,
because a folder name is not attribution.
