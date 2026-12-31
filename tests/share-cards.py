#!/usr/bin/env python3
"""Keep artwork share-card labels separate from unverified source accounts."""
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location(
    'build_share_cards', ROOT / 'scripts' / 'build-share-cards.py')
share_cards = importlib.util.module_from_spec(spec)
spec.loader.exec_module(share_cards)

cases = [
    ({'id': 'drive-file'}, {'name': 'Collection account', 'folderId': 'folder-1'},
     ('SOURCE FOLDER', 'Collection account')),
    ({'id': 'rednote-file'}, {'name': 'Unknown artist (Rednote post by posting account)'},
     ('POSTING ACCOUNT', 'posting account')),
    ({'id': 'rednote-known-name'}, {'name': '荔枝西瓜蛋',
     'evidence': 'Rednote post account 荔枝西瓜蛋',
     'socials': [{'name': 'Rednote', 'url': 'https://www.rednote.com/user/profile/example'}]},
     ('POSTING ACCOUNT', '荔枝西瓜蛋')),
    ({'id': 'rednote-no-account', 'sourceId': 'https://www.rednote.com/discovery/item/example'},
     {'name': 'Unknown artist'}, ('POSTING ACCOUNT', 'Unidentified Rednote account')),
    ({'id': 'matched-file', 'creatorSource': 'https://creator.example/work'},
     {'name': 'Verified creator'}, ('MATCHED CREATOR SOURCE', 'Verified creator')),
    ({'id': 'signed-file', 'creatorCredit': 'On-image signature'},
     {'name': 'Collection account', 'folderId': 'folder-1'},
     ('ON-IMAGE ARTIST CREDIT', 'On-image signature')),
    # A tier alone is not evidence that an entry came from a Drive folder.
    ({'id': 'other-file'}, {'name': 'Supplied source label', 'tier': 'High'},
     ('SOURCE LABEL', 'Supplied source label')),
    ({'id': 'unknown-file'}, {'name': 'Unknown artist'},
     ('ARTIST NOT IDENTIFIED', 'Unidentified')),
]

for record, artist, expected in cases:
    actual = share_cards.share_card_credit(record, artist)
    assert actual == expected, (record, artist, actual, expected)

# Generic and artwork previews share the restrained, image-led treatment.
from PIL import Image, ImageDraw

site_card = Image.open(ROOT / 'assets' / 'og-image-grand-design.jpg').convert('RGB')
assert site_card.size == (1200, 630)
seal_pixel = site_card.getpixel((110, 230))
assert seal_pixel[0] > seal_pixel[1] * 1.4 and seal_pixel[0] > seal_pixel[2] * 1.4, seal_pixel
wordmark_pixel = site_card.getpixel((800, 320))
assert wordmark_pixel[0] > wordmark_pixel[1] * 1.4 and wordmark_pixel[0] > wordmark_pixel[2] * 1.4, wordmark_pixel
paper_pixel = site_card.getpixel((600, 50))
assert min(paper_pixel) > 175, paper_pixel
border_pixel = site_card.getpixel((35, 315))
assert border_pixel[0] > border_pixel[1] * 1.4 and border_pixel[0] > border_pixel[2] * 1.2, border_pixel

default = share_cards.build_default_card()
assert default.size == (1200, 630)
tile_x = (1200 - 118) // 2 - 145
assert tile_x >= (1200 - 630) // 2 and tile_x + 118 <= (1200 + 630) // 2
tile_pixel = default.getpixel((tile_x + 22, 630 - 118 - 48 + 22))
assert tile_pixel[0] > tile_pixel[1] * 1.4 and tile_pixel[0] > tile_pixel[2] * 1.4, tile_pixel

art = Image.new('RGB', (320, 180), (220, 150, 80))
art_path = ROOT / 'assets' / '.share-card-test-source.png'
try:
    art.save(art_path)
    preview = share_cards.build_artwork_card(str(art_path), 'Unused title', 'Unused label', 'Unused credit')
finally:
    art_path.unlink(missing_ok=True)
assert preview.size == (320, 180)
top = preview.getpixel((160, 20))
bottom = preview.getpixel((160, 179))
assert 8 <= top[0] - bottom[0] <= 35 and 5 <= top[1] - bottom[1] <= 30, (top, bottom)

portrait_path = ROOT / 'assets' / '.share-card-test-portrait.png'
try:
    Image.new('RGB', (300, 400), (120, 150, 180)).save(portrait_path)
    portrait = share_cards.build_artwork_card(str(portrait_path), 'Unused', 'Unused', 'Unused')
    article = share_cards.build_page_card(
        str(portrait_path), 'A sample editorial headline',
        'A short summary that tells readers what this article is about.',
        'Fan Culture', 'BY THE OMNIARCH')
finally:
    portrait_path.unlink(missing_ok=True)
assert portrait.size == (300, 400), portrait.size
assert article.size == (1200, 1200), article.size
# Square story cards give platforms a larger image preview while keeping the
# title, summary and contained seal legible on the card itself.
seal_pixels = [article.getpixel((x, y)) for x in range(285, 915) for y in range(1138, 1176)]
assert any(pixel[0] > pixel[1] * 1.4 and pixel[0] > pixel[2] * 1.4 for pixel in seal_pixels), 'contained red seal tile is visible'
assert article.getpixel((600, 620)) != (0, 0, 0), 'card footer stays inside the canvas'

# Transparent Gu insignia assets must be composited onto the page-card paper,
# not flattened to black around the glyph.
logo_path = ROOT / 'assets' / '.share-card-test-transparent-logo.png'
try:
    logo = Image.new('RGBA', (120, 120), (0, 0, 0, 0))
    ImageDraw.Draw(logo).ellipse((10, 10, 110, 110), fill=(142, 38, 34, 255))
    logo.save(logo_path)
    logo_card = share_cards.build_page_card(
        str(logo_path), 'Reader', 'A reading space.', 'THE READER')
finally:
    logo_path.unlink(missing_ok=True)
assert min(logo_card.getpixel((246, 26))) > 220, 'transparent corners composite to paper, not black'

html = (ROOT / 'index.html').read_text(encoding='utf-8')
assert 'content="https://reverendinsanity.com.ng/assets/og-image-grand-design.jpg"' in html
assert '<meta property="og:image:width" content="1200">' in html
assert '<meta property="og:image:height" content="630">' in html
assert '<meta name="twitter:card" content="summary_large_image">' in html

print('PASS: share images are image-led with a restrained bottom fade and a contained seal tile')
print('PASS: share cards separate creator credits from source folders and posting accounts')
