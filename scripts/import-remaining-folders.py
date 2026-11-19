#!/usr/bin/env python3
"""Import the collections that the gallery listed but had never shown.

The first 15 collections were imported by scripts/import-drive-batch.py from a
six-column plan and a folder-key map. This script does the same job for the 167
collection folders still sitting behind `folderId: null`, but it reads a JSON
plan instead of a TSV because those folders were captured here (see
research/art/manifest/remaining-folders-2026-11-15/) rather than in the earlier
queue manifest.

Two rules carry over unchanged from the earlier import and are the reason this
is safe to run:

  * A record is only written for bytes that matched the size Drive reported for
    that file id, and the MD5 of what was actually stored is recorded next to
    it, so the same bytes can be re-verified later.
  * Titles come from the source filename stem. Nothing is renamed, no subject
    is invented, and a title only gains a qualifier when two different pictures
    in the catalogue would otherwise share a stem -- then the file's own
    extension, and if that is still shared, its folder key. Every addition is a
    fact about the file.

Folder credit is recorded the way the earlier import recorded it: as a
provisional collection label with its basis stated, never as verified creator
attribution.

  python3 scripts/import-remaining-folders.py stage <plan.json> <drive file id>
  python3 scripts/import-remaining-folders.py stage-batch <plan.json> <id>...  # or id per line on stdin
  python3 scripts/import-remaining-folders.py build <plan.json>
  python3 scripts/import-remaining-folders.py settle-any <plan.json>  # file what is unambiguous
  python3 scripts/import-remaining-folders.py report <plan.json>
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / os.environ.get('RI_CATALOGUE', 'research/art/catalogue.json')
STAGING = ROOT / os.environ.get('RI_STAGING', '.cache/art-import-staging/google_drive')
DOWNLOADS = ROOT / os.environ.get('RI_DOWNLOADS', 'google_drive')
ASSETS = ROOT / os.environ.get('RI_ASSETS', 'assets/collection')
RECONCILE = ROOT / os.environ.get(
    'RI_RECONCILIATION',
    'research/art/manifest/remaining-folders-2026-11-15/reconciliation.jsonl')

IMAGE_EXTS = {'.jpg', '.jpeg', '.jfif', '.jpe', '.png', '.webp', '.gif', '.bmp', '.avif'}
# Reviewed and refused outright in the earlier pass. Never staged, never public.
REFUSED_MD5 = {
    '68efd21ce499e214baaa970728e3167a',  # corruption 4 (p1)
    '53134a697b4f623aab96fd1ed42e355c',  # corruption 4 (p2)
}


def md5_of(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def read_plan(path):
    plan = json.loads(Path(path).read_text())
    rows = []
    for folder in plan:
        for f in folder['files']:
            rows.append({'id': f['id'], 'name': f['name'], 'size': f['size'],
                         'artist': folder['artist'], 'folderKey': folder['folderKey'],
                         'folderId': folder['folderId'], 'credit': folder['credit']})
    return plan, rows


def clean_name(name):
    """Collapse whitespace runs and lower the extension; keep the stem verbatim."""
    stem, dot, ext = name.rpartition('.')
    if not dot:
        return name
    return re.sub(r'\s+', ' ', stem).strip() + '.' + ext.lower()


def title_bases(rows, catalogue):
    """Drive id -> display title. The filename stem, qualified only where needed."""
    def stem(name):
        return Path(clean_name(name)).stem.strip() or 'Untitled'

    def ext(name):
        return Path(clean_name(name)).suffix.lstrip('.').lower()

    taken = {f['title'] for f in catalogue['files']}
    bases = {}
    # Within one collection: the extension separates two pictures sharing a stem.
    per_artist = {}
    for r in rows:
        per_artist.setdefault(r['artist'], []).append(r)
    for artist, group in per_artist.items():
        counts = {}
        for r in group:
            counts[stem(r['name'])] = counts.get(stem(r['name']), 0) + 1
        for r in group:
            base = stem(r['name'])
            bases[r['id']] = f'{base} ({ext(r["name"])})' if counts[base] > 1 else base
    # Across the catalogue: the folder key says which collection this copy is
    # from, so two collections that each hold "Great Love.jpg" stay distinct.
    for _ in range(4):
        counts = {}
        for r in rows:
            counts[bases[r['id']]] = counts.get(bases[r['id']], 0) + 1
        clash = [r for r in rows if counts[bases[r['id']]] > 1 or bases[r['id']] in taken]
        if not clash:
            break
        for r in clash:
            bases[r['id']] = f'{bases[r["id"]]} ({r["folderKey"]})'
    return bases


def artwork_id(source_id, used):
    base = 'art-' + hashlib.sha256(source_id.encode()).hexdigest()[:16]
    candidate, n = base, 0
    while candidate in used:
        n += 1
        candidate = f'{base}-{n}'
    used.add(candidate)
    return candidate


def identify(path):
    """The size the picture is displayed at, which is the size after rotation.

    A phone photo often stores its pixels one way round and an EXIF orientation
    that turns them. Both derivatives are written with -auto-orient, so recording
    the raw pixel count here would describe a picture this collection never shows:
    the verifier then sees a derivative larger than its source, and the gallery
    lays the plate out along the wrong axis. Orientation 5-8 swap the axes.
    """
    out = subprocess.check_output(
        ['identify', '-format', '%w %h %[orientation]', str(path) + '[0]'],
        text=True).strip().split()
    w, h = int(out[0]), int(out[1])
    orientation = out[2] if len(out) > 2 else 'Undefined'
    if orientation in ('LeftTop', 'RightTop', 'RightBottom', 'LeftBottom'):
        w, h = h, w
    return [w, h]


def convert(src, dest, geometry, quality):
    subprocess.check_call([
        'convert', str(src) + '[0]', '-auto-orient', '-resize', geometry,
        '-strip', '-define', 'webp:method=6', '-quality', str(quality), str(dest),
    ])


def staged_path(source_id, name):
    for ext in (Path(name).suffix, '.jpg', '.jpeg', '.webp', '.png', '.jfif', '.jpe', '.img'):
        candidate = STAGING / (source_id + ext)
        if candidate.exists():
            return candidate
    return None


def stage(plan_path, source_id):
    _, rows = read_plan(plan_path)
    row = next((r for r in rows if r['id'] == source_id), None)
    if row is None:
        sys.exit(f'{source_id}: not in this plan')
    newest = max((p for p in DOWNLOADS.rglob('*') if p.is_file()),
                 key=lambda p: p.stat().st_mtime, default=None)
    if newest is None:
        sys.exit(f'no downloaded file in {DOWNLOADS}')
    size = newest.stat().st_size
    if size != row['size']:
        sys.exit(f'{source_id}: got {newest.name} at {size} bytes, plan says {row["size"]}')
    digest = md5_of(newest)
    if digest in REFUSED_MD5:
        sys.exit(f'{source_id}: bytes match a file refused at review; not staged')
    STAGING.mkdir(parents=True, exist_ok=True)
    dest = STAGING / (source_id + (Path(row['name']).suffix or '.img'))
    shutil.move(str(newest), str(dest))
    print(f'staged {source_id}  {row["name"][:52]:<52} {size:>9} bytes  md5 {digest[:12]}')
    print(f'MD5 {digest}')


def stage_batch(plan_path, ids):
    """File a group of downloads under their Drive ids.

    The connector names every download after its Drive filename into one folder,
    and these collections reuse names across folders ("Great Love.jpg" appears in
    a dozen of them). A group is therefore only accepted when every name in it is
    distinct; each file is then matched by name, checked against the size the
    plan recorded for that id, and moved to <staging>/<Drive id>. A name or size
    that does not fit exactly one plan row aborts the whole group rather than
    guessing, so nothing is ever filed under the wrong id.
    """
    _, rows = read_plan(plan_path)
    wanted = {}
    for source_id in ids:
        row = next((r for r in rows if r['id'] == source_id), None)
        if row is None:
            sys.exit(f'{source_id}: not in this plan')
        wanted[row['name']] = row
    if len(wanted) != len(ids):
        sys.exit('this group reuses a filename; settle it in a group where names are distinct')
    files = [p for p in DOWNLOADS.rglob('*') if p.is_file()]
    unmatched = [p.name for p in files if p.name not in wanted]
    if unmatched:
        sys.exit(f'unexpected files in the download folder: {unmatched}')
    missing = [n for n in wanted if n not in {p.name for p in files}]
    if missing:
        sys.exit(f'not downloaded yet: {missing}')
    STAGING.mkdir(parents=True, exist_ok=True)
    staged = 0
    for path in sorted(files, key=lambda p: p.name):
        row = wanted[path.name]
        size = path.stat().st_size
        if size != row['size']:
            sys.exit(f'{row["id"]}: {path.name} is {size} bytes, plan says {row["size"]}')
        digest = md5_of(path)
        if digest in REFUSED_MD5:
            sys.exit(f'{row["id"]}: bytes match a file refused at review; not staged')
        shutil.move(str(path), str(STAGING / (row['id'] + (Path(row['name']).suffix or '.img'))))
        print(f'staged {row["id"]}  {row["name"][:46]:<46} {size:>9}  md5 {digest[:12]}')
        staged += 1
    print(f'staged {staged} of {len(ids)} in this group')


def settle_any(plan_path):
    """File every download that matches exactly one plan row.

    Names repeat across collections and sizes repeat too, so a download is only
    filed when its name and its byte count together identify a single plan row.
    Anything that could be either of two rows is left in the download folder for
    a later pass, and the reason is printed -- nothing is ever guessed.

    One Drive file can legitimately sit in two creator folders: several of these
    collections re-posted the same picture under their own credit. Those rows
    share a Drive id, so they are one picture, not an ambiguity -- the id decides
    which file this is and the earliest row files it.
    """
    _, rows = read_plan(plan_path)
    index = {}
    for r in rows:
        index.setdefault((r['name'], r['size']), []).append(r)
    files = [p for p in DOWNLOADS.rglob('*') if p.is_file()]
    staged = deferred = 0
    for path in sorted(files, key=lambda p: p.name):
        if path.name not in {k[0] for k in index}:
            print(f'skipped  {path.name}: not in the plan')
            continue
        cands = [r for r in index.get((path.name, path.stat().st_size), [])]
        distinct_ids = {r['id'] for r in cands}
        if len(distinct_ids) > 1:
            print(f'deferred {path.name}: {len(distinct_ids)} plan rows share that name and size')
            deferred += 1
            continue
        if not cands:
            print(f'deferred {path.name}: no plan row has that name and size')
            deferred += 1
            continue
        row = cands[0]
        digest = md5_of(path)
        if digest in REFUSED_MD5:
            print(f'skipped  {path.name}: bytes match a file refused at review')
            continue
        STAGING.mkdir(parents=True, exist_ok=True)
        target = STAGING / (row['id'] + (Path(row['name']).suffix or '.img'))
        if target.exists():
            path.unlink()
            print(f'duplicate {path.name}: already staged for {row["id"]}')
            continue
        shutil.move(str(path), str(target))
        staged += 1
        print(f'staged {row["id"]}  {row["name"][:44]:<44} {row["size"]:>9}  md5 {digest[:12]}')
    print(f'staged {staged}, deferred {deferred}')


def build(plan_path):
    plan, rows = read_plan(plan_path)
    catalogue = json.loads(CATALOGUE.read_text())
    artists = {a['id']: a for a in catalogue['artists']}
    # Record the source folder on the artist record the first time it is known,
    # so the gallery can stop calling this collection queued.
    for folder in plan:
        a = artists.get(folder['artist'])
        if a and not a.get('folderId'):
            a['folderId'] = folder['folderId']
            a['folderSource'] = 'captured 2026-11-15 from the tier folder listing'
    existing = {f['sourceId'] for f in catalogue['files']}
    used_ids = {f['id'] for f in catalogue['files']}
    bases = title_bases(rows, catalogue)
    by_md5 = {f.get('md5'): f['id'] for f in catalogue['files'] if f.get('md5')}
    results, imported = [], []
    for row in rows:
        src = staged_path(row['id'], row['name'])
        if src is None:
            results.append({**row, 'status': 'blocked', 'reason': 'staged original not found'})
            continue
        digest, size = md5_of(src), src.stat().st_size
        if size != row['size']:
            results.append({**row, 'status': 'blocked',
                            'reason': f'checksum mismatch: stored {size} bytes, Drive said {row["size"]}'})
            continue
        if digest in REFUSED_MD5:
            results.append({**row, 'status': 'excluded', 'reason': 'failed content review'})
            continue
        if row['id'] in existing:
            results.append({**row, 'status': 'already-present', 'md5': digest,
                            'reason': 'source id already in the catalogue'})
            continue
        if digest in by_md5:
            results.append({**row, 'status': 'aliased', 'md5': digest,
                            'reason': f'byte-identical to {by_md5[digest]}'})
            continue
        aid = artwork_id(row['id'], used_ids)
        full, thumb = ASSETS / f'{aid}.webp', ASSETS / f'{aid}-thumb.webp'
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
            'dimensions': identify(src),
            'work': 'reverend-insanity',
            'spoiler': 'unassessed',
            'contentWarnings': [],
            'method': 'not assessed',
            'related': [],
            'hideOriginalFilename': True,
            'md5': digest,
            'classificationEvidence': 'provisional collection filename; individual image review pending',
            'creatorCreditBasis': 'source folder credit; not verified against creator posts',
        }
        catalogue['files'].append(record)
        by_md5[digest] = aid
        existing.add(row['id'])
        imported.append(aid)
        results.append({**row, 'md5': digest, 'dimensions': record['dimensions'],
                        'artworkId': aid, 'image': record['image'],
                        'thumbnail': record['thumbnail'], 'status': 'imported'})
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    RECONCILE.write_text('\n'.join(json.dumps(r, ensure_ascii=False) for r in results) + '\n')
    counts = {}
    for r in results:
        counts[r['status']] = counts.get(r['status'], 0) + 1
    print('status counts:', counts)
    print('imported:', len(imported), ' catalogue files now:', len(catalogue['files']))


def report(plan_path):
    plan, rows = read_plan(plan_path)
    staged = {p.stem for p in STAGING.iterdir() if p.is_file()} if STAGING.exists() else set()
    have = [r for r in rows if r['id'] in staged]
    print(f'plan: {len(plan)} folders, {len(rows)} images, '
          f'{sum(r["size"] for r in rows) / 1e6:.1f} MB')
    print(f'staged and verified: {len(have)} of {len(rows)}; waiting: {len(rows) - len(have)}')
    for folder in plan:
        done = sum(1 for f in folder['files'] if f['id'] in staged)
        print(f'  {done:>3}/{len(folder["files"]):<3} {folder["credit"]}')
    return 0 if len(have) == len(rows) else 1


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    mode, plan_path = sys.argv[1], sys.argv[2]
    if mode == 'stage':
        if len(sys.argv) != 4:
            sys.exit('usage: import-remaining-folders.py stage <plan.json> <drive file id>')
        stage(plan_path, sys.argv[3])
    elif mode == 'settle-any':
        settle_any(plan_path)
    elif mode == 'stage-batch':
        vals = sys.argv[3:]
        if not vals:
            vals = [l.strip() for l in sys.stdin if l.strip()]
        stage_batch(plan_path, vals)
    elif mode == 'build':
        build(plan_path)
    elif mode == 'report':
        return report(plan_path)
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    sys.exit(main())
