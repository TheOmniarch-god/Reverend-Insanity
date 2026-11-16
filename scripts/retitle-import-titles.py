#!/usr/bin/env python3
"""Re-derive the display titles of imported artwork from a single rule.

An earlier pass qualified titles per artist only, so a name reused by two
collections (a character portrait several collectors kept) produced two
published pages claiming the same subject. The rule now lives in one place,
`title_bases()` in scripts/import-drive-batch.py, and this script reapplies it
to the records already in the catalogue without converting any image again.

  python3 scripts/retitle-import-titles.py            # report only
  python3 scripts/retitle-import-titles.py --apply    # write the changes

Only the `title` field of records whose source is in the import plan is
touched; nothing is renamed, retitled by hand, or re-categorised.
"""
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'


def load_importer():
    spec = importlib.util.spec_from_file_location(
        'import_drive_batch', ROOT / 'scripts/import-drive-batch.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main(apply=False):
    importer = load_importer()
    rows = importer.read_inventory()
    bases = importer.title_bases(rows)
    catalogue = json.loads(CATALOGUE.read_text())
    by_source = {f['sourceId']: f for f in catalogue['files']}
    changed = []
    for row in rows:
        record = by_source.get(row['id'])
        if record is None:
            continue
        new = bases[row['id']]
        if record['title'] != new:
            changed.append((record['id'], record['title'], new))
            record['title'] = new
    for aid, old, new in changed:
        print(f'{aid}: {old!r} -> {new!r}')
    print(f'{len(changed)} titles corrected across {len(rows)} imported sources')
    if changed and apply:
        CATALOGUE.write_text(json.dumps(catalogue, indent=2) + '\n')
        print('catalogue written')
    elif changed:
        print('dry run: re-run with --apply to write')


if __name__ == '__main__':
    main(apply='--apply' in sys.argv[1:])
