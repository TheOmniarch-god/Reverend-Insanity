#!/usr/bin/env python3
"""Stage and reconcile one batch of Drive artwork originals.

Private editorial tooling; never published by scripts/export-pages.cjs.
Source originals live only in the temporary .cache/ staging area; the
repository receives optimized WebP derivatives and metadata records.

Usage:
  python3 scripts/import-drive-batch.py stage   # after each download batch
  python3 scripts/import-drive-batch.py build   # after all batches are staged
"""
import collections
import hashlib
import json
import re
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INVENTORY = ROOT / os.environ.get(
    'RI_INVENTORY', 'research/art/manifest/import-plan-2026-11-16.tsv')
FOLDER_MAP = ROOT / os.environ.get(
    'RI_FOLDER_MAP', 'research/art/manifest/import-folders-2026-11-16.json')
CATALOGUE = ROOT / os.environ.get('RI_CATALOGUE', 'research/art/catalogue.json')
RECONCILIATION = ROOT / os.environ.get(
    'RI_RECONCILIATION', 'research/art/manifest/import-reconciliation-2026-11-15.jsonl')
STAGING = ROOT / os.environ.get('RI_STAGING', '.cache/art-import-staging/google_drive')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')
ASSETS = ROOT / os.environ.get('RI_ASSETS', 'assets/collection')

# Folder keys and the folders whose files are gated come from the generated map,
# so no Drive id is ever retyped by hand.
_folders = json.loads(FOLDER_MAP.read_text())
FOLDERS = _folders['folders']
# Folder keys whose imports carry the mature flag. An entry here is an editorial
# decision recorded in import-folders-2026-11-16.json, not an inference from a
# folder name: every file in these collections was opened and reviewed.
MATURE_FOLDERS = set(_folders.get('matureFolderKeys', []))
# Files reviewed and refused publication outright. They are recorded so the
# review is auditable, but no derivative, record or route is ever written.
EXCLUDED = ROOT / 'research/art/manifest/excluded-artwork.json'
# The occ source that blocked the previous checkpoint. Metadata and bytes were
# re-checked in this session; it is recorded separately, not silently merged.
OCC_BLOCKER = {
    'id': '1bWe39RxNoVBO0zOeqpMTRiSGVD6jNkOf',
    'name': 'Fang Yuan (p1).webp',
    'md5': '028608c8a3726a53f0574e3f1d77b39f',
    'size': 142010,
    'parent': '1f8sVRD7tkMNiZdlGu2hUlrmSdHKyUrbM',
    'artist': 'artist-100',
}


def read_inventory():
    rows = []
    for line in INVENTORY.read_text().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        cols = line.split('\t')
        sid, name, artist, folder, md5, size = cols[:6]
        contentFlag = cols[6] if len(cols) > 6 else ''
        rows.append(dict(id=sid, name=name, artist=artist, folderKey=folder,
                         parent=FOLDERS[folder], md5=md5, size=int(size),
                         contentFlag=contentFlag))
    return rows


def md5_of(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def excluded_md5():
    if not EXCLUDED.exists():
        return set()
    data = json.loads(EXCLUDED.read_text())
    return {item['md5'] for item in data.get('files', [])}


def stage():
    STAGING.mkdir(parents=True, exist_ok=True)
    rows = read_inventory()
    by_md5 = {r['md5']: r for r in rows}
    by_md5[OCC_BLOCKER['md5']] = OCC_BLOCKER
    moved, skipped, errors, refused_names = [], [], [], []
    refused = excluded_md5()
    for path in sorted(DOWNLOADS.iterdir()):
        if not path.is_file():
            continue
        digest = md5_of(path)
        if digest in refused:
            # Never stage bytes that failed review, even by accident.
            refused_names.append(path.name)
            continue
        row = by_md5.get(digest)
        if not row:
            skipped.append(path.name)
            continue
        if path.stat().st_size != row['size']:
            errors.append(f"{path.name}: size {path.stat().st_size} != {row['size']}")
            continue
        ext = Path(row['name']).suffix or '.img'
        dest = STAGING / (row['id'] + ext)
        shutil.move(str(path), str(dest))
        moved.append(row['id'])
    print(f'staged {len(moved)} verified originals; skipped {len(skipped)} unrelated files; errors {len(errors)}')
    if refused_names:
        print(f'  refused (excluded from publication, not staged): {len(refused_names)} file(s)')
        for name in refused_names:
            print('   -', name)
    if skipped:
        print('  unrelated:', ', '.join(skipped[:8]))
    for err in errors:
        print('  ERROR', err)
    if errors:
        sys.exit(1)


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


# Creator credit cannot be taken from a folder name when the artwork itself
# carries a different signature. Each entry here is a per-image observation.
SIGNATURE_CREDITS = {
    # Watermarked "私人稿件 — 燃海" on the Great Love 6 portrait: a private
    # commission credited to 燃海, sitting inside 少爷佳's folder.
    '1FHavtzXSyRpXI_pBbTrZPfsIgYtkAh8z': '燃海',
}


def credit_for(row):
    """Return (creditLabel, creditBasis) for one imported file."""
    custom = SIGNATURE_CREDITS.get(row['id'])
    if custom:
        return custom, 'artist signature/watermark on the artwork'
    return None, 'source folder credit; not verified against creator posts'


def mature_basis(row):
    if row['folderKey'] in MATURE_FOLDERS or row.get('contentFlag') == 'mature':
        return ('collection reviewed as adult in register; published blurred behind the '
                'NSFW gate, never hidden')
    return None


PLAN_DEFECTS = ROOT / 'research/art/manifest/staging-defects-2026-11-16.json'


def clean_name(name):
    """Collapse whitespace runs and strip a space before the extension.

    Eight filenames in the queue need this. The defects file proves it cannot
    create a collision, and the stem is kept otherwise verbatim: the source's
    own punctuation (including curly quotes) is not rewritten.
    """
    stem, dot, ext = name.rpartition('.')
    if not dot:
        return name
    stem = re.sub(r'\s+', ' ', stem).strip()
    return stem + '.' + ext.lower()


def title_bases(rows):
    """Map Drive id -> display title, qualified only where it must be.

    No artwork is renamed and no title is authored: the source filename stem is
    the title. Where two different pictures in one collection share a stem, the
    file's own extension is appended; where even that collides, the folder key
    is added. Every addition is a fact about the file, so a title still says
    exactly what the source called it and never claims a subject.
    """
    def stem(name):
        return Path(clean_name(name)).stem.strip() or 'Untitled'

    def ext(name):
        return Path(clean_name(name)).suffix.lstrip('.').lower()

    per_artist = collections.defaultdict(list)
    for row in rows:
        per_artist[row['artist']].append(row)

    bases = {}
    for artist, artist_rows in per_artist.items():
        by_stem = collections.Counter(stem(r['name']) for r in artist_rows)
        for row in artist_rows:
            base = stem(row['name'])
            if by_stem[base] > 1:
                base = f"{base} ({ext(row['name'])})"
            bases[row['id']] = base
        # A second pass only where extension was not enough.
        counts = collections.Counter(bases[r['id']] for r in artist_rows)
        for row in artist_rows:
            if counts[bases[row['id']]] > 1:
                bases[row['id']] = f"{bases[row['id']]} ({row['folderKey']})"

    # A third pass across the whole queue: two different collections can hold a
    # file of the same name and type (for example a character portrait kept by
    # several collectors). The title still comes from the filename; the folder
    # key only says which collection this copy came from, so no two published
    # pages end up claiming to be the same subject by accident.
    # Byte-identical copies are one artwork and count once: the alias follows
    # whichever title its source record carries.
    representatives, alias_of = [], {}
    seen_md5 = {}
    for row in rows:
        if row['md5'] in seen_md5:
            alias_of[row['id']] = seen_md5[row['md5']]
            continue
        seen_md5[row['md5']] = row['id']
        representatives.append(row)
    # The extension alone never separated these: a name reused across
    # collections usually keeps the same extension (three portraits all called
    # "Bai Ning Bing.jpg"). So the folder key goes on first, before the
    # extension is ever consulted, which keeps every title naming its source
    # collection instead of looking like a second page for the same subject.
    counts = collections.Counter(bases[r['id']] for r in representatives)
    for row in representatives:
        if counts[bases[row['id']]] > 1:
            bases[row['id']] = f"{bases[row['id']]} ({row['folderKey']})"
    for suffix in ('folderKey', 'artist'):
        counts = collections.Counter(bases[r['id']] for r in representatives)
        for row in representatives:
            if counts[bases[row['id']]] > 1:
                bases[row['id']] = f"{bases[row['id']]} ({row[suffix]})"
    for alias_id, source_id in alias_of.items():
        bases[alias_id] = bases[source_id]
    return bases


def artwork_id(source_id, used):
    base = 'art-' + hashlib.sha256(source_id.encode()).hexdigest()[:16]
    candidate, n = base, 0
    while candidate in used:
        n += 1
        candidate = f'{base}-{n}'
    used.add(candidate)
    return candidate


def build():
    rows = read_inventory()
    bases = title_bases(rows)
    catalogue = json.loads(CATALOGUE.read_text())
    existing_sources = {f['sourceId'] for f in catalogue['files']}
    used_ids = {f['id'] for f in catalogue['files']}
    results = []
    counters = {}
    # Two Drive files can hold byte-identical art (artist-106 has one such pair).
    # They are one artwork: the second is recorded as an alias of the first, not
    # published as a second record, and no title is duplicated.
    by_md5 = {}
    refused = excluded_md5()
    for row in rows:
        if row['md5'] in refused:
            results.append({**row, 'status': 'excluded', 'reason': 'failed content review; not publishable'})
            continue
        src = None
        for ext in (Path(row['name']).suffix, '.jpg', '.webp', '.png', '.jfif', '.img'):
            candidate = STAGING / (row['id'] + ext)
            if candidate.exists():
                src = candidate
                break
        if src is None:
            results.append({**row, 'status': 'blocked', 'reason': 'staged original not found'})
            continue
        local_md5, local_size = md5_of(src), src.stat().st_size
        if local_md5 != row['md5'] or local_size != row['size']:
            results.append({**row, 'status': 'blocked',
                            'reason': f'checksum mismatch: local {local_md5}/{local_size}'})
            continue
        if row['id'] in existing_sources:
            results.append({**row, 'status': 'already-present', 'reason': 'source ID already in catalogue'})
            continue
        if row['md5'] in by_md5:
            first = by_md5[row['md5']]
            for record in catalogue['files']:
                if record['id'] == first:
                    record.setdefault('exactDerivativeAliasOf', first)
                    record.setdefault('aliasEvidence',
                                      'byte-identical source file; same MD5 and size')
                    record.setdefault('aliasSourceIds', []).append(row['id'])
            results.append({**row, 'status': 'aliased',
                            'reason': 'byte-identical to %s; recorded as an alias' % first})
            continue
        dims = identify(src)
        aid = artwork_id(row['id'], used_ids)
        n = counters.get(row['artist'], 0) + 1
        counters[row['artist']] = n
        full = ASSETS / f'{aid}.webp'
        thumb = ASSETS / f'{aid}-thumb.webp'
        convert(src, full, '1920x1920>', 82)
        convert(src, thumb, '640x640>', 78)
        record = {
            'id': aid,
            'title': bases[row['id']],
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
            'classificationEvidence': 'provisional collection filename; individual image review pending',
        }
        basis = mature_basis(row)
        if basis:
            record['mature'] = True
            record['matureBasis'] = basis
            record['contentWarnings'] = ['mature content behind a gate']
        credit, creditBasis = credit_for(row)
        # Keep the collection's folder label as provenance, not an artist credit.
        # Even when no separate signature is present, retain the review basis in
        # the private catalogue; build-gallery-data.cjs strips this field publicly.
        record['creatorCreditBasis'] = creditBasis
        if credit:
            record['creatorCredit'] = credit
        catalogue['files'].append(record)
        by_md5[row['md5']] = aid
        existing_sources.add(row['id'])
        results.append({
            'sourceId': row['id'], 'name': row['name'], 'artist': row['artist'],
            'parent': row['parent'], 'folderKey': row['folderKey'],
            'md5': local_md5, 'size': local_size, 'dimensions': dims,
            'artworkId': aid, 'image': record['image'], 'thumbnail': record['thumbnail'],
            'status': 'imported',
            'scope': 'source inventory/import reconciliation only; creator attribution, '
                     'individual creator-post investigation and publication rights unverified',
        })
    imported = [r for r in results if r['status'] == 'imported']
    if not imported:
        print('nothing imported; catalogue unchanged')
    else:
        CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    RECONCILIATION.write_text('\n'.join(json.dumps(r, ensure_ascii=False) for r in results) + '\n')
    from collections import Counter
    print('status counts:', dict(Counter(r['status'] for r in results)))
    print('imported per artist:', dict(Counter(r['artist'] for r in imported)))
    print('catalogue files now:', len(catalogue['files']))


if __name__ == '__main__':
    if len(sys.argv) != 2 or sys.argv[1] not in ('stage', 'build'):
        sys.exit('usage: import-drive-batch.py stage|build')
    {'stage': stage, 'build': build}[sys.argv[1]]()
