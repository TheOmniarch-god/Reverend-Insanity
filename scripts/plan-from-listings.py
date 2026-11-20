#!/usr/bin/env python3
"""Turn folder listings into an import plan, crediting each folder its own artist.

`listing-*.jsonl` records what a Drive folder actually holds. The plan is what the
importer reads: a list of folders, each carrying the artist record that owns it and
one row per file with the id, the name and the byte count Drive reported.

Two rules, both learned the hard way:

  * Credit and artist id are never typed by hand. A folder is matched to the artist
    record whose `folderId` is that folder -- the map is the only authority. A folder
    with no artist record is reported and left out of the plan, never guessed.
  * A Drive id is a picture, not a listing. The same file can sit in two creator
    folders; it enters the plan once.

  python3 scripts/plan-from-listings.py collect <tier> <folderId> "<credit>" <files.json>
  python3 scripts/plan-from-listings.py record <tier> "<credit>" <batch.json>   # {folderId: [[id, name, size], ...]}
  python3 scripts/plan-from-listings.py plan <out.json> <listing.jsonl>... <catalogue.json>
"""
import json
import sys
from pathlib import Path

IMAGE_EXTS = {'.jpg', '.jpeg', '.jfif', '.jpe', '.png', '.webp', '.gif', '.bmp', '.avif'}

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'research/art/manifest/remaining-folders-2026-11-15'


def folder_key(folder_id):
    """The short key the importer uses to disambiguate same-named files."""
    return folder_id[-6:].lower()


def read_rows(path):
    rows = []
    for line in Path(path).read_text().splitlines():
        if line.strip():
            rows.append(json.loads(line))
    return rows


def collect(tier, folder_id, credit, files_path):
    """Write a listing row straight from a connector list_files response."""
    blob = json.loads(Path(files_path).read_text())
    entries = blob.get('files') or blob.get('items') or blob
    files, children, other = [], [], []
    for e in entries:
        fid = e.get('id')
        name = e.get('name') or e.get('title') or ''
        mime = e.get('mimeType') or e.get('mime_type') or ''
        if not fid:
            continue
        if mime.endswith('folder'):
            children.append(fid)
            continue
        size = e.get('size')
        if size is None:
            other.append(name)
            continue
        files.append([fid, name, int(size)])
    row = {'folder': folder_id, 'credit': credit, 'tier': tier, 'files': files}
    if children:
        row['childFolders'] = sorted(set(children))
    out = MANIFEST / {
        'Big/Mid': 'listing-big-mid.jsonl',
        'Small/Mid': 'listing-small-mid.jsonl',
        'Small/Low': 'listing-small-low.jsonl',
    }[tier]
    rows = [r for r in (read_rows(out) if out.exists() else []) if r.get('folder') != folder_id]
    rows.append(row)
    out.write_text('\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n')
    print(f'{out.name}: +{len(files)} images ({len(children)} subfolders) for {credit}')
    if other:
        print('  no size reported:', ', '.join(other[:6]))


TIER_LISTING = {
    'Big/Mid': 'listing-big-mid.jsonl',
    'Small/Mid': 'listing-small-mid.jsonl',
    'Small/Low': 'listing-small-low.jsonl',
}


def record(tier, credit, batch_path):
    """Record listings read off the connector, replacing what an earlier read wrote.

    `collect` takes one folder's own response; reading fifty folders that way
    means saving fifty response bodies, when the same facts fit in one object
    keyed by folder id holding [id, name, byteCount] triples.

    A collection folder also holds `info.txt` and its own subfolders, and only a
    picture can be imported: a non-image that reached the plan would be staged
    against a plan row and then fail the convert step.
    """
    batch = json.loads(Path(batch_path).read_text())
    out = MANIFEST / TIER_LISTING[tier]
    existing = read_rows(out) if out.exists() else []
    by_folder = {r['folder']: r for r in existing}

    added = images = 0
    skipped, empty = [], []
    for folder, entry in batch.items():
        # A batch names one credit for every folder it holds, but the folders in
        # a tier are different artists: an entry can carry its own credit, and
        # the call's credit is the fallback for the folders that do not.
        files, credit = (entry['files'], entry.get('credit') or credit) \
            if isinstance(entry, dict) else (entry, credit)
        keep = [f for f in files if Path(f[1]).suffix.lower() in IMAGE_EXTS]
        skipped.extend(f'{f[1]}' for f in files if f not in keep)
        clean = [[f[0], f[1], int(f[2])] for f in keep]
        for row in clean:
            assert len(row) == 3 and isinstance(row[1], str) and row[1], f'bad row for {folder}: {row}'
        if not clean:
            empty.append(folder)
            continue
        by_folder[folder] = {'folder': folder, 'credit': credit, 'tier': tier, 'files': clean}
        added += 1
        images += len(clean)

    out.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in by_folder.values()))
    print(f'{out.name}: {added} folder(s) recorded, {images} image(s), {len(by_folder)} folder(s) total')
    if skipped:
        print(f'  skipped {len(skipped)} non-image(s): {", ".join(sorted(set(skipped))[:4])}')
    for folder in empty:
        print(f'  {folder}: holds no image, not recorded')


def plan(out_path, listing_paths, catalogue_path):
    catalogue = json.loads(Path(catalogue_path).read_text())
    artists = {a['id']: a for a in catalogue['artists']}
    by_folder = {}
    for aid, a in artists.items():
        fid = a.get('folderId')
        if fid:
            by_folder[fid] = (aid, a)

    seen_folder, seen_file = set(), set()
    out, unmatched, duplicates = [], [], 0
    # A later listing for the same folder replaces an earlier one.
    rows = {}
    for p in listing_paths:
        for r in read_rows(p):
            rows[r['folder']] = r
    for folder_id, r in rows.items():
        if folder_id in seen_folder:
            continue
        seen_folder.add(folder_id)
        credit = r['credit']
        hit = by_folder.get(folder_id)
        if hit is None:
            name = r.get('folderName') or credit
            want = name if name.startswith('Art by ') else f'Art by {name}'
            hit = next(((aid, a) for aid, a in artists.items()
                        if a.get('folderName') == want or a.get('name') == name), None)
        if hit is None:
            unmatched.append((folder_id, credit))
            continue
        aid, artist = hit
        files = []
        for row in r['files']:
            fid, name, size = row[0], row[1], row[2]
            if fid in seen_file:
                duplicates += 1
                continue
            seen_file.add(fid)
            files.append({'id': fid, 'name': name, 'size': int(size)})
        if not files:
            continue
        out.append({
            'folderId': folder_id,
            'folderKey': folder_key(folder_id),
            'credit': artist.get('folderName') or credit,
            'artist': aid,
            'files': files,
        })
    Path(out_path).write_text(json.dumps(out, ensure_ascii=False, indent=0) + '\n')
    images = sum(len(f['files']) for f in out)
    print(f'plan: {len(out)} folders, {images} images')
    if duplicates:
        print(f'  {duplicates} file(s) already listed under another folder')
    if unmatched:
        print(f'  {len(unmatched)} folder(s) have no artist record:')
        for fid, credit in unmatched:
            print(f'    {fid}  {credit}')


def main(argv):
    cmd = argv[0]
    if cmd == 'collect':
        collect(*argv[1:5])
    elif cmd == 'record':
        record(*argv[1:4])
    elif cmd == 'plan':
        plan(argv[1], argv[2:-1], argv[-1])
    else:
        sys.exit(f'unknown command: {cmd}\n\n{__doc__}')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
