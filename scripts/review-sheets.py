#!/usr/bin/env python3
"""Build labelled contact sheets for reviewing artworks nobody has looked at yet.

The catalogue has 527 records with no subject. They are not a backlog of sloppy
work: `identify-artworks.py` refuses to fill them precisely because a filename
pass cannot see whether a figure is in the frame, and a reviewer chose to leave
them blank. Closing them needs someone to look at the pictures.

Looking needs a surface. This produces it: numbered tiles, a sidecar table that
maps each number back to a record, and a template in the shape
`manifest/visual-naming.jsonl` already uses, so a review can be written straight
into the pipeline that applies it.

  python3 scripts/review-sheets.py                       # report what is left
  python3 scripts/review-sheets.py --artist artist-102   # sheets for one artist
  python3 scripts/review-sheets.py --all                 # every artist, in turn
  python3 scripts/review-sheets.py --limit 36            # one sheet only

Output goes to research/art/manifest/review-sheets/:

  <artifact>-sheet-01.png     numbered tiles, 6 to a row
  review-queue.tsv            number -> record id, source filename, title
  decisions.template.jsonl    one row per record, ready to fill and rename

Every tile is labelled with a global number that is stable for this run and the
same number in all three files, so a reviewer can say "41 and 42 are the same
figure" and the note resolves to record ids without counting tiles twice.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / 'research/art/catalogue.json'
OUT = ROOT / 'research/art/manifest/review-sheets'

# ImageMagick's default font is not installed here; naming one explicitly is what
# makes the tile numbers legible instead of an `unable to read font` failure.
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def gaps(files, reason):
    if reason == 'all':
        # A whole collection, not just its gaps. Naming an artist's work is a
        # review of what is there, not only of what is missing: a record whose
        # subject the import guessed from a filename can be wrong, and nobody
        # will notice while the sheet only ever shows the blanks.
        return list(files)
    if reason == 'unnamed':
        return [f for f in files if not f.get('subjects')]
    if reason == 'placeholder':
        return [f for f in files
                if re.match(r'^(Reverend Insanity artwork|Fang Yuan — artwork|Artwork by .* —) \d+$',
                            f['title'])]
    if reason == 'untitled':
        # A machine placeholder standing in for a name, whether or not the
        # figure in the picture has already been identified.
        return [f for f in files
                if re.match(r'^(Reverend Insanity artwork|Fang Yuan — artwork|Artwork by .* —) \d+$',
                            f['title'])]
    raise SystemExit(f'unknown --reason {reason}')


def fingerprint_clusters(ids):
    """Group records that are the same picture or a variant of it.

    A reviewer naming tile 145 should not have to name 146-152 separately when
    they are the same figure from the same sequence. Clustering uses the
    signatures that already exist, so it adds no new evidence: it only says
    "these are near-identical pictures", which a reviewer confirms or splits.
    """
    from itertools import combinations
    sig = ROOT / 'research/art/manifest/artwork-signatures.json'
    if not sig.is_file():
        return {i: i for i in ids}
    records = {r['id']: r for r in json.loads(sig.read_text())['records']}
    pool = [records[i] for i in ids if i in records]

    def hamming(a, b):
        return bin(int(a, 16) ^ int(b, 16)).count('1')

    def correlation(a, b):
        x, y = bytes.fromhex(a), bytes.fromhex(b)
        n = len(x)
        mx, my = sum(x) / n, sum(y) / n
        vx = sum((v - mx) ** 2 for v in x)
        vy = sum((v - my) ** 2 for v in y)
        if vx == 0 or vy == 0:
            return 1.0 if a == b else 0.0
        return sum((u - mx) * (v - my) for u, v in zip(x, y)) / ((vx * vy) ** 0.5)

    parent = {r['id']: r['id'] for r in pool}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in combinations(pool, 2):
        # The LOOK gate from artwork-signatures.py: same structure, same tone
        # shape. Deliberately looser than HIGH, because a reviewer sees the
        # group and splits it -- a wrong merge costs a glance, not a lost record.
        if hamming(a['dhash'], b['dhash']) <= 8 and correlation(a['tone'], b['tone']) >= 0.97:
            ra, rb = find(a['id']), find(b['id'])
            if ra != rb:
                parent[rb] = ra
    return {i: find(i) for i in ids}


def natural(name):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', name)]


def build_labelled(rows, path, columns, tile):
    """Montage with the global queue number burned into each tile's caption."""
    tmp = path.with_suffix('.tiles')
    tmp.mkdir(exist_ok=True)
    inputs = []
    for row in rows:
        stamped = tmp / f"{row['n']:04d}.png"
        subprocess.run([
            'convert', str(ROOT / row['thumbnail'].lstrip('/')),
            '-resize', f'{tile}x{tile}',
            '-background', '#000000', '-gravity', 'north',
            '-splice', f'0x34', '-gravity', 'northwest',
            '-font', FONT, '-fill', '#ffd479', '-pointsize', '26',
            '-annotate', '+8+4', str(row['n']),
            str(stamped)], check=True, capture_output=True)
        inputs.append(str(stamped))
    columns = min(columns, len(inputs))
    # Tiles are already the right size; -geometry only adds the gutter. Passing
    # WxH here is rejected as an invalid geometry, and re-resizing would blur
    # the numbers that were just burned in.
    subprocess.run(['montage', *inputs, '-tile', f'{columns}x',
                    '-geometry', '+6+6', '-background', '#1b1b1f',
                    str(path)], check=True, capture_output=True)
    for f in tmp.iterdir():
        f.unlink()
    tmp.rmdir()


def main():
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--artist', help='one artist id, e.g. artist-102')
    parser.add_argument('--all', action='store_true', help='every artist with gaps')
    parser.add_argument('--reason', default='unnamed',
                        choices=['unnamed', 'placeholder', 'untitled', 'all'])
    parser.add_argument('--per-sheet', type=int, default=36)
    parser.add_argument('--columns', type=int, default=6)
    parser.add_argument('--tile', type=int, default=210)
    parser.add_argument('--limit', type=int, help='cap the number of records')
    args = parser.parse_args()

    catalogue = json.loads(CATALOGUE.read_text())
    files = catalogue['files']
    artists = {a['id']: a['name'] for a in catalogue['artists']}
    pending = gaps(files, args.reason)

    if not (args.artist or args.all):
        tally = {}
        for f in pending:
            tally[f['artist']] = tally.get(f['artist'], 0) + 1
        print(f'{len(pending)} record(s) need a {args.reason} review, '
              f'across {len(tally)} artist collection(s):')
        for artist, count in sorted(tally.items(), key=lambda kv: -kv[1]):
            total = sum(1 for f in files if f['artist'] == artist)
            print(f'  {artist}  {artists.get(artist, "?")[:24]:26s} {count:4d} of {total:4d}')
        print('\nRun again with --artist <id> or --all to build review sheets.')
        return

    if args.artist:
        pending = [f for f in pending if f['artist'] == args.artist]
        assert pending, f'{args.artist} has no {args.reason} records'
    pending.sort(key=lambda f: (f['artist'], natural(f['originalFilename'])))
    clusters = fingerprint_clusters([f['id'] for f in pending])
    if args.limit:
        pending = pending[:args.limit]

    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for n, f in enumerate(pending, 1):
        rows.append({'n': n, 'id': f['id'], 'artist': f['artist'],
                     'title': f['title'], 'originalFilename': f['originalFilename'],
                     'thumbnail': f['thumbnail'], 'categories': f['categories']})

    label = args.artist or 'all'
    sheets = [rows[i:i + args.per_sheet] for i in range(0, len(rows), args.per_sheet)]
    for index, chunk in enumerate(sheets, 1):
        path = OUT / f'{label}-sheet-{index:02d}.png'
        build_labelled(chunk, path, args.columns, args.tile)
        print(f'  {path.relative_to(ROOT)}  ({len(chunk)} tiles, '
              f'{chunk[0]["n"]}–{chunk[-1]["n"]})')

    # A cluster is a set of tiles that are the same picture or a variant. Naming
    # one names them all, which is where most of the reviewer's time goes.
    sizes = {}
    for row in rows:
        row['group'] = clusters.get(row['id'], row['id'])
        sizes[row['group']] = sizes.get(row['group'], 0) + 1

    queue = OUT / 'review-queue.tsv'
    with queue.open('w') as fh:
        fh.write('n\tid\tartist\ttitle\tsource_filename\tgroup\tgroup_size\n')
        for row in rows:
            fh.write(f"{row['n']}\t{row['id']}\t{row['artist']}\t{row['title']}"
                     f"\t{row['originalFilename']}\t{row['group']}\t{sizes[row['group']]}\n")

    grouped = {g: n for g, n in sizes.items() if n > 1}
    if grouped:
        covered = sum(grouped.values())
        print(f'\n{len(grouped)} group(s) of near-identical pictures cover {covered} '
              f'of the {len(rows)} queued records; naming one tile names its group.')

    # One decision per group, not per tile: a line that names every sibling of
    # its group would otherwise be written for each sibling too, and applying
    # that would name the same records several times.
    template = OUT / 'decisions.template.jsonl'
    with template.open('w') as fh:
        for row in rows:
            siblings = [r['id'] for r in rows if r['group'] == row['group']]
            if row['id'] != siblings[0]:
                continue
            fh.write(json.dumps({
                'artist': row['artist'],
                'ids': siblings,
                'title': '',
                'subjects': [],
                'categories': row['categories'],
                'note': f"sheet {label}, tile {row['n']}"
                        + (f" and {len(siblings) - 1} near-identical tile(s)" if len(siblings) > 1 else "")
                        + ": ",
            }, ensure_ascii=False) + '\n')

    print(f'\n{len(rows)} record(s) queued -> {OUT.relative_to(ROOT)}')
    print(f'  {queue.name}              number -> record, for cross-checking a note')
    print(f'  {template.name}   fill the blanks, then run:')
    print('    python3 scripts/name-from-sight.py            # dry run')
    print('    python3 scripts/name-from-sight.py --apply    # write the catalogue')


if __name__ == '__main__':
    main()
