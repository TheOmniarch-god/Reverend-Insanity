#!/usr/bin/env python3
"""Review the near-variant candidate pairs by comparing the images themselves.

The dHash pass in scripts/reconcile-art-duplicates.py only proposes pairs: a
perceptual hash says "these look alike", never "these are the same artwork".
This script settles each proposal with two independent measures on the actual
published derivatives, and records a verdict with its evidence.

No record is merged, renamed or deleted, and no attribution, subject or rights
conclusion is drawn. The output is a review trail plus a list of image
identities that the gallery can state as fact ("the collection holds N copies
of this image").

Private editorial tooling; never published by scripts/export-pages.cjs.

  python3 scripts/review-duplicates.py
"""
import hashlib
import json
import math
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets/collection'
NEAR = ROOT / 'research/art/manifest/near-variant-review-2026-11-15.jsonl'
EXACT = ROOT / 'research/art/manifest/exact-derivative-alias-reconciliation-2026-11-15.jsonl'
OUT = ROOT / 'research/art/manifest/duplicate-review-2026-11-16.jsonl'
GROUPS_OUT = ROOT / 'research/art/manifest/image-identity-groups-2026-11-16.json'

# Thresholds. They are stated in the output so a later reviewer can disagree
# with the line rather than having to reverse-engineer it.
IDENTICAL_MEAN_DIFF = 8.0        # mean |a-b| summed over RGB, of 765
IDENTICAL_OUTLIER_SHARE = 0.0025  # share of pixels differing by more than 30
# The two conditions must agree. Outlier share alone fires on a bare re-encode;
# mean difference alone fires on a shifted copy that is not the same picture.
IDENTICAL_MAX_MEAN_DIFF = 5.0
SAME_PICTURE_NCC = 0.995
VARIANT_NCC = 0.980


def grey64(path):
    """64x64 grey bytes, so two renderings can be correlated numerically."""
    return subprocess.run(
        ['convert', str(path), '-resize', '64x64!', '-colorspace', 'Gray', 'gray:-'],
        capture_output=True, check=True).stdout


def ncc(a, b):
    n = len(a)
    if n != len(b):
        return None
    sa, sb = sum(a), sum(b)
    ssa = sum(x * x for x in a)
    ssb = sum(x * x for x in b)
    dot = sum(x * y for x, y in zip(a, b))
    den = math.sqrt(max(1e-9, (ssa * n - sa * sa)) * (ssb * n - sb * sb))
    return (dot * n - sa * sb) / den if den else None


def full_size_diff(path_a, path_b, size=(1600, 900)):
    """Mean absolute RGB difference and outlier share at a common size."""
    raw = subprocess.run(
        ['convert', str(path_a), '-resize', '%dx%d!' % size, '-depth', '8', 'rgb:-'],
        capture_output=True, check=True).stdout
    raw2 = subprocess.run(
        ['convert', str(path_b), '-resize', '%dx%d!' % size, '-depth', '8', 'rgb:-'],
        capture_output=True, check=True).stdout
    if len(raw) != len(raw2):
        return None, None
    total = 0
    outliers = 0
    for i in range(0, len(raw), 3):
        d = abs(raw[i] - raw2[i]) + abs(raw[i + 1] - raw2[i + 1]) + abs(raw[i + 2] - raw2[i + 2])
        total += d
        if d > 30:
            outliers += 1
    pixels = len(raw) // 3
    return total / pixels, outliers / pixels


def md5(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def verdict_for(pair):
    a = ASSETS / (pair['artworkA'] + '-thumb.webp')
    b = ASSETS / (pair['artworkB'] + '-thumb.webp')
    if not a.is_file() or not b.is_file():
        return {**pair, 'verdict': 'unreviewed', 'reason': 'derivative missing'}
    corr = ncc(grey64(a), grey64(b))
    mean_diff, outlier_share = full_size_diff(a, b)
    if mean_diff is not None and mean_diff <= IDENTICAL_MAX_MEAN_DIFF \
            and outlier_share <= IDENTICAL_OUTLIER_SHARE:
        verdict = 'same image'
        reason = ('pixel-comparable at full size: mean channel difference %.2f of 765, '
                  '%.3f%% of pixels differ beyond encoder noise' % (mean_diff, outlier_share * 100))
    elif corr is not None and corr >= SAME_PICTURE_NCC:
        verdict = 'same picture, different rendering'
        reason = 'correlation %.5f; the framing matches but the encoding or scale differs' % corr
    elif corr is not None and corr >= VARIANT_NCC:
        verdict = 'same artwork, visible variant'
        reason = ('correlation %.5f; the subject and composition match with a crop, colour or '
                  'text overlay difference, so both are kept as separate files' % corr)
    else:
        verdict = 'different pictures'
        reason = ('correlation %.5f; the perceptual hash proposed this pair but the images do not '
                  'show the same artwork, so the candidate is rejected' % (corr if corr else 0.0))
    return {**pair, 'correlation': round(corr, 5) if corr is not None else None,
            'meanChannelDifference': round(mean_diff, 3) if mean_diff is not None else None,
            'outlierPixelShare': round(outlier_share, 5) if outlier_share is not None else None,
            'verdict': verdict, 'reason': reason,
            'scope': ('Verdicts compare published WebP derivatives, not Drive originals. '
                      'No record is merged, renamed or deleted; no attribution, subject or '
                      'rights conclusion follows from an image comparison.')}


def main():
    pairs = [json.loads(line) for line in NEAR.read_text().splitlines() if line.strip()]
    reviewed = []
    for i, pair in enumerate(pairs, 1):
        reviewed.append(verdict_for(pair))
        if i % 40 == 0:
            print('  %d/%d pairs reviewed' % (i, len(pairs)), file=sys.stderr)
    OUT.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in reviewed))

    # Group the images that are provably the same picture, so a gallery can say
    # so once instead of presenting the same picture twice as two works.
    parent = {}

    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for r in reviewed:
        if r['verdict'] != 'same image':
            continue
        parent[find(r['artworkA'])] = find(r['artworkB'])
    clusters = {}
    for node in list(parent):
        clusters.setdefault(find(node), []).append(node)
    groups = [sorted(v) for v in clusters.values() if len(v) > 1]
    groups.sort()
    GROUPS_OUT.write_text(json.dumps({
        'date': '2026-11-16',
        'method': 'published derivative comparison: mean channel difference and correlation at 1600x900',
        'rule': 'same image when both hold: mean channel difference at most %.1f of 765, and '
                'at most %.2f%% of pixels differ beyond encoder noise' % (
                    IDENTICAL_MAX_MEAN_DIFF, IDENTICAL_OUTLIER_SHARE * 100),
        'imageIdentityGroups': groups,
        'artworksInGroups': sum(len(g) for g in groups),
        'note': 'Copies stay as separate catalogue records; the grouping only lets the site say '
                'that the collection holds more than one copy of the same picture.',
    }, indent=1, ensure_ascii=False) + '\n')

    counts = {}
    for r in reviewed:
        counts[r['verdict']] = counts.get(r['verdict'], 0) + 1
    exact = [json.loads(line) for line in EXACT.read_text().splitlines() if line.strip()]
    exact_ok = 0
    for row in exact:
        a = ASSETS / (row['artworkId'] + '.webp')
        b = ASSETS / (row['canonicalArtworkId'] + '.webp')
        if a.is_file() and b.is_file() and md5(a) == md5(b):
            exact_ok += 1
    print('Reviewed %d candidate pairs' % len(reviewed))
    for k in sorted(counts):
        print('  %-36s %d' % (k, counts[k]))
    print('Exact-derivative aliases confirmed by byte identity: %d of %d' % (exact_ok, len(exact)))
    print('Image identity groups: %d covering %d records' % (
        len(groups), sum(len(g) for g in groups)))
    print('Wrote %s and %s' % (OUT.relative_to(ROOT), GROUPS_OUT.relative_to(ROOT)))


if __name__ == '__main__':
    main()
