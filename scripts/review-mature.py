#!/usr/bin/env python3
"""Apply the per-image mature review to the catalogue.

The import set the mature flag from a *folder* label: an entire collection was
published behind the NSFW gate because the collection owner had marked that
folder adult. A folder is not a picture, and both collections turned out to mix
adult work with ordinary character studies -- so the gate has to be decided per
image, by looking at it.

The decisions live in `research/art/manifest/mature-review-2026-11-17.jsonl`,
one row per record with a verdict and the reason. This script is the only thing
that writes the flag:

  * `verdict: gated`     -> the record keeps `mature: true`
  * `verdict: ordinary`  -> `mature` is removed outright, not set to false. The
    public build fails closed if the flag is present and not `true`, and a
    reader-facing record should carry no trace of a withdrawn gate.

It also keeps the `contentWarnings` line honest: a record that is no longer
gated must not still say "mature content behind a gate".

Dry run by default; `--apply` writes the catalogue. Idempotent: the result is a
function of the manifest, not of the previous catalogue state.
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
DECISIONS = ROOT / 'research/art/manifest/mature-review-2026-11-17.jsonl'
LOG = ROOT / 'research/art/manifest/mature-review-applied.jsonl'

GATE_WARNING = 'mature content behind a gate'


def main(apply=False):
    catalogue = json.loads(CATALOGUE.read_text())
    files = {f['id']: f for f in catalogue['files']}

    decisions = [json.loads(line) for line in DECISIONS.read_text(
        encoding='utf-8').splitlines() if line.strip()]
    missing = [d['id'] for d in decisions if d['id'] not in files]
    if missing:
        raise SystemExit(f'review names records the catalogue does not hold: {missing[:5]}')

    changes = []
    for d in decisions:
        record = files[d['id']]
        gated = d['verdict'] == 'gated'
        was = record.get('mature') is True
        if was == gated:
            continue
        changes.append((d['id'], was, gated, d))

    print(f'{len(decisions)} reviewed records; {len(changes)} change')
    for cid, was, gated, d in changes[:15]:
        print(f"  {cid}: {'gated' if was else 'ordinary'} -> "
              f"{'gated' if gated else 'ordinary'}  ({d['note'][:60]})")

    if not apply:
        print('\ndry run: re-run with --apply to write the catalogue')
        return 0

    for cid, _, gated, d in changes:
        record = files[cid]
        if gated:
            record['mature'] = True
            record['matureBasis'] = f'visual review of the individual image; {d["note"]}'
            record['contentWarnings'] = [GATE_WARNING]
        else:
            for key in ('mature', 'matureBasis'):
                record.pop(key, None)
            record['contentWarnings'] = [
                w for w in record.get('contentWarnings', []) if w != GATE_WARNING]
        record['classificationEvidence'] = (
            f'visual review of the individual image for the mature gate; {d["note"]}')

    LOG.write_text(''.join(json.dumps({
        'id': cid, 'before': {'mature': was}, 'after': {'mature': gated},
        'note': d['note'],
    }, ensure_ascii=False) + '\n' for cid, was, gated, d in changes), encoding='utf-8')
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    still = sum(1 for f in catalogue['files'] if f.get('mature'))
    print(f'\ncatalogue written; {still} records behind the gate')
    return 0


if __name__ == '__main__':
    sys.exit(main(apply='--apply' in sys.argv[1:]))
