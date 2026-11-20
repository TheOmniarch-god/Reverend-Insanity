#!/usr/bin/env python3
"""Attach the Drive folder id to the artist record that owns it.

An artist record carries `folderId: null` until its folder has been found in the
tier listing. Until then the importer cannot credit the folder to anyone, and the
gallery cannot tell "collected but not imported" from "empty".

This reads a listing of one tier folder -- [[folderId, folderName], ...] in the
order Drive returned it -- and fills `folderId` on the artist whose name matches.
Two rules, both the same as scripts/plan-from-listings.py:

  * The name is the only evidence used. A near match is reported, never applied;
    a folder whose name matches no artist is reported as missing, never given to
    the closest artist.
  * A folder already claimed by another artist is left alone. One folder holding
    two artists' work is a review decision, not a script's.

  python3 scripts/register-folders.py <tier-list.json> [--apply]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'


def unescape(text):
    """`artists.json` stores non-ASCII as literal \\uXXXX escapes."""
    if '\\u' not in text:
        return text
    return re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), text)


def key(name):
    """Compare names the way a reader would: spacing is not significant.

    The Drive listing writes `Art  by aaafledn` (two spaces), `Art by 🐟赤` (no
    space before the emoji) and `Art by 花满堂`; the inventory writes the same
    names with different spacing again. Only the characters carry meaning.
    """
    return re.sub(r'\s+', '', unescape(name)).lower()


def main(argv):
    tier_path = Path(argv[0])
    apply = '--apply' in argv[1:]
    tier = json.loads(tier_path.read_text())

    catalogue = json.loads(CATALOGUE.read_text())
    artists = catalogue['artists']
    by_key = {}
    for a in artists:
        by_key.setdefault(key(a.get('folderName') or f"Art by {a['name']}"), []).append(a)
    claimed = {a['folderId'] for a in artists if a.get('folderId')}

    resolved, missing, ambiguous = [], [], []
    for folder_id, folder_name in tier:
        hit = by_key.get(key(folder_name)) or []
        if not hit:
            missing.append((folder_id, folder_name))
            continue
        if len(hit) > 1:
            ambiguous.append((folder_id, folder_name, [a['id'] for a in hit]))
            continue
        artist = hit[0]
        if artist.get('folderId') == folder_id:
            continue
        if artist.get('folderId'):
            ambiguous.append((folder_id, folder_name,
                              [f"{artist['id']} already holds {artist['folderId']}"]))
            continue
        if folder_id in claimed:
            ambiguous.append((folder_id, folder_name, ['folder already claimed']))
            continue
        claimed.add(folder_id)
        resolved.append((artist, folder_id))

    for artist, folder_id in resolved:
        print(f"  {artist['id']}  {artist['name']:<24} <- {folder_id}")
    print(f'\n{len(resolved)} artist record(s) matched, {len(missing)} folder(s) with no '
          f'artist record, {len(ambiguous)} left for review')
    for folder_id, folder_name in missing:
        print(f'  MISSING  {folder_id}  {folder_name}')
    for folder_id, folder_name, why in ambiguous:
        print(f'  REVIEW   {folder_id}  {folder_name}  ({", ".join(why)})')

    if not apply:
        print('\ndry run: re-run with --apply to write the catalogue')
        return 0
    for artist, folder_id in resolved:
        artist['folderId'] = folder_id
        artist['folderSource'] = 'captured 2026-11-15 from the Small/Mid tier folder listing'
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=1) + '\n')
    print(f'\ncatalogue written; {len(resolved)} folder id(s) attached')
    return 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1:]))
