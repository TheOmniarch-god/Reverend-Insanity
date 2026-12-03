#!/usr/bin/env python3
"""Publish the Rednote Drive images that are not already in the gallery.

Scope: the 22 images from the 2026-12 Rednote audit that have no duplicate in
the published gallery (see research/art/manifest/rednote-drive-gallery-audit-2026-11-16.jsonl).
Two held files are deliberately NOT published here: post #42 (marked "for
display only, saving prohibited") and post #43 (commission; permission not
established).

Each file becomes one catalogue record with a WebP derivative and thumbnail.
Creator credit is never inferred from an uploader account: a Rednote account
is recorded as provenance only. Subjects come from the post title, not from
visual identification.

Usage: python3 scripts/import-rednote-remaining.py   (idempotent)
Then:  node scripts/build-gallery-data.cjs
"""
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
LEDGER = ROOT / 'research/art/manifest/rednote-drive-gallery-audit-2026-11-16.jsonl'
LIST = ROOT / '.cache/rednote-review/held22/list.txt'
ASSETS = ROOT / 'assets/collection'
MANIFEST = ROOT / 'research/art/manifest/rednote-remaining-publish-2026-12.jsonl'
STAGING = ROOT / 'google_drive'

# Artists: reuse the existing record for an account that already has one;
# create a Rednote-provenance record otherwise.
NEW_ARTISTS = {
    '土豆烤鸡': ('artist-273', '土豆烤鸡', 'Rednote import: 土豆烤鸡',
                 'Rednote (Xiaohongshu) post account 土豆烤鸡, published 2026-02-18. The account is recorded for provenance; the artist behind it is not verified.'),
    '重生之我是神罗1st': ('artist-274', '重生之我是神罗1st', 'Rednote import: 重生之我是神罗1st',
                          'Rednote (Xiaohongshu) post account 重生之我是神罗1st, published 2026-04-19. The account is recorded for provenance; the artist behind it is not verified.'),
    '被奏了TT': ('artist-275', 'Unknown artist (Rednote post by 被奏了TT)', 'Rednote import: 被奏了TT / relay bonus post (creator uncredited)',
                 'Rednote post account 被奏了TT, published 2026-11-11, as a bonus leg of a birthday relay. The original artist is not identified or asserted.'),
    'Kimiao': ('artist-276', 'Kimiao', 'Rednote import: Kimiao',
               'Rednote (Xiaohongshu) post account Kimiao, published 2026-11-19. The account is recorded for provenance; the artist behind it is not verified.'),
    '重生后我选择了隐姓埋名': ('artist-277', '重生后我选择了隐姓埋名', 'Rednote import: 重生后我选择了隐姓埋名',
                              'Rednote (Xiaohongshu) post account 重生后我选择了隐姓埋名, published 2026-12-01. The account is recorded for provenance; the artist behind it is not verified.'),
    '奇人爱我': ('artist-279', '奇人爱我 (Rednote)', 'Rednote import: 奇人爱我',
                  'Rednote (Xiaohongshu) post account 奇人爱我, published 2026-11-11. Kept separate from the Drive-folder artist of the same name because that folder listing is enumerated; the artist behind the account is not verified.'),
    'lili': ('artist-280', 'lili (Rednote)', 'Rednote import: lili',
             'Rednote (Xiaohongshu) post account lili, published 2026-09-26 to 2026-11-21. Kept separate from the Drive-folder artist of the same name; the artist behind the account is not verified.'),
    'TOUZI骰子': ('artist-281', 'TOUZI骰子', 'Rednote import: TOUZI骰子',
                  'Rednote (Xiaohongshu) post account TOUZI骰子, published 2026-11-29. Kept separate from the Drive-folder artist TOUZI because that folder section is enumerated; the artist behind the account is not verified.'),
    '為何薄情待我': ('artist-282', '為何薄情待我 (Rednote)', 'Rednote import: 為何薄情待我',
                    'Rednote (Xiaohongshu) post account 為何薄情待我, published 2026-11-26. Kept separate from the Drive-folder artist of the same name; a signature on the artwork is recorded as on-image evidence only, not as a credit.'),
    'ryoma': ('artist-278', 'ryoma', 'Rednote import: ryoma',
              'Rednote (Xiaohongshu) post account ryoma, published 2026-12-02. The account is recorded for provenance; the artist behind it is not verified.'),
}
EXISTING_ARTISTS = {'荔枝西瓜蛋': 'artist-270'}  # already a Rednote-provenance record

# One row per entry in .cache/rednote-review/held22/list.txt, in list order.
# (expected filename fragment, artist key, title, subjects, contentWarnings, classification note)
PLAN = [
    ('土豆烤鸡_我欲成冰再也无退路_1', '土豆烤鸡', 'I Will Become Ice, No Way Back (vertical WIP)', ['Bai Ning Bing'], []),
    ('土豆烤鸡_我欲成冰再也无退路_2', '土豆烤鸡', 'I Will Become Ice, No Way Back (landscape)', ['Bai Ning Bing'], []),
    ('无足之鸟不回头_1', '重生之我是神罗1st', 'Without Feet, the Bird Does Not Turn Back (stacked)', ['Bai Ning Bing', 'Fang Yuan'], []),
    ('无足之鸟不回头_2', '重生之我是神罗1st', 'Without Feet, the Bird Does Not Turn Back (panel 1)', ['Bai Ning Bing', 'Fang Yuan'], []),
    ('无足之鸟不回头_3', '重生之我是神罗1st', 'Without Feet, the Bird Does Not Turn Back (panel 2)', ['Bai Ning Bing', 'Fang Yuan'], []),
    ('lili_身似浮萍命难持_2', 'lili', 'Body Like Duckweed, Fate Hard to Hold (colour variant)', ['Fang Yuan'], []),
    ('方源哥哥饶命啊！_1', '荔枝西瓜蛋', 'Brother Fang Yuan, Spare My Life! (modern AU)', ['Fang Yuan'], ['blood']),
    ('被奏了TT_', '被奏了TT', 'Birthday Relay, 13:14 Bonus Leg', ['Fang Yuan'], []),
    ('沫源）_1', '奇人爱我', 'Happy Birthday, Mo Yuan (diptych)', ['Fang Yuan', 'Xie Han Mo'], []),
    ('沫源）_2', '奇人爱我', 'Happy Birthday, Mo Yuan (colour 1)', ['Fang Yuan', 'Xie Han Mo'], []),
    ('沫源）_3', '奇人爱我', 'Happy Birthday, Mo Yuan (colour 2)', ['Fang Yuan', 'Xie Han Mo'], []),
    ('沫源）_4', '奇人爱我', 'Happy Birthday, Mo Yuan (monochrome 1)', ['Fang Yuan', 'Xie Han Mo'], []),
    ('沫源）_5', '奇人爱我', 'Happy Birthday, Mo Yuan (monochrome 2)', ['Fang Yuan', 'Xie Han Mo'], []),
    ('Kimiao_仙尊_1', 'Kimiao', 'Immortal Venerable (variant 1 of 2)', [], []),
    ('Kimiao_仙尊_2', 'Kimiao', 'Immortal Venerable (variant 2 of 2)', [], []),
    ('lili_早岁已知世事艰_1', 'lili', "Since Early Years, I Knew the World's Hardships", ['Fang Yuan'], []),
    ('為何薄情待我_逆流护身印_1', '為何薄情待我', 'Reverse-Flow Protection Seal', ['Fang Yuan'], []),
    ('“仙道杀招—龙子龙孙”_1', 'TOUZI骰子', 'Duke Long, Immortal Killer Move: Dragon Offspring (cover)', ['Duke Long'], []),
    ('“仙道杀招—龙子龙孙”_2_wide_frame', 'TOUZI骰子', 'Duke Long, Immortal Killer Move: Dragon Offspring (wide frame)', ['Duke Long'], []),
    ('重生后我选择了隐姓埋名', '重生后我选择了隐姓埋名', 'Untitled Ink Portrait: Fang Yuan, Crimson Drops', ['Fang Yuan'], []),
    ('ryoma_浮生一梦_1', 'ryoma', 'Floating Life, One Dream (variant 1 of 2)', [], []),
    ('ryoma_浮生一梦_2', 'ryoma', 'Floating Life, One Dream (variant 2 of 2)', [], []),
]


# Withdrawn after review: duplicate colour variant (ryoma image 2) and the
# work-in-progress portrait of post #59 (the finished landscape is kept).
WITHDRAWN_FILES = {
    '2026-12-02_09.40.10_ryoma_浮生一梦_2.jpeg',
    '2026-02-18_07.17.02_土豆烤鸡_我欲成冰再也无退路_1.jpeg',
}


def md5_of(path):
    return hashlib.md5(path.read_bytes()).hexdigest()


def identify(path):
    out = subprocess.check_output(['identify', '-format', '%w %h', str(path) + '[0]'], text=True)
    w, h = (int(x) for x in out.split()[:2])
    return [w, h]


def convert(src, dest, geometry, quality):
    subprocess.check_call(['convert', str(src) + '[0]', '-auto-orient', '-resize', geometry,
                           '-strip', '-define', 'webp:method=6', '-quality', str(quality), str(dest)])


def artwork_id(source_id, used):
    base = 'art-' + hashlib.sha256(source_id.encode()).hexdigest()[:16]
    cand, n = base, 0
    while cand in used:
        n += 1
        cand = f'{base}-{n}'
    used.add(cand)
    return cand


def main():
    names = [l for l in LIST.read_text().splitlines() if l.strip()]
    assert len(names) == len(PLAN) == 22, (len(names), len(PLAN))
    ledger = {}
    for line in LEDGER.read_text().splitlines():
        if line.strip():
            r = json.loads(line)
            ledger[r['source']['filename']] = r

    catalogue = json.loads(CATALOGUE.read_text())
    used_ids = {f['id'] for f in catalogue['files']}
    existing_sources = {f['sourceId'] for f in catalogue['files']}
    artists = {a['id']: a for a in catalogue['artists']}

    # Post-level counts, to decide when a Rednote post URL needs a "#n" suffix.
    posts = {}
    for name in names:
        posts.setdefault(ledger[name]['source']['postUrl'], []).append(name)

    manifest = []
    new_records = []
    for idx, (name, (frag, akey, title, subjects, warnings)) in enumerate(zip(names, PLAN)):
        assert frag in name, (idx, frag, name)
        if name in WITHDRAWN_FILES:
            manifest.append({'filename': name, 'status': 'withdrawn'})
            continue
        row = ledger[name]
        src_meta = row['source']
        src = STAGING / name
        assert md5_of(src) == src_meta['md5'], f'checksum mismatch: {name}'

        # Artist: reuse or create.
        if akey in NEW_ARTISTS:
            aid_art, nm, folder, evidence = NEW_ARTISTS[akey]
            if aid_art not in artists:
                artist = {'id': aid_art, 'name': nm, 'folderName': folder, 'bucket': '0',
                          'tier': 'Low', 'folderId': None, 'evidence': evidence, 'ai': False}
                catalogue['artists'].append(artist)
                artists[aid_art] = artist
        else:
            aid_art = EXISTING_ARTISTS[akey]
            assert aid_art in artists, aid_art

        # One record per Drive file. sourceId follows the Rednote post, with
        # #n for multi-image posts (same convention as the earlier Rednote imports).
        post_files = posts[src_meta['postUrl']]
        base_source = src_meta['postUrl']
        source_id = base_source if len(post_files) == 1 else f'{base_source}#{post_files.index(name) + 1}'
        if source_id in existing_sources:
            manifest.append({'driveFileId': src_meta['driveFileId'], 'filename': name, 'status': 'already-present'})
            continue

        aid = artwork_id(source_id, used_ids)
        full = ASSETS / f'{aid}.webp'
        thumb = ASSETS / f'{aid}-thumb.webp'
        convert(src, full, '1920x1920>', 82)
        convert(src, thumb, '640x640>', 78)
        dims = identify(src)

        related = [] if len(post_files) == 1 else []  # filled below
        record = {
            'id': aid,
            'title': title,
            'originalFilename': name,
            'artist': aid_art,
            'categories': ['characters'] if subjects else ['others'],
            'subjects': subjects,
            'format': 'illustration',
            'volume': None,
            'placementEvidence': 'unassigned',
            'chapterLabel': None,
            'sourceId': source_id,
            'image': f'/assets/collection/{aid}.webp',
            'thumbnail': f'/assets/collection/{aid}-thumb.webp',
            'dimensions': dims,
            'work': 'reverend-insanity',
            'spoiler': 'unassessed',
            'contentWarnings': warnings,
            'method': 'not assessed',
            'related': related,
            'hideOriginalFilename': True,
            'creatorCreditBasis': 'source folder credit; not verified against creator posts',
            'classificationEvidence': (
                f'Rednote post “{row["source"]["postTitle"]}”. Visual duplicate screen found no matching gallery record. '
                'Subjects are taken from the post title, not from individual visual identification.'),
        }
        catalogue['files'].append(record)
        new_records.append(record)
        existing_sources.add(source_id)
        manifest.append({'driveFileId': src_meta['driveFileId'], 'filename': name, 'postNumber': src_meta['postNumber'],
                         'artworkId': aid, 'artist': aid_art, 'status': 'published'})

    # Link the images of one post to each other.
    by_post = {}
    for r in new_records:
        post = r['sourceId'].split('#')[0]
        by_post.setdefault(post, []).append(r)
    for group in by_post.values():
        if len(group) > 1:
            for r in group:
                r['related'] = [o['id'] for o in group if o is not r]

    if new_records:
        CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    MANIFEST.write_text('\n'.join(json.dumps(m, ensure_ascii=False) for m in manifest) + '\n')
    published = [m for m in manifest if m['status'] == 'published']
    print(f'published {len(published)} new records; catalogue files now {len(catalogue["files"])}; '
          f'artists now {len(catalogue["artists"])}')


if __name__ == '__main__':
    main()
