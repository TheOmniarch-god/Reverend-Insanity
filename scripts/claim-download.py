#!/usr/bin/env python3
"""Verify one connector download and file it under its Drive id.

The Drive connector writes a downloaded file under its *Drive filename*. That is
not a safe key for staging: 20 filenames in the queue are reused inside a single
artist, so a later download of the same name would overwrite an earlier one.

This claims the newest file in the connector's output folder, checks its MD5 and
size against the import plan, and moves it to `<staging>/<Drive id><suffix>`.
Nothing is staged unless the bytes match what the inventory recorded, so a
truncated or substituted download fails here rather than after conversion.

Private editorial tooling; never published by scripts/export-pages.cjs.

  python3 scripts/claim-download.py 1zL8hXZ1wGlnciGSed79fdwThYHPdasi3
"""
import hashlib
import json
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / os.environ.get('RI_PLAN', 'research/art/manifest/import-plan-2026-11-16.tsv')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')
STAGING = ROOT / os.environ.get('RI_STAGING', '.cache/art-import-staging/google_drive')
REFUSED = ROOT / 'research/art/manifest/excluded-artwork.json'


def plan_row(source_id):
    for line in PLAN.read_text().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        cols = line.split('\t')
        if cols[0] == source_id:
            return dict(id=cols[0], name=cols[1], artist=cols[2],
                        folderKey=cols[3], md5=cols[4], size=int(cols[5]))
    return None


def newest_download():
    files = [p for p in DOWNLOADS.rglob('*') if p.is_file()]
    if not files:
        return None
    return max(files, key=lambda p: p.stat().st_mtime)


def md5_of(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def main():
    if len(sys.argv) != 2:
        sys.exit('usage: claim-download.py <Drive file id>')
    source_id = sys.argv[1]
    row = plan_row(source_id)
    if not row:
        sys.exit('%s: not in the import plan (already live, excluded, or unknown)'
                 % source_id)
    refused = {f['md5'] for f in json.loads(REFUSED.read_text())['files']
               if f.get('verdict') == 'excluded'}
    if row['md5'] in refused or source_id in {f['sourceId'] for f in
                                              json.loads(REFUSED.read_text())['files']}:
        sys.exit('%s: refused at review; bytes must not be staged' % source_id)

    path = newest_download()
    if path is None:
        sys.exit('no downloaded file found in %s' % DOWNLOADS)
    digest, size = md5_of(path), path.stat().st_size
    if digest != row['md5'] or size != row['size']:
        sys.exit('%s: downloaded %s is %d bytes md5 %s, plan expects %d bytes md5 %s'
                 % (source_id, path.name, size, digest[:12], row['size'],
                    row['md5'][:12]))

    STAGING.mkdir(parents=True, exist_ok=True)
    suffix = Path(row['name']).suffix or '.img'
    dest = STAGING / (source_id + suffix)
    shutil.move(str(path), str(dest))
    print('staged %s  %-44s %8d bytes' % (source_id, row['name'][:44], size))
    return 0


if __name__ == '__main__':
    sys.exit(main())
