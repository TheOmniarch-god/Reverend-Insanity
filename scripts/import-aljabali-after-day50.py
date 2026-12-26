#!/usr/bin/env python3
"""Import the supplied post-Day-50 art archive into the gallery.

The 22-image ZIP has a CSV manifest and README. One photo is an existing
catalogue image; the remaining 21 are new. The hashtag-only and Bai Ning Bing
posts do not name an artist, so they stay under the existing uncredited-source
artist record. The First Fate War post caption says "new art from osot"; those
two images are credited to the existing OSOT record with that limited evidence
basis. Run the signatures scan first and visually review any LOOK candidates.
"""
import csv
import hashlib
import json
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STAGING = ROOT / 'manual-download/after-day50'
CATALOGUE = ROOT / 'research/art/catalogue.json'
MATCH_REPORT = ROOT / 'research/art/manifest/aljabali-after-day50-external-match-report.tsv'
AUDIT = ROOT / 'research/art/manifest/aljabali-after-day50-gallery-import-2026-12.jsonl'
ASSETS = ROOT / 'assets/collection'
UNKNOWN_ARTIST_ID = 'artist-294'
UNKNOWN_ARTIST_NAME = 'Unknown artist (X post by @aljabali388)'
OSOT_ID = 'artist-101'


def image_dimensions(path):
    out = subprocess.check_output(['identify', '-format', '%w %h', str(path) + '[0]'], text=True)
    return [int(x) for x in out.split()[:2]]


def convert(source, target, geometry, quality):
    subprocess.check_call([
        'convert', str(source) + '[0]', '-auto-orient', '-resize', geometry,
        '-strip', '-define', 'webp:method=6', '-quality', str(quality), str(target),
    ])


def add_alias(record, source_id):
    aliases = record.setdefault('aliasSourceIds', [])
    if source_id != record['sourceId'] and source_id not in aliases:
        aliases.append(source_id)
        aliases.sort()


def main():
    source_manifest = STAGING / 'manifest.csv'
    if not source_manifest.is_file() or not MATCH_REPORT.is_file():
        raise SystemExit('Extract the supplied ZIP and run the artwork signature scan first.')

    with source_manifest.open(encoding='utf-8-sig', newline='') as fh:
        rows = list(csv.DictReader(fh))
    if len(rows) != 22:
        raise SystemExit(f'Expected 22 manifest rows, found {len(rows)}')

    matches = {}
    with MATCH_REPORT.open(encoding='utf-8', newline='') as fh:
        for row in csv.DictReader(fh, delimiter='\t'):
            file_path = Path(row['file'])
            if not file_path.is_absolute():
                local_path = ROOT / file_path
                file_path = local_path if local_path.exists() else STAGING / file_path
            matches[str(file_path.resolve())] = row
    if len(matches) != 22:
        raise SystemExit(f'Duplicate audit covers {len(matches)} images, expected 22')
    if any(row['verdict'] == 'LOOK' for row in matches.values()):
        raise SystemExit('A LOOK candidate needs visual review before import.')

    catalogue = json.loads(CATALOGUE.read_text(encoding='utf-8'))
    artists = {a['id']: a for a in catalogue['artists']}
    if artists.get(UNKNOWN_ARTIST_ID, {}).get('name') != UNKNOWN_ARTIST_NAME:
        raise SystemExit('Expected uncredited-source artist record is missing or changed.')
    if artists.get(OSOT_ID, {}).get('name') != 'OSOT':
        raise SystemExit('Expected OSOT artist record is missing or changed.')
    files = {f['id']: f for f in catalogue['files']}
    source_ids = {f['sourceId']: f for f in catalogue['files']}
    used_ids = set(files)
    in_archive_hashes = defaultdict(list)

    # Resolve and validate all archive entries before writing catalogue or images.
    for row in rows:
        archive_file = STAGING / row['image_file']
        if not archive_file.is_file():
            raise SystemExit(f'Missing archived photo: {row["image_file"]}')
        row['_path'] = archive_file
        row['_source_id'] = row['source_post_url'].rstrip('/') + '/photo/' + row['image_number_in_post']
        row['_sha256'] = hashlib.sha256(archive_file.read_bytes()).hexdigest()
        row['_match'] = matches.get(str(archive_file.resolve()))
        if row['_match'] is None:
            raise SystemExit(f'No signature decision for {row["image_file"]}')
        if row['posted_by'] != '@aljabali388':
            raise SystemExit(f'Unexpected source account: {row["posted_by"]}')
        in_archive_hashes[row['_sha256']].append(row)

    # Keep only evidence-backed credit: the source caption explicitly says
    # "new art from osot" for this post; poster identity alone is not a credit.
    new_records = []
    decisions = []
    primary_for_hash = {digest: group[0] for digest, group in in_archive_hashes.items()}
    for row in rows:
        source = row['_path']
        source_id = row['_source_id']
        match = row['_match']
        digest = row['_sha256']
        credit_text = row['image_creator_credit_from_caption']
        is_osot_credit = row['title_or_caption_label'] == 'The First Fate War' and credit_text.startswith('OSOT (caption says')
        is_bai_ning_bing = row['title_or_caption_label'] == 'Bai Ning Bing'
        artist_id = OSOT_ID if is_osot_credit else UNKNOWN_ARTIST_ID
        alias_of = None

        if source_id in source_ids:
            record = source_ids[source_id]
            artwork_id = record['id']
            status = 'already-imported'
        elif match['verdict'] == 'HIGH':
            if match['catalogue_id'] not in files:
                raise SystemExit(f'Duplicate audit names missing record {match["catalogue_id"]}')
            record = files[match['catalogue_id']]
            artwork_id = record['id']
            add_alias(record, source_id)
            status = 'duplicate-existing'
        elif primary_for_hash[digest] is not row:
            primary = primary_for_hash[digest]
            record = source_ids.get(primary['_source_id'])
            if record is None:
                primary_match = primary['_match']
                if primary_match['verdict'] == 'HIGH':
                    record = files[primary_match['catalogue_id']]
            if record is None:
                record = next((f for f in new_records if f.get('_sourceHash') == digest), None)
            if record is None:
                raise SystemExit('Exact in-archive duplicate representative was not imported.')
            add_alias(record, source_id)
            artwork_id = record['id']
            alias_of = primary['_source_id']
            status = 'duplicate-in-upload'
        else:
            artwork_id = 'art-' + hashlib.sha256(source_id.encode()).hexdigest()[:16]
            suffix = 0
            while artwork_id in used_ids:
                suffix += 1
                artwork_id = 'art-' + hashlib.sha256((source_id + f'#{suffix}').encode()).hexdigest()[:16]
            used_ids.add(artwork_id)
            full = ASSETS / f'{artwork_id}.webp'
            thumb = ASSETS / f'{artwork_id}-thumb.webp'
            convert(source, full, '1920x1920>', 82)
            convert(source, thumb, '640x640>', 78)

            photo = int(row['image_number_in_post'])
            label = row['title_or_caption_label']
            if is_osot_credit:
                title = f'The First Fate War · image {photo}'
                categories, subjects = ['fan-takes'], []
                credit_basis = (
                    'The supplied X source-post caption says “new art from osot”; this is '
                    'recorded as a post-caption credit, not an independently verified legal identity.')
                classification = (
                    'The supplied source post labels the work The First Fate War. Only Fan takes '
                    'is assigned; no depicted individual is inferred from the image.')
            elif is_bai_ning_bing:
                title = 'Bai Ning Bing · image 1'
                categories, subjects = ['characters', 'fan-takes'], ['Bai Ning Bing']
                credit_basis = (
                    'The supplied X post does not name the artwork creator. @aljabali388 is the '
                    'poster/source account only and is not asserted as creator.')
                classification = (
                    'The source post is explicitly titled Bai Ning Bing; the character subject '
                    'and Characters category come from that label. The archive identifies the work '
                    'as Reverend Insanity fan art.')
            else:
                title = f'Reverend Insanity fan art · image {photo}'
                categories, subjects = ['fan-takes'], []
                credit_basis = (
                    'The supplied X post caption does not name the original artist. @aljabali388 '
                    'is the poster/source account only and is not asserted as creator.')
                classification = (
                    'The archive identifies the source post as Reverend Insanity art, but the '
                    'caption does not name a depicted subject. Only Fan takes is assigned; no '
                    'individual character or creator is inferred.')

            dims = image_dimensions(source)
            record = {
                'id': artwork_id,
                'title': title,
                'originalFilename': source.name,
                'artist': artist_id,
                'categories': categories,
                'subjects': subjects,
                'format': 'illustration',
                'volume': None,
                'placementEvidence': 'unassigned',
                'chapterLabel': None,
                'sourceId': source_id,
                'image': f'/assets/collection/{artwork_id}.webp',
                'thumbnail': f'/assets/collection/{artwork_id}-thumb.webp',
                'dimensions': dims,
                'work': 'reverend-insanity',
                'spoiler': 'unassessed',
                'contentWarnings': [],
                'method': 'not assessed',
                'related': [],
                'hideOriginalFilename': True,
                'creatorCreditBasis': credit_basis,
                'classificationEvidence': classification,
                '_sourceHash': digest,
            }
            source_ids[source_id] = record
            files[artwork_id] = record
            catalogue['files'].append(record)
            new_records.append(record)
            status = 'published-new'

        decisions.append({
            'titleOrCaptionLabel': row['title_or_caption_label'],
            'postId': row['post_id'],
            'photoNumber': int(row['image_number_in_post']),
            'sourceId': source_id,
            'archiveMember': row['image_file'],
            'sha256': digest,
            'matchVerdict': match['verdict'],
            'matchedArtworkId': match['catalogue_id'],
            'status': status,
            'artworkId': artwork_id,
            'artistId': record.get('artist'),
            'aliasOf': alias_of,
        })

    for record in new_records:
        record.pop('_sourceHash', None)
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    AUDIT.write_text(''.join(json.dumps(d, ensure_ascii=False) + '\n' for d in decisions), encoding='utf-8')
    counts = Counter(d['status'] for d in decisions)
    print(f'Audited {len(decisions)} archive photos: ' + ', '.join(f'{k}={v}' for k, v in sorted(counts.items())))
    print(f'Added {len(new_records)} gallery records; catalogue now has {len(catalogue["files"])} artworks.')
    print(f'Updated import audit: {AUDIT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
