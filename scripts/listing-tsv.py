#!/usr/bin/env python3
"""Append one folder's file listing to a listing-*.jsonl, from a compact TSV.

The Drive listing arrives as a big JSON blob, which is expensive to retype. This
takes the three columns that actually matter, one line per file:

    <Drive id>|<name>|<size>        ("size" may also be "folder" or "other")

and writes the row in the shape the plan builder reads:

    {"folder": <id>, "credit": "Art by ...", "tier": ..., "files": [[id, name, size]], ...}

Usage:  python3 scripts/listing-tsv.py <tier> <folderId> <credit> <tsv> [options]

  --out PATH            listing jsonl to append to (default: the tier's own file)
  --child ID            a subfolder to record in childFolders (repeatable)
  --folder-name NAME    folder display name, when the credit text is not it

Rows are de-duplicated on folder id: re-running for a folder replaces its row.
A file repeats across creator folders all the time, so rows are keyed on folder
id alone, never on filename.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'research/art/manifest/remaining-folders-2026-11-15'

DEFAULT_OUT = {
    '0/High': 'listing-0-high.jsonl',
    '0/Mid': 'listing-0-mid.jsonl',
    '0/Low': 'listing-0-low.jsonl',
    'Big/Mid': 'listing-big-mid.jsonl',
    'Small/Mid': 'listing-small-mid.jsonl',
    'Small/Low': 'listing-small-low.jsonl',
}

IMAGE_EXTS = {'.jpg', '.jpeg', '.jfif', '.jpe', '.png', '.webp', '.gif', '.bmp', '.avif'}


def parse_args(argv):
    tier, folder_id, credit, tsv = argv[0], argv[1], argv[2], argv[3]
    out = DEFAULT_OUT.get(tier, f"listing-{tier.replace('/', '-').lower()}.jsonl")
    children, folder_name = [], None
    rest = argv[4:]
    i = 0
    while i < len(rest):
        flag = rest[i]
        if flag == '--out':
            out = rest[i + 1]; i += 2
        elif flag == '--child':
            children.append(rest[i + 1]); i += 2
        elif flag == '--folder-name':
            folder_name = rest[i + 1]; i += 2
        else:
            sys.exit(f'unknown option: {flag}')
    return tier, folder_id, credit, Path(tsv), Path(out), children, folder_name


def read_rows(path):
    if not path.exists():
        return []
    rows = []
    for line in path.read_text().splitlines():
        if line.strip():
            rows.append(json.loads(line))
    return rows


def main(argv):
    tier, folder_id, credit, tsv_path, out_path, children, folder_name = parse_args(argv)
    files, folders, other = [], [], []
    for line in tsv_path.read_text().splitlines():
        if not line.strip():
            continue
        parts = line.rstrip('\n').split('|')
        if len(parts) < 3:
            sys.exit(f'bad row (want id|name|size): {line!r}')
        fid, name, size = parts[0].strip(), parts[1].strip(), parts[2].strip()
        if size == 'folder':
            folders.append([fid, name])
            continue
        if size == 'other' or not size.isdigit():
            other.append([fid, name, size])
            continue
        if Path(name).suffix.lower() not in IMAGE_EXTS:
            other.append([fid, name, size])
            continue
        files.append([fid, name, int(size)])
    # A subfolder is not an image; the plan must never try to download it.
    for fid, name in folders:
        children.append(fid)
    row = {'folder': folder_id, 'credit': credit, 'files': files}
    if tier:
        row['tier'] = tier
    if folder_name:
        row['folderName'] = folder_name
    if children:
        row['childFolders'] = sorted(set(children))

    OUT = out_path if out_path.is_absolute() else MANIFEST / out_path
    rows = [r for r in read_rows(OUT) if r.get('folder') != folder_id]
    rows.append(row)
    OUT.write_text('\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n')
    total = sum(len(r['files']) for r in rows)
    print(f'{OUT.name}: {len(rows)} folders, {total} images')
    print(f'  this folder: {len(files)} images, {len(folders)} subfolders, {len(other)} other')
    if other:
        print('  skipped:', ', '.join(n for _, n, _ in other[:6]) +
              (' ...' if len(other) > 6 else ''))


if __name__ == '__main__':
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    main(sys.argv[1:])
