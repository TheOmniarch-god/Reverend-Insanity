#!/usr/bin/env python3
"""Plan and settle small download groups without ever keying on a filename.

The connector names every download after its Drive filename and drops it in one
folder, so two downloads with the same name would silently clobber each other.
These two helpers keep that impossible while letting a group of downloads be
settled in one go:

  next-download-batch.py [N]   print N Drive ids whose filenames are all distinct
                               within the group and are not already staged
  settle-downloads.py ID...    verify each downloaded file against the plan by
                               MD5 and size, then move it to <staging>/<Drive id>

Settling matches on the recorded MD5, not the name, so a stale or swapped
download is refused rather than mis-filed.

Private editorial tooling; never published by scripts/export-pages.cjs.
"""
import hashlib
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / os.environ.get('RI_PLAN', 'research/art/manifest/import-plan-2026-11-16.tsv')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')
STAGING = ROOT / os.environ.get('RI_STAGING', '.cache/art-import-staging/google_drive')


def plan_rows():
    rows = []
    for line in PLAN.read_text().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        cols = line.split('\t')
        rows.append(dict(id=cols[0], name=cols[1], artist=cols[2],
                         folderKey=cols[3], md5=cols[4], size=int(cols[5])))
    return rows


def staged_ids():
    if not STAGING.exists():
        return set()
    return {p.stem for p in STAGING.iterdir() if p.is_file()}


def md5_of(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def batch(count):
    staged = staged_ids()
    rows = [r for r in plan_rows() if r['id'] not in staged]
    rows.sort(key=lambda r: (r['size'], r['id']))
    picked, names = [], set()
    for row in rows:
        if row['name'] in names:
            continue
        # A byte-identical pair can only be settled by MD5, so never put both
        # files of one MD5 in the same download group.
        if any(p['md5'] == row['md5'] for p in picked):
            continue
        picked.append(row)
        names.add(row['name'])
        if len(picked) == count:
            break
    return picked


def settle(ids):
    rows = {r['id']: r for r in plan_rows()}
    staged = staged_ids()
    ok = 0
    for source_id in ids:
        row = rows.get(source_id)
        if not row:
            print('%s: not in the import plan' % source_id)
            continue
        if source_id in staged:
            print('%s: already staged' % source_id)
            continue
        match = None
        for path in DOWNLOADS.rglob('*'):
            if not path.is_file() or path.stat().st_size != row['size']:
                continue
            if md5_of(path) == row['md5']:
                match = path
                break
        if match is None:
            print('%s: no downloaded file matches md5 %s / %d bytes'
                  % (source_id, row['md5'][:12], row['size']))
            continue
        STAGING.mkdir(parents=True, exist_ok=True)
        suffix = Path(row['name']).suffix or '.img'
        shutil.move(str(match), str(STAGING / (source_id + suffix)))
        ok += 1
    print('settled %d/%d' % (ok, len(ids)))
    return 0 if ok == len(ids) else 1


if __name__ == '__main__':
    if Path(sys.argv[0]).name.startswith('next-download-batch'):
        args = [a for a in sys.argv[1:] if not a.startswith('--')]
        count = int(args[0]) if args else 8
        rows = batch(count)
        if '--ids' in sys.argv:
            # One line of ids: pasted straight into the connector calls and then
            # into settle-downloads.py, with no filenames to transcribe.
            print(' '.join(r['id'] for r in rows))
        else:
            for row in rows:
                print('%s\t%d\t%s' % (row['id'], row['size'], row['name']))
    elif Path(sys.argv[0]).name.startswith('settle-downloads'):
        if len(sys.argv) < 2:
            sys.exit('usage: settle-downloads.py <Drive id>...')
        sys.exit(settle(sys.argv[1:]))
    else:
        sys.exit('invoke as next-download-batch.py or settle-downloads.py')
