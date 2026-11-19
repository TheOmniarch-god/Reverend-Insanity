#!/usr/bin/env python3
"""Pick the next group of collection images to download, and report what is left.

The Drive connector downloads one file per call and needs every filename in the
group to be distinct, so this picks the smallest not-yet-staged images whose
names do not collide with anything already waiting in the download folder. The
list it prints is fed straight to `import-remaining-folders.py settle-any`.

  python3 scripts/next-remaining-batch.py            # print 10 ids, one per line
  python3 scripts/next-remaining-batch.py 5          # or however many you want
  python3 scripts/next-remaining-batch.py --status   # what is left, by tier

Private editorial tooling; never published by scripts/export-pages.cjs.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / os.environ.get(
    'RI_PLAN', 'research/art/manifest/remaining-folders-2026-11-15/plan-all.json')
CATALOGUE = ROOT / os.environ.get('RI_CATALOGUE', 'research/art/catalogue.json')
STAGING = ROOT / os.environ.get('RI_STAGING', '.cache/art-import-staging/google_drive')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')


def load():
    plan = json.loads(PLAN.read_text())
    catalogue = json.loads(CATALOGUE.read_text())
    imported = {f['sourceId'] for f in catalogue['files'] if f.get('sourceId')}
    staged = set()
    if STAGING.is_dir():
        staged = {p.stem for p in STAGING.iterdir() if p.is_file()}
    pending = []
    for span in plan:
        for f in span['files']:
            if f['id'] in imported or f['id'] in staged:
                continue
            pending.append({**f, 'credit': span['credit']})
    return plan, imported, staged, pending


def main():
    args = [a for a in sys.argv[1:] if a != '--status']
    plan, imported, staged, pending = load()
    if '--status' in sys.argv:
        by_tier = {}
        for span in plan:
            left = sum(1 for f in span['files']
                       if f['id'] not in imported and f['id'] not in staged)
            if left:
                by_tier.setdefault(span['credit'], 0)
                by_tier[span['credit']] += left
        print(f'plan: {len(plan)} folders, {sum(len(s["files"]) for s in plan)} images')
        print(f'imported: {len(imported & {f["id"] for s in plan for f in s["files"]})}')
        print(f'waiting: {len(pending)} across {len(by_tier)} folders')
        print(f'waiting bytes: {sum(f["size"] for f in pending):,}')
        return
    want = int(args[0]) if args else 10
    waiting = {p.name for p in DOWNLOADS.iterdir()} if DOWNLOADS.is_dir() else set()
    pick = []
    for f in sorted(pending, key=lambda x: (x['size'], x['id'])):
        if f['name'] in waiting:
            continue
        waiting.add(f['name'])
        pick.append(f)
        if len(pick) >= want:
            break
    for f in pick:
        print(f['id'])


if __name__ == '__main__':
    main()
