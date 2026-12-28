#!/usr/bin/env python3
"""Perceptual fingerprints for the artwork catalogue, and a matcher for new images.

The duplicate review so far has been visual: a reviewer opens contact sheets and
records what they recognise. That does not scale to a few thousand images from a
second source, and it cannot answer the only question that matters before
importing anything -- "is this picture already on the site?"

Two cheap fingerprints answer it without a reviewer:

  dhash   256-bit difference hash (17x16 samples, 16x16 output). Compares
          structure: which side of each neighbouring pixel pair is brighter.
          Survives rescaling and re-encoding, and ignores palette entirely.
  tone    16x16 greyscale levels (256 bytes), compared by Pearson correlation
          rather than by absolute difference: a repost that was darkened or
          brightened keeps its tone *shape*, and an absolute gate rejected those
          (a 12%-darker re-encode scored 5.3 against a limit of 4 despite being
          the same picture). Correlation is also scale-free, so it separates
          cleanly -- measured over the same 350 reviewed pairs: same picture
          never fell below 0.997, different pictures sat at a median of 0.880
          with a tenth below 0.447.

Known limit: this is not crop-invariant. A repost that was cropped to a
different region of the picture shifts the sample grid and reads as new (a 90%
crop scored 83 bits, against 2 for a re-encode). Crops are common in reposts, so
a "different" verdict means "no exact-form match was found", not "not the same
picture" -- re-check a doubtful file by cropping the candidate and running the
check again.

Thresholds are calibrated, not guessed. Against the 350 pairs in
manifest/duplicate-review-2026-11-16.jsonl, where a reviewer had already
recorded a verdict for each pair:

  HIGH   dhash<=4, corr>=.97  2 of 245 "different pictures" flagged (0.8% false
                               alarm); 60 of 70 "same picture" caught
  LOOK   dhash<=8, corr>=.97  23 of 245 flagged (9.4%); 67 of 70 caught (96%)

"same artwork, visible variant" is a different verdict on purpose: those are
distinct recrops and recolours that belong on the site as their own records, so
counting them as duplicates would be wrong -- 7 of 35 land in HIGH, which is the
honest limit of a structural hash.

This reports in two tiers and never merges or drops anything: HIGH means the
file is almost certainly already on the site, LOOK means it needs a reviewer.
The cost of a false HIGH is a lost artwork; the cost of a false LOOK is a few
seconds of review. Only the reviewer decides.

Both come from the published WebP derivatives, so every catalogue record has one
and a candidate file only needs to be readable by ImageMagick. No network, no
new dependency, no hand labelling.

Usage:
  python3 scripts/artwork-signatures.py build
      Recompute every record's fingerprints into manifest/artwork-signatures.json.
  python3 scripts/artwork-signatures.py check <image> [<image> ...]
      Report, for each file, the closest catalogue records and whether the file
      is already on the site.
  python3 scripts/artwork-signatures.py scan <dir>
      Sort a whole folder of candidate images into HIGH / LOOK / new, and write
      research/art/manifest/external-match-report.tsv. This is the bulk path.
  python3 scripts/artwork-signatures.py report
      List catalogue groups that look like the same picture, for review.
"""
import json
import subprocess
import sys
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / 'research/art/catalogue.json'
SIGNATURES = ROOT / 'research/art/manifest/artwork-signatures.json'

DW, DH = 17, 16        # dhash samples one row/column wider than its output
CW, CH = 16, 16        # tone grid
# Bump whenever the sample grid or the hash changes, so a rebuild cannot keep
# signatures computed by an older method -- they are not comparable.
VERSION = 2

# See the module docstring for how these were measured against the human review.
HIGH_DHASH = 4         # bits, of 256
LOOK_DHASH = 8         # bits, of 256
SAME_TONE = 0.97       # Pearson correlation of the tone grids


def _gray(path, w, h):
    """Raw greyscale bytes at exactly w x h, via ImageMagick."""
    out = subprocess.run(
        ['convert', str(path), '-colorspace', 'Gray', '-resize', f'{w}x{h}!',
         '-depth', '8', 'gray:-'],
        capture_output=True, check=True)
    if len(out.stdout) != w * h:
        raise ValueError(f'{path}: expected {w * h} bytes, got {len(out.stdout)}')
    return out.stdout


def fingerprints(path):
    """(dhash hex, tone hex, aspect) for one image file."""
    wide = _gray(path, DW, DH)
    bits = 0
    for row in range(DH):
        base = row * DW
        for col in range(DW - 1):
            bits = (bits << 1) | (1 if wide[base + col] > wide[base + col + 1] else 0)
    tone = _gray(path, CW, CH)
    return {'dhash': f'{bits:064x}', 'tone': tone.hex()}


def hamming(a, b):
    return bin(int(a, 16) ^ int(b, 16)).count('1')


def tone_distance(a, b):
    """1 - Pearson correlation of two tone grids. Lower means more alike."""
    x, y = bytes.fromhex(a), bytes.fromhex(b)
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    vx = sum((v - mx) ** 2 for v in x)
    vy = sum((v - my) ** 2 for v in y)
    if vx == 0 or vy == 0:
        # A flat grid has no shape to compare. Only an identical flat grid matches.
        return 0.0 if a == b else 1.0
    cov = sum((u - mx) * (v - my) for u, v in zip(x, y))
    return 1.0 - cov / ((vx * vy) ** 0.5)


def compare(candidate, record):
    return (hamming(candidate['dhash'], record['dhash']),
            tone_distance(candidate['tone'], record['tone']))


def load_catalogue():
    return json.loads(CATALOGUE.read_text())


def build():
    catalogue = load_catalogue()
    existing = {}
    if SIGNATURES.is_file():
        try:
            existing = {r['id']: r for r in json.loads(SIGNATURES.read_text())['records']}
        except (ValueError, KeyError):
            existing = {}

    records, reused, failed = [], 0, []
    for n, entry in enumerate(catalogue['files'], 1):
        source = ROOT / entry['thumbnail'].lstrip('/')
        known = existing.get(entry['id'])
        # Fingerprints depend only on the published derivative, so a record whose
        # file has not changed keeps its signature and the rebuild stays cheap.
        if (known and known.get('v') == VERSION and known.get('image') == entry['image']
                and known.get('mtime') == source.stat().st_mtime_ns):
            # Titles and artist labels are editorial metadata, not fingerprint
            # inputs. Keep the expensive hashes, but refresh their display fields
            # so a catalogue rename cannot leave reports showing stale labels.
            records.append({**known, 'artist': entry['artist'], 'title': entry['title']})
            reused += 1
            continue
        try:
            fp = fingerprints(source)
        except (subprocess.CalledProcessError, ValueError) as exc:
            failed.append((entry['id'], str(exc)[:120]))
            continue
        records.append({
            'id': entry['id'],
            'artist': entry['artist'],
            'title': entry['title'],
            'image': entry['image'],
            'mtime': source.stat().st_mtime_ns,
            'v': VERSION,
            **fp,
        })
        if n % 250 == 0:
            print(f'  {n}/{len(catalogue["files"])}…', file=sys.stderr)

    assert not failed, f'{len(failed)} derivatives could not be read: {failed[:3]}'
    SIGNATURES.write_text(json.dumps({
        'generated': 'scripts/artwork-signatures.py build',
        'version': VERSION,
        'method': {'dhash': f'{DW}x{DH} samples -> {DW - 1}x{DH} difference hash, 256 bits',
                   'tone': f'{CW}x{CH} greyscale levels',
                   'source': 'published thumbnail derivatives'},
        'count': len(records),
        'records': records,
    }, indent=0) + '\n')
    print(f'Fingerprinted {len(records)} records ({reused} reused) -> '
          f'{SIGNATURES.relative_to(ROOT)}')


def classify(distance, tone_gap):
    """HIGH / LOOK / different — the reviewer's queue order, not a decision."""
    close = tone_gap <= (1.0 - SAME_TONE)   # tone_gap is 1 - correlation
    if distance <= HIGH_DHASH and close:
        return 'HIGH'
    if distance <= LOOK_DHASH and close:
        return 'LOOK'
    return 'different'


def check(paths):
    sigs = json.loads(SIGNATURES.read_text())['records']
    already = 0
    for name in paths:
        candidate = fingerprints(name)
        ranked = sorted(((*compare(candidate, r), r) for r in sigs), key=lambda x: (x[0], x[1]))
        print(f'\n{name}')
        print(f"  fingerprint dhash={candidate['dhash']}")
        hits = [(d, t, r) for d, t, r in ranked if classify(d, t) != 'different']
        if hits:
            already += 1
            high = [h for h in hits if classify(h[0], h[1]) == 'HIGH']
            print(f"  {'ALREADY ON THE SITE' if high else 'NEEDS A LOOK'} "
                  f"({len(hits)} candidate record(s)):")
            for d, t, r in hits[:5]:
                print(f"    {classify(d, t):9s} dhash={d:3d} corr={1 - t:.4f}  {r['title']}  [{r['id']}]")
        else:
            nearest = ranked[0]
            print(f"  not on the site. nearest: dhash={nearest[0]:3d} corr={1 - nearest[1]:.4f}  "
                  f"{nearest[2]['title']}  [{nearest[2]['id']}]")
    if len(paths) > 1:
        print(f'\n{len(paths)} file(s) checked; {already} look like they are already here, '
              f'{len(paths) - already} would be new.')


def scan(target):
    """Fingerprint a batch of candidate files and sort them into keep/drop.

    This is the shape the Discord question needs: a folder of unknown images in,
    a table saying which of them the site already has. Nothing is imported or
    deleted here -- the table is the evidence a reviewer signs off.
    """
    sigs = json.loads(SIGNATURES.read_text())['records']
    root = Path(target)
    files = sorted(p for p in root.rglob('*')
                   if p.is_file() and p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tif', '.tiff'}) \
        if root.is_dir() else [root]
    assert files, f'no images found under {target}'
    rows, unreadable = [], []
    for n, path in enumerate(files, 1):
        try:
            candidate = fingerprints(path)
        except (subprocess.CalledProcessError, ValueError) as exc:
            unreadable.append((str(path), str(exc)[:100]))
            continue
        best = None
        for r in sigs:
            d, t = compare(candidate, r)
            if best is None or (d, t) < (best[0], best[1]):
                best = (d, t, r)
            if classify(d, t) == 'HIGH' and (best[0], best[1]) > (d, t):
                pass
        d, t, r = best
        tier = classify(d, t)
        # A LOOK-grade near match anywhere outranks a distant best match.
        if tier == 'different':
            for cand in sigs:
                cd, ct = compare(candidate, cand)
                if classify(cd, ct) == 'LOOK':
                    tier, d, t, r = 'LOOK', cd, ct, cand
                    break
        rows.append({'file': str(path), 'verdict': tier, 'dhash': d,
                     'correlation': round(1 - t, 4), 'catalogue_id': r['id'], 'catalogue_title': r['title']})
        if n % 100 == 0:
            print(f'  {n}/{len(files)}…', file=sys.stderr)

    out = ROOT / 'research/art/manifest/external-match-report.tsv'
    with out.open('w') as fh:
        fh.write('file\tverdict\tdhash_difference\tcorrelation\tcatalogue_id\tcatalogue_title\n')
        for row in rows:
            fh.write('\t'.join(str(row[k]) for k in
                               ('file', 'verdict', 'dhash', 'correlation', 'catalogue_id', 'catalogue_title')) + '\n')
    counts = {}
    for row in rows:
        counts[row['verdict']] = counts.get(row['verdict'], 0) + 1
    print(f'{len(rows)} image(s) scanned -> {out.relative_to(ROOT)}')
    print(f"  HIGH (already on the site)  {counts.get('HIGH', 0)}")
    print(f"  LOOK (needs a reviewer)     {counts.get('LOOK', 0)}")
    print(f"  different (would be new)    {counts.get('different', 0)}")
    if counts.get('different'):
        print('  A "different" verdict is not proof the picture is new: cropped reposts '
              'read as new. Re-check a doubtful file by cropping it.')
    if unreadable:
        print(f'  unreadable                  {len(unreadable)}')
        for path, why in unreadable[:5]:
            print(f'    {path}: {why}')


def report():
    sigs = json.loads(SIGNATURES.read_text())['records']
    pairs = []
    for a, b in combinations(sigs, 2):
        d = hamming(a['dhash'], b['dhash'])
        if d > LOOK_DHASH:
            continue
        t = tone_distance(a['tone'], b['tone'])
        if classify(d, t) != 'different':
            pairs.append((classify(d, t), d, t, a, b))
    high = [p for p in pairs if p[0] == 'HIGH']
    print(f'{len(sigs)} records; {len(high)} pairs are very likely the same picture, '
          f'{len(pairs) - len(high)} more need a look')
    for tier, d, t, a, b in sorted(pairs, key=lambda p: (p[0] != 'HIGH', p[1]))[:20]:
        print(f'  {tier:5s} dhash={d:3d} corr={1 - t:.4f}  {a["title"]!r} / {b["title"]!r}')


if __name__ == '__main__':
    # No arguments means "tell me how this works", not "rebuild everything" --
    # a bare invocation should never be the slow, writing path.
    command = sys.argv[1] if len(sys.argv) > 1 else '--help'
    if command in ('--help', '-h', 'help'):
        print(__doc__)
        raise SystemExit(0)
    if command == 'build':
        build()
    elif command == 'check':
        assert len(sys.argv) > 2, 'check needs at least one image path'
        check(sys.argv[2:])
    elif command == 'scan':
        assert len(sys.argv) > 2, 'scan needs a directory or image path'
        scan(sys.argv[2])
    elif command == 'report':
        report()
    else:
        print(__doc__)
        raise SystemExit(2)
