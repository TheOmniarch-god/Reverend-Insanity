#!/usr/bin/env python3
"""Commit one High/Small download group: derivatives, catalogue records, log.

The connector drops each download into `google_drive/` under its Drive filename.
That folder does not survive a sandbox reset, so the bytes have to become
published derivatives in the same session they arrive. This script does that for
one group and is safe to re-run:

  1. match each loose file to an unsettled row in the captured listing by
     (filename, byte size) - never by position, and refuse anything ambiguous;
  2. convert the original to a full-size and a thumbnail WebP under
     assets/collection/, sized the way the existing collection is;
  3. append a catalogue record whose title is the source filename stem;
  4. write assets/collection/high-small-index.json so a later run can verify the
     published derivative byte-for-byte instead of needing the original.

The artwork id is derived from the Drive id, so re-running is idempotent: a
source already in the catalogue is skipped rather than duplicated.

Private editorial tooling; never published by scripts/export-pages.cjs.
"""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LISTING = ROOT / os.environ.get('RI_LISTING_DIR',
                                'research/art/manifest/high-small-2026-11-16')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')
CATALOGUE = ROOT / os.environ.get('RI_CATALOGUE', 'research/art/catalogue.json')
ASSETS = ROOT / os.environ.get('RI_ASSETS', 'assets/collection')
INDEX = ASSETS / 'high-small-index.json'

# Same geometry and quality the earlier import used, so this batch is
# indistinguishable from the rest of the collection on the page.
FULL_GEOMETRY, FULL_QUALITY = '1920x1920>', 82
THUMB_GEOMETRY, THUMB_QUALITY = '640x640>', 78

# Editorial decisions taken before the import, per artist folder. Nothing here
# is inferred from a folder name: the High/Small collections are ordinary
# (non-adult) collections, so no record carries the mature gate.
CREDIT_BASIS = 'source folder credit; not verified against creator posts'
CLASSIFICATION = 'provisional collection filename; individual image review pending'


def listing_rows():
    rows = []
    for path in sorted(LISTING.glob('part-*.json')):
        for artist in json.loads(path.read_text())['artists']:
            for sid, name, size in artist['files']:
                rows.append(dict(id=sid, name=name, size=int(size),
                                 artist=artist['artistId'],
                                 folderKey=artist['folderKey'],
                                 parent=artist['folderId']))
    return rows


def artwork_id(source_id):
    return 'art-' + hashlib.sha256(source_id.encode()).hexdigest()[:16]


def md5_of(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def clean_name(name):
    """Collapse whitespace runs before the extension, as the earlier import did."""
    stem, dot, ext = name.rpartition('.')
    if not dot:
        return name
    return ' '.join(stem.split()) + '.' + ext.lower()


def title_for(row):
    """The source filename stem is the title. No title is ever authored."""
    return Path(clean_name(row['name'])).stem.strip() or 'Untitled'


def identify(path):
    out = subprocess.check_output(
        ['identify', '-format', '%w %h', str(path) + '[0]'], text=True).strip()
    w, h = (int(x) for x in out.split()[:2])
    return [w, h]


def convert(src, dest, geometry, quality):
    subprocess.check_call([
        'convert', str(src) + '[0]', '-auto-orient', '-resize', geometry,
        '-strip', '-define', 'webp:method=6', '-quality', str(quality), str(dest),
    ])


def load_index():
    if INDEX.exists():
        return json.loads(INDEX.read_text())
    return {'note': 'per-source evidence for the High/Small import; md5 and size '
                    'describe the published full-size derivative so the import can '
                    'be checked after the Drive original is gone',
            'files': {}}


def commit():
    rows = listing_rows()
    catalogue = json.loads(CATALOGUE.read_text())
    present = {f['sourceId'] for f in catalogue['files']}
    used_ids = {f['id'] for f in catalogue['files']}
    titles = {f['title'] for f in catalogue['files']}
    index = load_index()

    open_rows = [r for r in rows if r['id'] not in present]
    by_name = {}
    for row in open_rows:
        by_name.setdefault(row['name'], []).append(row)

    imported, refused, mismatched = [], [], []
    for path in sorted(DOWNLOADS.iterdir()):
        if not path.is_file():
            continue
        size = path.stat().st_size
        candidates = [r for r in by_name.get(path.name, []) if r['size'] == size]
        if len(candidates) != 1:
            same = by_name.get(path.name, [])
            if not same:
                refused.append(f'{path.name}: no open row with this filename')
            elif not candidates:
                mismatched.append(f'{path.name}: {size} bytes, plan says ' +
                                  ', '.join(str(r['size']) for r in same))
            else:
                refused.append(f'{path.name}: {len(candidates)} rows share name and size')
            continue
        row = candidates[0]
        by_name[row['name']].remove(row)

        aid = artwork_id(row['id'])
        while aid in used_ids:
            aid += '-1'
        used_ids.add(aid)
        full = ASSETS / f'{aid}.webp'
        thumb = ASSETS / f'{aid}-thumb.webp'
        dims = identify(path)
        convert(path, full, FULL_GEOMETRY, FULL_QUALITY)
        convert(path, thumb, THUMB_GEOMETRY, THUMB_QUALITY)

        # The title is the source filename stem and nothing else. Two artists
        # may keep a file under the same name; that is already true of 212
        # records in this catalogue and is not a reason to author a suffix.
        title = title_for(row)
        titles.add(title)

        record = {
            'id': aid,
            'title': title,
            'originalFilename': row['name'],
            'artist': row['artist'],
            'categories': ['others'],
            'subjects': [],
            'format': 'illustration',
            'volume': None,
            'placementEvidence': 'unassigned',
            'chapterLabel': None,
            'sourceId': row['id'],
            'image': f'/assets/collection/{aid}.webp',
            'thumbnail': f'/assets/collection/{aid}-thumb.webp',
            'dimensions': dims,
            'work': 'reverend-insanity',
            'spoiler': 'unassessed',
            'contentWarnings': [],
            'method': 'not assessed',
            'related': [],
            'hideOriginalFilename': True,
            'classificationEvidence': CLASSIFICATION,
        }
        catalogue['files'].append(record)
        index['files'][row['id']] = {
            'artworkId': aid,
            'artist': row['artist'],
            'folderKey': row['folderKey'],
            'name': row['name'],
            'driveSize': row['size'],
            'md5': md5_of(full),
            'size': full.stat().st_size,
            'thumbnailSize': thumb.stat().st_size,
            'dimensions': dims,
        }
        imported.append(row['id'])
        path.unlink()

    if imported:
        CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
        INDEX.write_text(json.dumps(index, ensure_ascii=False, indent=1,
                                    sort_keys=True) + '\n')
    print(f'imported {len(imported)} record(s); catalogue now {len(catalogue["files"])}')
    for line in mismatched:
        print('  SIZE MISMATCH', line)
    for line in refused:
        print('  REFUSED', line)
    if mismatched or refused:
        sys.exit(1)


if __name__ == '__main__':
    commit()
