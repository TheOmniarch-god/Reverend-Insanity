# Matching new images against the catalogue

How to tell whether an image we have never seen is already on the site, without
opening thousands of contact sheets.

## What exists now

`scripts/artwork-signatures.py` fingerprints all 2,538 published records from
their thumbnail derivatives (`manifest/artwork-signatures.json`, 2 MB) and can
check any candidate file against them.

```bash
python3 scripts/artwork-signatures.py scan ~/discord-export   # bulk: whole folder
python3 scripts/artwork-signatures.py check image.png         # one or a few files
python3 scripts/artwork-signatures.py report                  # catalogue self-audit
python3 scripts/artwork-signatures.py build                   # rebuild fingerprints
```

`scan` writes `manifest/external-match-report.tsv`: one row per candidate file
with a verdict, the distance, and the catalogue record it matched. It never
imports, renames or deletes anything — the table is evidence for a reviewer.

## What the verdicts mean

Calibrated against the 350 pairs in `duplicate-review-2026-11-16.jsonl`, where a
reviewer had already recorded a verdict:

| verdict | rule | measured |
|---|---|---|
| `HIGH` | dhash ≤ 4/256 and tone correlation ≥ .97 | 2/245 distinct pictures wrongly flagged; 60/70 same pictures caught |
| `LOOK` | dhash ≤ 8/256 and tone correlation ≥ .97 | 23/245 flagged; 67/70 same pictures caught |
| `different` | neither | 3/70 same pictures missed |

`tests/artwork-signatures.py` replays those verdicts and fails if a threshold
change makes the tool loose (false `HIGH` > 2) or useless (same pictures found
< 65). Run it after touching any threshold.

## Known limits — read before trusting a `different`

- **Not crop-invariant.** A repost cropped to a different region shifts the
  sample grid and reads as new: a 90% crop scored 83 bits against 2 for a plain
  re-encode. Crops are common in reposts. If a file looks suspicious, crop the
  candidate and check again.
- **Mirrored images read as different.** Not mitigated.
- **`same artwork, visible variant` is not a duplicate.** Those 35 reviewed pairs
  are distinct recrops and recolours that belong on the site as their own
  records. 7 of them land in `HIGH`, so a `HIGH` verdict means "the same
  picture is here", and a reviewer still decides whether the second file is a
  variant worth keeping.
- It compares **published derivatives**, not Drive originals, so it answers "is
  this already on the site", not "is this already in the Drive queue".

## The Discord question

A 5,000-image server cannot be read by this agent: there is no Discord connector
(GitHub and Google Drive only) and no general internet egress. So the work
splits cleanly:

1. **Someone exports the images** — Discord attachments are only reachable from
   inside the server. Save them to a folder, any filenames.
2. **`scan` that folder.** A few thousand images take a couple of minutes.
3. **Review the `LOOK` rows**, and spot-check `different` rows that look familiar
   by cropping and re-checking.
4. **Only then import** through the existing pipeline, which needs a Drive id and
   an MD5 per file (`scripts/import-drive-batch.py`). Anything the scan calls
   `HIGH` should be dropped before that step rather than imported and reconciled
   later.

Two things to settle before any of that, which are policy rather than tooling:

- **Permission.** The import rules already say "respect source restrictions and
  do not assume permission to republish additional artworks"
  (`500-match-investigation.md`). A fan server's uploads are not first-party
  posts; most are reposts of artists whose work is already here. Adding 5,000
  unattributed reposts to a public gallery is a different proposition from
  importing an artist's own Drive folder.
- **Value.** The gallery already publishes 2,538 records covering 228 artists.
  The unsolved art problem is not volume — it is that 84 records still carry
  placeholder titles and 862 have no creator-post match. More images do not fix
  either.
