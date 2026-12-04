#!/usr/bin/env python3
"""Import the Skiddy (artist-149) archive works that are not already in the gallery.

Source: the Drive archive supplied for @artSkiddy69 (folder 1_9qEgRyFFpZL5QjH3PhdCMnyhLmn7lpL),
staged locally in google_drive/ (git-ignored) with its catalog.csv.

Pixel check: each file was compared with every gallery thumbnail (32x32 greyscale mean
difference). Files with a difference below 10 were viewed side by side and confirmed as the
same image as an existing gallery record, so they are not imported. The remaining works were
far from every gallery image (difference 28 or more), so they are new.

Cover cards and the titled Great Love banner are slide or caption renders of works already
listed here, so they are not imported as artworks. They are listed in the manifest as
not-imported-pending-decision.

Usage: python3 scripts/import-skiddy-archive.py   (idempotent)
Then:  node scripts/build-gallery-data.cjs
"""
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
ASSETS = ROOT / 'assets/collection'
STAGING = ROOT / 'google_drive'
MANIFEST = ROOT / 'research/art/manifest/skiddy-archive-import-2026-12.jsonl'
ARTIST = 'artist-149'

# Source files already in the gallery (pixel-confirmed). Value: gallery record id.
DUPLICATES = {
    '01_2025-08-05_Fang_Yuan_and_Human_Skin_Gu.png': 'art-55317802923c4fd0',
    '02_2025-08-05_RenZu_The_First_Human.png': 'art-06e8582f7705c771',
    '03_2025-08-05_Thieving_Heaven_Demon_Venerable.jpg': 'art-64b05e7acccb3e58',
    '04_2025-08-05_Fang_Yuan_and_Little_Hu.jpg': 'art-c2c07f7dd95f5528',
    '05_2025-08-05_Star_Constellation_Immortal_Venerable.png': 'art-7da6fccbd0aa74c7',
    '06_2025-08-05_Reckless_Savage_Demon_Venerable.png': 'art-662294fb287d0575',
    '07_2025-08-16_Chess_Limitless_and_Star_Constellation.png': 'art-7e5621cc5902e18f',
    '08_Fang_Yuan_nonsenseuser_Commission.jpg': 'art-2341dd9491a077b0',
    '09_2025-09-15_Reverse_Flow_River_Lord_Fang_Yuan.jpg': 'art-44c909237bae7473',
    '10_2026-08-17_Red_Lotus_Venerable_Fate_War.png': 'art-d4b2aa8655eea68c',
    '12_2026-09-15_Great_Love_Fang_Yuan_Textless.png': 'art-13d4e230b8f8d071',
    '12_titled_Great_Love_Fang_Yuan.jpg': 'art-13d4e230b8f8d071',
}

# New works and variants. (file, title, subjects, categories, related-to file or None, catalog row note)
PLAN = [
    ('11_2026-09-06_Gu_Yue_Qing_Shu_vs_Bai_Ning_Bing_Ch140.jpg',
     'Gu Yue Qing Shu vs. Bai Ning Bing (Ch. 140)', ['Gu Yue Qing Shu', 'Bai Ning Bing'], ['characters'], None,
     'TikTok 7684273149709520148_2'),
    ('11b_2026-09-06_Gu_Yue_Qing_Shu_Clean_Background.jpg',
     'Gu Yue Qing Shu vs. Bai Ning Bing (Ch. 140, clean background)', ['Gu Yue Qing Shu', 'Bai Ning Bing'], ['characters'],
     '11_2026-09-06_Gu_Yue_Qing_Shu_vs_Bai_Ning_Bing_Ch140.jpg', 'Skiddy variant of the Ch. 140 work'),
    ('13_2026-09-16_Giant_Sun_Immortal_Venerable_Ch2334.jpg',
     'Giant Sun Immortal Venerable (Ch. 2334)', [], ['others'], None,
     'TikTok 7687966508982619412_2'),
    ('14_2026-11-22_Day3_Fang_Yuan_and_Bai_Ning_Bing_Raft.jpg',
     'Day 3: Fang Yuan & Bai Ning Bing', ['Fang Yuan', 'Bai Ning Bing'], ['characters'], None,
     'TikTok 7712459826499947782_2'),
    ('15_2026-11-23_Day4_Liu_Guan_Yi.jpg',
     'Day 4: Liu Guan Yi', ['Fang Yuan'], ['characters'], None,
     'TikTok 7712837479044353301_2'),
    ('16_2026-11-24_Day5_Fang_Yuan_and_Xie_Han_Mo_Wide.jpg',
     'Day 5: Fang Yuan & Xie Han Mo (Wide)', ['Fang Yuan', 'Xie Han Mo'], ['characters'], None,
     'TikTok 7713217085232532757_3'),
    ('16b_2026-11-24_Day5_Fang_Yuan_and_Xie_Han_Mo_Textless_Portrait.jpg',
     'Day 5: Fang Yuan & Xie Han Mo (Textless Portrait)', ['Fang Yuan', 'Xie Han Mo'], ['characters'],
     '16_2026-11-24_Day5_Fang_Yuan_and_Xie_Han_Mo_Wide.jpg', 'Skiddy variant of the Day 5 work'),
    ('17_2026-11-25_Day6_Fang_Yuan_and_Little_Hu.jpg',
     'Day 6: Hu Immortal Blessed Land', ['Fang Yuan', 'Little Hu'], ['characters'], None,
     'X 2127068038675709969'),
    ('18_2026-11-26_Day7_Spectral_Soul_Demon_Venerable.jpg',
     'Day 7: Spectral Soul Demon Venerable', ['Spectral Soul'], ['characters'], None,
     'X 2127362663466570157'),
    ('19_2026-11-27_Day8_Sword_Immortal_Bo_Qing.jpg',
     'Day 8: Sword Immortal Bo Qing', ['Bo Qing'], ['characters'], None,
     'X 2127672113301725202'),
    ('20_2026-11-28_Day9_Changing_Fate_Wide.jpg',
     'Day 9: Changing Fate (Wide)', ['Fang Yuan'], ['characters'], None,
     'X 2128152793689305482'),
    ('20b_2026-11-28_Day9_Changing_Fate_Vertical_Portrait.jpg',
     'Day 9: Changing Fate (Vertical Portrait)', ['Fang Yuan'], ['characters'],
     '20_2026-11-28_Day9_Changing_Fate_Wide.jpg', 'Skiddy variant of the Day 9 work'),
]


def convert(src, dest, geometry, quality):
    subprocess.check_call(['convert', str(src) + '[0]', '-auto-orient', '-resize', geometry,
                           '-strip', '-define', 'webp:method=6', '-quality', str(quality), str(dest)])


def identify(path):
    out = subprocess.check_output(['identify', '-format', '%w %h', str(path) + '[0]'], text=True)
    w, h = (int(x) for x in out.split()[:2])
    return [w, h]


def artwork_id(source_id, used):
    base = 'art-' + hashlib.sha256(source_id.encode()).hexdigest()[:16]
    cand, n = base, 0
    while cand in used:
        n += 1
        cand = f'{base}-{n}'
    used.add(cand)
    return cand


def main():
    catalogue = json.loads(CATALOGUE.read_text())
    used_ids = {f['id'] for f in catalogue['files']}
    existing_sources = {f['sourceId']: f['id'] for f in catalogue['files']}
    artists = {a['id'] for a in catalogue['artists']}
    assert ARTIST in artists

    manifest = []
    for name, orig in DUPLICATES.items():
        manifest.append({'filename': name, 'status': 'duplicate-not-imported', 'galleryRecord': orig})

    new_records = {}
    for name, title, subjects, cats, related_to, source_note in PLAN:
        src = STAGING / name
        assert src.exists(), src
        source_id = f'Skiddy archive: {source_note}'
        if source_id in existing_sources:
            manifest.append({'filename': name, 'status': 'already-present', 'artworkId': existing_sources[source_id]})
            continue
        aid = artwork_id(source_id, used_ids)
        convert(src, ASSETS / f'{aid}.webp', '1920x1920>', 82)
        convert(src, ASSETS / f'{aid}-thumb.webp', '640x640>', 78)
        record = {
            'id': aid,
            'title': title,
            'originalFilename': name,
            'artist': ARTIST,
            'categories': cats,
            'subjects': subjects,
            'format': 'illustration',
            'volume': None,
            'placementEvidence': 'unassigned',
            'chapterLabel': None,
            'sourceId': source_id,
            'image': f'/assets/collection/{aid}.webp',
            'thumbnail': f'/assets/collection/{aid}-thumb.webp',
            'dimensions': identify(src),
            'work': 'reverend-insanity',
            'spoiler': 'unassessed',
            'contentWarnings': [],
            'method': 'not assessed',
            'related': [],
            'hideOriginalFilename': True,
            'creatorCreditBasis': 'Skiddy (@artSkiddy69) Drive archive supplied by the owner; not verified against the original post',
            'classificationEvidence': (
                f'Skiddy archive catalog.csv row ({source_note}). Pixel check: no gallery match '
                '(32x32 greyscale difference 28 or more against all gallery thumbnails). '
                'Subjects are taken from the archive catalogue, not from individual visual identification.'),
        }
        catalogue['files'].append(record)
        existing_sources[source_id] = aid
        new_records[name] = record
        manifest.append({'filename': name, 'status': 'published', 'artworkId': aid})

    # Link each variant to its main work, both ways.
    for name, title, subjects, cats, related_to, source_note in PLAN:
        if related_to and name in new_records:
            main_rec = new_records.get(related_to) or next(
                (f for f in catalogue['files'] if f.get('originalFilename') == related_to and f.get('artist') == ARTIST), None)
            if main_rec:
                me = new_records[name]
                me['related'] = [main_rec['id']]
                if me['id'] not in main_rec['related']:
                    main_rec['related'] = main_rec['related'] + [me['id']]

    if new_records:
        CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    MANIFEST.write_text('\n'.join(json.dumps(m, ensure_ascii=False) for m in manifest) + '\n')
    published = [m for m in manifest if m['status'] == 'published']
    print(f'published {len(published)} new artist-149 records; catalogue files now {len(catalogue["files"])}')


if __name__ == '__main__':
    main()
