#!/usr/bin/env python3
"""Import the user-supplied Aljabali 50-day art archive into the gallery.

The archive has 221 posted photos; day 23 has no source post, and day 17 has
 two separate posts. Post captions do not credit the original creators, so the
posting account is retained only as provenance under an uncredited-creator
artist record. Every new image gets the broad Fan takes category, no guessed
subject, and a source-post link. Known and byte-identical duplicates are
recorded as aliases rather than published twice.

Requires the supplied Drive files staged and extracted under google_drive/.
Run after import: node scripts/build-gallery-data.cjs, then node
scripts/export-pages.cjs and scripts/check-pages.py.
"""
import csv
import hashlib
import json
import re
import subprocess
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / 'research/art/catalogue.json'
ASSETS = ROOT / 'assets/collection'
STAGING = ROOT / 'google_drive'
SOURCE_CSV = STAGING / 'Titles and credits — Days 1–50.csv'
REPORTS = [
    ROOT / 'research/art/manifest/aljabali-days01-25-external-match-report.tsv',
    ROOT / 'research/art/manifest/aljabali-days26-50-external-match-report.tsv',
]
MANIFEST = ROOT / 'research/art/manifest/aljabali-days01-50-gallery-import-2026-12.jsonl'
ARTIST_NAME = 'Unknown artist (X post by @aljabali388)'
ARTIST_FOLDER = 'X archive: Reverend Insanity art series (creator uncredited)'


def identify(path):
    text = subprocess.check_output(['identify', '-format', '%w %h', str(path) + '[0]'], text=True)
    w, h = map(int, text.split()[:2])
    return [w, h]


def convert(source, target, geometry, quality):
    subprocess.check_call([
        'convert', str(source) + '[0]', '-auto-orient', '-resize', geometry,
        '-strip', '-define', 'webp:method=6', '-quality', str(quality), str(target),
    ])


def unique_alias(record, source_id):
    aliases = record.setdefault('aliasSourceIds', [])
    if source_id != record['sourceId'] and source_id not in aliases:
        aliases.append(source_id)
        aliases.sort()


def photo_source(post_url, photo_number):
    return post_url.rstrip('/') + '/photo/' + str(photo_number)


def title_for(day, post_number, photo_number, final_day=False):
    label = f'Day {day}'
    if day == 17 and post_number == 2:
        label += ' · second post'
    if final_day:
        label += ' · final day'
    return f'{label} · image {photo_number}'


def main():
    roots = [
        STAGING / 'Reverend_Insanity_art_-_Days_01–25',
        STAGING / 'Reverend_Insanity_art_-_Days_26–50',
    ]
    archive_rows = []
    for folder in roots:
        manifest = folder / 'manifest.csv'
        if not manifest.is_file():
            raise SystemExit(f'Missing extracted archive manifest: {manifest}')
        with manifest.open(encoding='utf-8-sig', newline='') as fh:
            for row in csv.DictReader(fh):
                row['_path'] = folder / row['filename']
                archive_rows.append(row)
    if len(archive_rows) != 221:
        raise SystemExit(f'Expected 221 archive photos, found {len(archive_rows)}')

    with SOURCE_CSV.open(encoding='utf-8-sig', newline='') as fh:
        credits = list(csv.DictReader(fh))
    credit_by_post = {(r['day'], r['post_id']): r for r in credits if r['post_id']}
    if len(credit_by_post) != 50:
        raise SystemExit(f'Expected 50 uniquely identified source posts, found {len(credit_by_post)}')
    for row in archive_rows:
        key = (row['day'], row['post_id'])
        if key not in credit_by_post:
            raise SystemExit(f'Photo has no source-credit row: {key}')
        if not row['_path'].is_file():
            raise SystemExit(f'Missing photo from archive: {row["_path"]}')
        credit = credit_by_post[key]
        if credit['artist_or_original_creator_credit'] != 'No separate artist/creator named in the post caption':
            raise SystemExit(f'Unexpected artist-credit status; stop for review: {key}')
        if identify(row['_path']) != [int(row['width']), int(row['height'])]:
            raise SystemExit(f'Archive dimensions do not match the image: {row["_path"]}')
        row['_credit'] = credit
        row['_source'] = photo_source(row['post_url'], row['image_number_in_post'])

    # The calibrated signature report identifies same-image candidates against
    # the current gallery. Every LOOK pair was visually checked and is a repeat.
    matches = {}
    for report_path in REPORTS:
        if not report_path.is_file():
            raise SystemExit(f'Missing duplicate audit: {report_path}')
        with report_path.open(encoding='utf-8', newline='') as fh:
            for row in csv.DictReader(fh, delimiter='\t'):
                match_path = Path(row['file'])
                if not match_path.is_absolute():
                    match_path = ROOT / match_path
                matches[str(match_path.resolve())] = row
    if len(matches) != len(archive_rows):
        raise SystemExit(f'Duplicate audit covers {len(matches)} images, expected {len(archive_rows)}')
    by_hash = defaultdict(list)
    for row in archive_rows:
        by_hash[hashlib.sha256(row['_path'].read_bytes()).hexdigest()].append(row)

    catalogue = json.loads(CATALOGUE.read_text(encoding='utf-8'))
    files = {f['id']: f for f in catalogue['files']}
    source_ids = {f['sourceId']: f for f in catalogue['files']}
    used_ids = set(files)
    artist = next((a for a in catalogue['artists'] if a['name'] == ARTIST_NAME), None)
    if artist is None:
        numbers = [int(m.group(1)) for a in catalogue['artists']
                   if (m := re.fullmatch(r'artist-(\d+)', a['id']))]
        artist_id = f'artist-{max(numbers, default=0) + 1:03d}'
        artist = {
            'id': artist_id,
            'name': ARTIST_NAME,
            'folderName': ARTIST_FOLDER,
            'bucket': '0',
            'tier': 'Low',
            'folderId': None,
            'evidence': (
                'User-provided X archive and source-post captions. @aljabali388 is '
                'the posting/source account, not a verified artist credit; original '
                'creators are not named in the supplied posts.'),
            'ai': False,
        }
        catalogue['artists'].append(artist)

    # Retain duplicate post URLs on the already-published artwork, but preserve
    # its established creator, title and canonical asset.
    for row in archive_rows:
        audit = matches[str(row['_path'].resolve())]
        if audit['verdict'] in {'HIGH', 'LOOK'}:
            if audit['catalogue_id'] not in files:
                raise SystemExit(f'Duplicate report names missing catalogue record: {audit["catalogue_id"]}')
            unique_alias(files[audit['catalogue_id']], row['_source'])

    new_records = []
    decisions = []
    primary_by_hash = {}
    for digest, group in by_hash.items():
        # archive_rows are already ordered by source archive and photo sequence;
        # the first occurrence is the stable representative for exact repeats.
        primary_by_hash[digest] = group[0]

    for row in archive_rows:
        source = row['_path']
        source_id = row['_source']
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        audit = matches[str(source.resolve())]
        day = int(row['day'])
        photo = int(row['image_number_in_post'])
        post_number = int(row['post_number_on_day'])
        base = primary_by_hash[digest]
        alias_of = None

        if source_id in source_ids:
            record = source_ids[source_id]
            status = 'published-new' if record.get('artist') == artist['id'] else 'already-imported'
            artwork_id = record['id']
        elif audit['verdict'] in {'HIGH', 'LOOK'}:
            record = files[audit['catalogue_id']]
            status = 'duplicate-existing'
            artwork_id = record['id']
        elif base is not row:
            base_id = source_ids.get(base['_source'])
            if base_id is None:
                base_hash = hashlib.sha256(base['_path'].read_bytes()).hexdigest()
                base_audit = matches[str(base['_path'].resolve())]
                if base_audit['verdict'] in {'HIGH', 'LOOK'}:
                    base_id = files[base_audit['catalogue_id']]
            if base_id is None:
                base_id = next((f for f in new_records if f.get('_sourceHash') == digest), None)
            if base_id is None:
                raise SystemExit(f'Exact duplicate representative was not imported: {base["_path"]}')
            record = base_id
            artwork_id = record['id']
            unique_alias(record, source_id)
            status = 'duplicate-in-upload'
            alias_of = base['_source']
        else:
            identity = source_id
            artwork_id = 'art-' + hashlib.sha256(identity.encode()).hexdigest()[:16]
            suffix = 0
            while artwork_id in used_ids:
                suffix += 1
                artwork_id = 'art-' + hashlib.sha256((identity + f'#{suffix}').encode()).hexdigest()[:16]
            used_ids.add(artwork_id)
            full = ASSETS / f'{artwork_id}.webp'
            thumb = ASSETS / f'{artwork_id}-thumb.webp'
            convert(source, full, '1920x1920>', 82)
            convert(source, thumb, '640x640>', 78)
            dims = [int(row['width']), int(row['height'])]
            title = title_for(day, post_number, photo, final_day=(day == 50))
            record = {
                'id': artwork_id,
                'title': title,
                'originalFilename': source.name,
                'artist': artist['id'],
                'categories': ['fan-takes'],
                'subjects': [],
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
                'creatorCreditBasis': (
                    'X source post by @aljabali388; the supplied post caption does not '
                    'name the original artist. The posting account is not asserted as creator.'),
                'classificationEvidence': (
                    'Title is limited to the numbered series day and source photo position. '
                    'The user-supplied archive labels the collection as Reverend Insanity art. '
                    'Only the broad Fan takes category is assigned; no individual subject or '
                    'creator is inferred from the post caption.'),
                '_sourceHash': digest,
            }
            source_ids[source_id] = record
            files[artwork_id] = record
            catalogue['files'].append(record)
            new_records.append(record)
            status = 'published-new'

        decisions.append({
            'day': day,
            'postNumberOnDay': post_number,
            'postId': row['post_id'],
            'photoNumber': photo,
            'sourceId': source_id,
            'archiveFile': str(source.relative_to(ROOT)),
            'sha256': digest,
            'matchVerdict': audit['verdict'],
            'matchedArtworkId': audit['catalogue_id'],
            'status': status,
            'artworkId': artwork_id,
            'aliasOf': alias_of,
        })

    for record in new_records:
        record.pop('_sourceHash', None)
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    MANIFEST.write_text(''.join(json.dumps(d, ensure_ascii=False) + '\n' for d in decisions), encoding='utf-8')
    counts = defaultdict(int)
    for d in decisions:
        counts[d['status']] += 1
    print(f"Audited {len(decisions)} source photos: " + ', '.join(f'{k}={v}' for k, v in sorted(counts.items())))
    print(f'Added {len(new_records)} new gallery artworks; catalogue now has {len(catalogue["files"])} records.')
    print(f'Artist/provenance bucket: {artist["id"]} — {artist["name"]}')
    print(f'Updated private import audit: {MANIFEST.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
