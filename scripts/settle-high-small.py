#!/usr/bin/env python3
"""Settle Drive downloads by file size, never by filename.

The connector names every download after its Drive filename and drops it in one
folder, so two files with the same name in the same batch silently clobber each
other. This helper keeps that impossible:

  next [N]   print the next N Drive ids to download, chosen so that every
             filename in the group is distinct and does not already sit in the
             download folder (default 12)
  settle     match each file in the download folder to exactly one unsettled
             plan row by (filename, byte size), refuse anything ambiguous, and
             move it to <staging>/<Drive id><ext>
  status     print how many rows are settled and how many remain

Refusing on ambiguity matters: 'Fang Yuan.jpg' exists in several collections at
different sizes, so a size match is what proves which one arrived. If two open
rows share both name and size the helper stops rather than guess.

Private editorial tooling; never published by scripts/export-pages.cjs.
"""
import json
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LISTING = ROOT / os.environ.get('RI_LISTING_DIR',
                                'research/art/manifest/high-small-2026-11-16')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')
STAGING = ROOT / os.environ.get('RI_STAGING', '.cache/art-import-staging/google_drive')
# The durable record of what has been published. The staging area is a cache and
# does not survive a sandbox reset; this index does, because it is committed.
INDEX = ROOT / os.environ.get('RI_INDEX', 'assets/collection/high-small-index.json')


def rows():
    out = []
    for path in sorted(LISTING.glob('part-*.json')):
        for artist in json.loads(path.read_text())['artists']:
            for sid, name, size in artist['files']:
                out.append(dict(id=sid, name=name, size=int(size),
                                artist=artist['artistId'],
                                folderKey=artist['folderKey'],
                                parent=artist['folderId']))
    return out


def staged_path(row):
    return STAGING / (row['id'] + (Path(row['name']).suffix or '.img'))


def imported_ids():
    if not INDEX.exists():
        return set()
    return set(json.loads(INDEX.read_text())['files'])


def is_settled(row):
    return row['id'] in imported_ids()


def next_batch(n):
    todo = [r for r in rows() if not is_settled(r)]
    on_disk = {p.name for p in loose_files()}
    chosen, names = [], set(on_disk)
    for row in todo:
        if row['name'] in names:
            continue
        chosen.append(row)
        names.add(row['name'])
        if len(chosen) == n:
            break
    for row in chosen:
        print('%s\t%s\t%s' % (row['id'], row['size'], row['name']))
    print('# %d to go, %d in this batch' % (len(todo), len(chosen)), file=sys.stderr)


def loose_files():
    if not DOWNLOADS.exists():
        return []
    return sorted(p for p in DOWNLOADS.iterdir() if p.is_file())


def settle():
    pending = [r for r in rows() if not is_settled(r)]
    by_name = {}
    for row in pending:
        by_name.setdefault(row['name'], []).append(row)
    STAGING.mkdir(parents=True, exist_ok=True)
    moved, refused, wrong_size = 0, [], []
    for path in loose_files():
        size = path.stat().st_size
        candidates = [r for r in by_name.get(path.name, []) if r['size'] == size]
        if len(candidates) > 1:
            refused.append(f'{path.name}: {len(candidates)} open rows share this name and size')
            continue
        if not candidates:
            same = by_name.get(path.name, [])
            if same:
                wrong_size.append(
                    f'{path.name}: {size} bytes, plan says ' +
                    ', '.join(str(r['size']) for r in same))
            else:
                refused.append(f'{path.name}: no open plan row has this filename')
            continue
        row = candidates[0]
        row['_settled'] = True
        by_name[row['name']].remove(row)
        shutil.move(str(path), str(staged_path(row)))
        moved += 1
    print(f'settled {moved} file(s) into staging')
    remaining = len([r for r in rows() if not is_settled(r)])
    print(f'rows still open: {remaining}')
    for line in wrong_size:
        print('  SIZE MISMATCH', line)
    for line in refused:
        print('  REFUSED', line)
    if wrong_size or refused:
        sys.exit(1)


def status():
    all_rows = rows()
    done = [r for r in all_rows if is_settled(r)]
    print(f'{len(done)} of {len(all_rows)} settled, {len(all_rows) - len(done)} remaining')
    loose = [p.name for p in loose_files()]
    print('loose files in download folder: %d' % len(loose))
    for name in loose[:10]:
        print('   -', name)


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'status'
    if cmd == 'next':
        next_batch(int(sys.argv[2]) if len(sys.argv) > 2 else 12)
    elif cmd == 'settle':
        settle()
    elif cmd == 'status':
        status()
    else:
        sys.exit('usage: settle-high-small.py next [N] | settle | status')
