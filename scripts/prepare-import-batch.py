#!/usr/bin/env python3
"""Turn the captured per-artist inventories into one ordered import plan.

The inventories in research/art/manifest/import-inventory-2026-11-16-artist-*.tsv
are one file per collection, 5 columns. scripts/import-drive-batch.py wants a
single 6-column file (sourceId, name, artistId, folderKey, md5, size) plus a
folder-key -> Drive folder id map.

This emits both, from the queue manifest so folder ids are never retyped:

  research/art/manifest/import-plan-2026-11-16.tsv
  research/art/manifest/import-folders-2026-11-16.json

Rows already in the catalogue are dropped (re-importing them would duplicate
published art) and rows in the exclusion record are dropped (refused at any
label). Everything else is kept, ordered so the generated titles are stable: by
artist, then folder, then the number in the filename where there is one.

Private editorial tooling; never published by scripts/export-pages.cjs.

  python3 scripts/prepare-import-batch.py            # write the plan
  python3 scripts/prepare-import-batch.py --report   # summarise only
"""
import collections
import glob
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QUEUE = ROOT / 'research/art/manifest/queue-folder-resolution-2026-11-15.json'
CATALOGUE = ROOT / 'research/art/catalogue.json'
EXCLUDED = ROOT / 'research/art/manifest/excluded-artwork.json'
PATTERN = 'research/art/manifest/import-inventory-2026-11-16-artist-*.tsv'
PLAN = ROOT / 'research/art/manifest/import-plan-2026-11-16.tsv'
FOLDERS = ROOT / 'research/art/manifest/import-folders-2026-11-16.json'

# Folders whose files are published behind the mature gate. Set from the earlier
# per-file review of those two collections, not inferred from a folder name.
MATURE_FOLDER_KEYS = {'114r', '114c', '114o', '123r', '123c', '123s', '123w'}


def read_inventory(path):
    rows, folders = [], {}
    for line in path.read_text().splitlines():
        if not line.strip():
            continue
        if line.startswith('# folders:'):
            for part in line[len('# folders:'):].split(';'):
                part = part.strip()
                if not part:
                    continue
                key, _, rest = part.partition('=')
                folders[key.strip()] = rest.rsplit(' (', 1)[0].strip()
            continue
        if line.startswith('#'):
            continue
        source_id, md5, size, folder, name = line.split('\t')
        rows.append({'sourceId': source_id, 'md5': md5, 'size': int(size),
                     'folderKey': folder, 'name': name})
    return rows, folders


def natural_key(name):
    """Sort 'Tao Zhu Life (p2)' before '(p10)', and keep plain names first."""
    return [int(part) if part.isdigit() else part.lower()
            for part in re.split(r'(\d+)', name)]


def main():
    queue = json.loads(QUEUE.read_text())
    catalogue = json.loads(CATALOGUE.read_text())
    live = {f.get('sourceId') for f in catalogue['files']}
    refused = {f['md5'] for f in json.loads(EXCLUDED.read_text())['files']
               if f.get('verdict') == 'excluded'}

    by_artist = {a['artistId']: a for a in queue['artists']}
    folder_ids = {}
    plan = []
    totals = collections.Counter()

    for path in sorted(glob.glob(str(ROOT / PATTERN))):
        artist_id = re.search(r'artist-\d+', path).group(0)
        artist = by_artist[artist_id]
        rows, folders = read_inventory(Path(path))
        for key, name in folders.items():
            if name == 'root':
                folder_ids[key] = artist['folderId']
                continue
            child = next((c for c in artist.get('children', [])
                          if c['name'] == name), None)
            if child is None:
                raise SystemExit('%s: folder %r is not in the queue manifest'
                                 % (artist_id, name))
            folder_ids[key] = child['id']
        rows.sort(key=lambda r: (r['folderKey'] != artist_id.split('-')[1] + 'r',
                                 r['folderKey'], natural_key(r['name'])))
        for row in rows:
            if row['sourceId'] in live:
                totals['already live'] += 1
                continue
            if row['md5'] in refused:
                totals['excluded'] += 1
                continue
            plan.append(dict(row, artist=artist_id))
            totals['to download'] += 1

    # A Drive id may only appear once in the plan, whatever folder it came from.
    seen = collections.Counter(r['sourceId'] for r in plan)
    repeats = [k for k, v in seen.items() if v > 1]
    if repeats:
        raise SystemExit('Drive id appears twice in the plan: %s' % repeats[0])

    missing = {r['folderKey'] for r in plan} - set(folder_ids)
    if missing:
        raise SystemExit('no folder id for %s' % ', '.join(sorted(missing)))

    if '--report' in sys.argv:
        print('plan would contain %d files, %.1f MB'
              % (len(plan), sum(r['size'] for r in plan) / 1e6))
        for artist, count in sorted(collections.Counter(r['artist'] for r in plan).items()):
            print('  %s %3d' % (artist, count))
        print('skipped:', dict(totals))
        return 0

    PLAN.write_text('# sourceId\tname\tartistId\tfolderKey\tmd5\tsize\n' + ''.join(
        '%s\t%s\t%s\t%s\t%s\t%d\n' % (r['sourceId'], r['name'], r['artist'],
                                      r['folderKey'], r['md5'], r['size'])
        for r in plan))
    FOLDERS.write_text(json.dumps({
        'folders': folder_ids,
        'matureFolderKeys': sorted(MATURE_FOLDER_KEYS & set(folder_ids)),
        'note': 'Generated by scripts/prepare-import-batch.py from the queue '
                'manifest and the 2026-11-16 inventories. Private editorial '
                'record; never published.',
    }, ensure_ascii=False, indent=2) + '\n')
    print('wrote %s: %d files, %.1f MB' % (PLAN.name, len(plan),
                                          sum(r['size'] for r in plan) / 1e6))
    print('wrote %s: %d folder keys, %d mature'
          % (FOLDERS.name, len(folder_ids), len(MATURE_FOLDER_KEYS & set(folder_ids))))
    print('skipped:', dict(totals))
    return 0


if __name__ == '__main__':
    sys.exit(main())
