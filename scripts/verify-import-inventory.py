#!/usr/bin/env python3
"""Check a captured Drive inventory against the queue manifest.

The import pipeline cannot start without knowing, per source file, its Drive
id, checksum and size, and without matching those against the expected counts.
This reads the inventory TSVs captured through the Drive connector, reconciles
them with research/art/manifest/queue-folder-resolution-2026-11-15.json, and
reports what is covered and what is still missing.

It proves the inventory is complete and internally consistent. It cannot prove
the files are importable: the originals still have to be downloaded through a
route that can reach Drive, checksummed again, and reviewed.

Private editorial tooling; never published by scripts/export-pages.cjs.

  python3 scripts/verify-import-inventory.py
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
PATTERN = 'research/art/manifest/import-inventory-2026-11-16-artist-*.tsv'


def read_inventory(path):
    rows = []
    for line in path.read_text().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) != 5:
            raise SystemExit('%s: malformed row: %r' % (path.name, line[:80]))
        source_id, md5, size, folder, name = parts
        if not re.fullmatch(r'[A-Za-z0-9_-]{20,}', source_id):
            raise SystemExit('%s: implausible Drive id: %r' % (path.name, source_id))
        if not re.fullmatch(r'[0-9a-f]{32}', md5):
            raise SystemExit('%s: implausible md5: %r' % (path.name, md5))
        if not size.isdigit():
            raise SystemExit('%s: implausible size: %r' % (path.name, size))
        rows.append({'sourceId': source_id, 'md5': md5, 'size': int(size),
                     'folder': folder, 'name': name})
    return rows


def main():
    queue = json.loads(QUEUE.read_text())
    expected = {a['artistId']: a for a in queue['artists']}
    catalogue = json.loads(CATALOGUE.read_text())
    imported_ids = {f.get('sourceId') for f in catalogue['files']}

    covered = {}
    problems = []
    for path in sorted(glob.glob(str(ROOT / PATTERN))):
        artist = re.search(r'artist-(\d+)', path).group(0)
        rows = read_inventory(Path(path))
        want = expected.get(artist)
        if not want:
            problems.append('%s: artist not in the queue manifest' % artist)
            continue
        if len(rows) != want['eligibleImageFiles']:
            problems.append('%s: %d rows, manifest expects %d'
                            % (artist, len(rows), want['eligibleImageFiles']))
        ids = [r['sourceId'] for r in rows]
        if len(set(ids)) != len(ids):
            problems.append('%s: duplicate Drive ids in the inventory' % artist)
        dupes = [k for k, v in collections.Counter(r['md5'] for r in rows).items() if v > 1]
        already = [r['sourceId'] for r in rows if r['sourceId'] in imported_ids]
        covered[artist] = {
            'files': len(rows),
            'folders': dict(collections.Counter(r['folder'] for r in rows)),
            'byteIdenticalPairs': len(dupes),
            'alreadyImported': len(already),
            'totalBytes': sum(r['size'] for r in rows),
        }

    total = sum(v['files'] for v in covered.values())
    remaining = sum(a['eligibleImageFiles'] for a in queue['artists']) - total
    print('Queue inventory coverage — %d of %d artists, %d of %d files'
          % (len(covered), len(queue['artists']), total,
             sum(a['eligibleImageFiles'] for a in queue['artists'])))
    for artist, info in sorted(covered.items()):
        print('  %s  %3d files  %8.1f MB  folders=%s  duplicates=%d  already imported=%d'
              % (artist, info['files'], info['totalBytes'] / 1e6,
                 ','.join(sorted(info['folders'])), info['byteIdenticalPairs'],
                 info['alreadyImported']))
        if info['alreadyImported']:
            problems.append('%s: %d files already in the catalogue; exclude them before staging'
                            % (artist, info['alreadyImported']))
    todo = [a['artistId'] for a in queue['artists'] if a['artistId'] not in covered]
    print('Still to inventory: %d files across %d artists (%s)'
          % (remaining, len(todo), ', '.join(todo)))
    if problems:
        print('\nProblems:')
        for p in problems:
            print('  - ' + p)
        return 1
    print('\nEvery captured inventory matches the manifest count and is internally '
          'consistent. The originals are still not downloaded or reviewed.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
