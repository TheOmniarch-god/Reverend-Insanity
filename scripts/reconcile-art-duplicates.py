#!/usr/bin/env python3
"""Private duplicate / alias / near-variant reconciliation for the art catalogue.

This is editorial tooling only; it is never included in the public export.
It does not merge records, infer authorship, confirm subjects, or grant
publication rights. Exact matches are byte comparisons of *optimized
derivatives*, not proof that two Drive originals were identical. Near
variants are only candidates for individual visual review.
"""
import hashlib
import json
import subprocess
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
MANIFEST = ROOT / 'research/art/manifest'
ASSETS = ROOT / 'assets/collection'

# Nine Big/Mid entries whose folderId was null. Each ID was resolved by an
# exact folderName match in the Big/Mid tier listing on 2026-11-15.
FOLDER_RESOLUTIONS = {
    'artist-117': '1t4wqsk5Gz5HyC4vtNJ-6yyVxPAdctxow',
    'artist-118': '1w-XkgmgDABMHsw_DleJRhbiryqpK32lt',
    'artist-119': '15wxd3amzWG5UVfadWPGsIUNEWm7jBhBr',
    'artist-120': '1RNXb60pPqLireuyxk2nXdtnwTieOzygi',
    'artist-121': '1mDAmHn48Hqu8uIPkqQgyP8zQ3lHphhOS',
    'artist-122': '1hFUA1SSEHvddDdLAAmzip-sRUsethTNi',
    'artist-123': '12XtdSEGTYQnYZ_IRjji4R9x4BMsonYCT',
    'artist-124': '1CpSK83b4leweGhXB9Isjg3pBAItY-Yu_',
    'artist-125': '12PBzhPfpj0U385IdzV9putXsnsy6dGtl',
}
TIER_FOLDER = '1AsZm0H220vuS-iiC9kU7PQ0CygjUa43M'
SCOPE = (
    'Exact comparisons are of optimized local WebP derivative bytes, not Drive '
    'original bytes; near variants are candidates only. No source record is '
    'merged, no creator attribution, subject confirmation, individual '
    'creator-post investigation, or publication permission is inferred.'
)


def md5_of(path):
    return hashlib.md5(path.read_bytes()).hexdigest()


def dhash(path):
    """64-bit horizontal difference hash from a 9x8 grayscale thumbnail."""
    raw = subprocess.check_output([
        'convert', str(path) + '[0]', '-auto-orient', '-resize', '9x8!',
        '-colorspace', 'gray', '-depth', '8', 'gray:-',
    ])
    if len(raw) != 72:
        raise ValueError(f'unexpected gray sample length {len(raw)} for {path}')
    bits = 0
    for row in range(8):
        for col in range(8):
            left = raw[row * 9 + col]
            right = raw[row * 9 + col + 1]
            bits = (bits << 1) | (1 if right > left else 0)
    return bits


def hamming(a, b):
    return (a ^ b).bit_count()


def main():
    catalogue = json.loads(CATALOGUE.read_text())
    by_id = {f['id']: f for f in catalogue['files']}
    artists = {a['id']: a for a in catalogue['artists']}

    # Make reruns idempotent: recompute annotations from the current assets
    # instead of leaving stale alias/evidence fields behind.
    for f in catalogue['files']:
        f.pop('exactDerivativeAliasOf', None)
        f.pop('aliasEvidence', None)
    for a in catalogue['artists']:
        a.pop('folderResolution', None)

    # 1. Resolve the nine null folder links; keep the original evidence intact.
    folder_rows = []
    for artist_id, folder_id in FOLDER_RESOLUTIONS.items():
        artist = artists[artist_id]
        if artist['folderId'] not in (None, folder_id):
            raise AssertionError(f'{artist_id} resolved to a different folder')
        artist['folderId'] = folder_id
        artist['folderResolution'] = {
            'date': '2026-11-15',
            'method': 'exact folderName match in paginated Big/Mid Drive tier listing',
            'tierFolderId': TIER_FOLDER,
            'scope': 'folder link resolution only; not an attribution or import claim',
        }
        folder_rows.append({
            'artistId': artist_id, 'folderName': artist['folderName'],
            'folderId': folder_id, 'tierFolderId': TIER_FOLDER,
            'status': 'resolved',
            'scope': 'folder link resolution only; no artwork imported',
        })

    # 2. Exact duplicate full-size derivatives. The first record in catalogue
    # order is retained as the canonical derivative for the group.
    groups = defaultdict(list)
    hashes = {}
    for f in catalogue['files']:
        path = ASSETS / Path(f['image']).name
        digest = md5_of(path)
        hashes[f['id']] = digest
        groups[digest].append(f['id'])
    duplicate_groups = {k: v for k, v in groups.items() if len(v) > 1}

    alias_rows = []
    for digest, ids in sorted(duplicate_groups.items()):
        canonical = ids[0]
        for alias in ids[1:]:
            f = by_id[alias]
            f['exactDerivativeAliasOf'] = canonical
            f['aliasEvidence'] = {
                'method': 'md5 of optimized full-size WebP derivative',
                'derivativeMd5': digest,
                'date': '2026-11-15',
                'scope': SCOPE,
            }
            alias_rows.append({
                'artworkId': alias, 'canonicalArtworkId': canonical,
                'derivativeMd5': digest,
                'sourceId': f['sourceId'], 'artist': f['artist'],
                'canonicalSourceId': by_id[canonical]['sourceId'],
                'canonicalArtist': by_id[canonical]['artist'],
                'status': 'exact-derivative-alias-retained',
                'scope': SCOPE,
            })

    # 3. Near-variant candidates. Parallel ImageMagick sampling keeps this
    # reproducible on the private research tree without a Pillow dependency.
    full_paths = {f['id']: ASSETS / Path(f['image']).name
                  for f in catalogue['files']}
    with ThreadPoolExecutor(max_workers=8) as pool:
        signatures = dict(zip(full_paths, pool.map(dhash, full_paths.values())))

    ids = list(full_paths)
    exact_pairs = {
        frozenset((a, b))
        for group in duplicate_groups.values()
        for i, a in enumerate(group) for b in group[i + 1:]
    }
    near = []
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if frozenset((a, b)) in exact_pairs or hashes[a] == hashes[b]:
                continue
            distance = hamming(signatures[a], signatures[b])
            if distance <= 8:
                near.append((distance, a, b))
    near.sort()
    near_rows = [{
        'rank': rank, 'hammingDistance': distance,
        'artworkA': a, 'artworkB': b,
        'artistA': by_id[a]['artist'], 'artistB': by_id[b]['artist'],
        'dimensionsA': by_id[a]['dimensions'], 'dimensionsB': by_id[b]['dimensions'],
        'status': 'near-variant-candidate',
        'scope': 'dHash 64-bit candidate for individual visual review; '
                 'not a merge decision, not original-byte identity',
    } for rank, (distance, a, b) in enumerate(near, 1)]
    # Every candidate is written, not the closest 400. A cap drops the pairs
    # that tie at the threshold, and a real duplicate can sit in that tail: the
    # SIF portrait held at 2480x3508 and again at 1080x1528 is the same drawing
    # at two scales, and it was one of the 92 candidates the old cut discarded.
    # A candidate costs one review row and no decision; an unlisted one is a
    # duplicate the collection never gets told about.

    summary = {
        'date': '2026-11-15',
        'catalogueArtists': len(catalogue['artists']),
        'catalogueSourceRecords': len(catalogue['files']),
        'distinctFullSizeDerivatives': len(groups),
        'exactDuplicateGroups': len(duplicate_groups),
        'exactDerivativeAliasesRetained': len(alias_rows),
        'folderLinksResolved': len(folder_rows),
        'nearVariantCandidatePairs': len(near),
        'nearVariantPairsRecorded': len(near_rows),
        'nearVariantThreshold': 8,
        'scope': SCOPE,
        'relationToLostSnapshot': (
            'The lost four-reconciled checkpoint reported 1,566 source records, '
            '1,541 distinct derivatives and 25 retained exact-derivative aliases. '
            'After the recovered occ Fang Yuan (p1).webp source, this branch had '
            '1,567 source records, 1,542 distinct derivatives and the same 25 '
            'aliases. The current run measures {sources} source records and '
            '{distinct} distinct derivatives; the 111 later Mid-queue imports '
            'added 111 unique full-size derivatives and no new exact-derivative '
            'aliases. Aliases are retained as annotations, not merged records '
            'or deleted derivatives.'
        ).format(sources=len(catalogue['files']), distinct=len(groups)),
    }

    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    (MANIFEST / 'folder-link-reconciliation-2026-11-15.jsonl').write_text(
        '\n'.join(json.dumps(r, ensure_ascii=False) for r in folder_rows) + '\n')
    (MANIFEST / 'exact-derivative-alias-reconciliation-2026-11-15.jsonl').write_text(
        '\n'.join(json.dumps(r, ensure_ascii=False) for r in alias_rows) + '\n')
    (MANIFEST / 'near-variant-review-2026-11-15.jsonl').write_text(
        '\n'.join(json.dumps(r, ensure_ascii=False) for r in near_rows) + '\n')
    (MANIFEST / 'duplicate-audit-summary-2026-11-15.json').write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
