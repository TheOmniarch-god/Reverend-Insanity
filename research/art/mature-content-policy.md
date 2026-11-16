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

## How the gate works

- `mature: true` on a catalogue record is the only thing that gates a file.
  `matureBasis` is the private editorial reason and is stripped from public
  data by `scripts/build-gallery-data.cjs`.
- Nothing loads while the gate is shut. Cards render a placeholder tile, not a
  hidden image, so a withheld file costs no request and cannot be recovered
  from a thumbnail cache.
- Shut gate: the file is absent from the gallery home, Recent uploads, every
  category, artist, subject and volume page, artwork search
  (`GZR_MEDIA_SEARCH`), article art links, the artwork viewer and every
  count shown to a visitor.
- `/wiki/gallery-mature/` explains the gate and holds the opt-in. The opt-in is
  stored under one localStorage key, `ri-gallery-mature`. It is never sent,
  published, or attached to a record.
- Even with the gate open, each file still opens behind its own confirmation.
  That confirmation is held in memory only and is forgotten on reload.
- Turning the gate off re-hides files that were already confirmed in the
  current page load.

## Adding mature artwork

1. Review every file in the folder individually. Write down the reasoning.
2. Put the publishable ones in the inventory with content flag `mature`.
3. Put the rest in `manifest/excluded-artwork.json` with a verdict and reason.
4. Run `scripts/import-drive-batch.py stage`. Excluded bytes are refused at
   this step and named in the output; they are not silently skipped.
5. Run `build`. Check that the count printed by
   `scripts/build-gallery-data.cjs` matches what you expect to be gated.
6. `npm test`-equivalent: `tests/gallery.cjs` covers the gate with a synthetic
   fixture, and `tests/catalogue.cjs` fails the build if an excluded source ID
   reaches the catalogue.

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
