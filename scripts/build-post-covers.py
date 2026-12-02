#!/usr/bin/env python3
"""Build 4K display covers for every editorial post from its retained source.

The 2K WebPs stay as the lighter card previews. Article pages use these
4K-long-edge WebPs. Resize from the highest-quality source in the repository,
not from a previously compressed preview; keep the original aspect ratio and
use a restrained sharpen pass so text and line art remain faithful.

This is a deterministic resample, not generative reconstruction: if a higher
resolution original becomes available, replace the source and rebuild.
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
INLINE = ROOT / 'assets' / 'inline'
MAX_EDGE = 3840
QUALITY = 92

# The 2K files are card previews. These are the best retained originals from
# which to produce the 4K article-cover assets.
SOURCES = [
    ('sun-tuo-chair-misattribution.jpg', 'sun-tuo-chair-misattribution-4k.webp'),
    ('gu-zhen-ren-hiatus-letter-sept2026.png', 'gu-zhen-ren-hiatus-letter-sept2026-4k.webp'),
    ('xian-gong-kai-wu-top40-nomination.png', 'xian-gong-kai-wu-top40-nomination-4k.webp'),
    ('infinite-bloodcore-cover.jpg', 'infinite-bloodcore-cover-4k.webp'),
    ('gu-zhen-ren-search-blocked.jpg', 'gu-zhen-ren-search-blocked-4k.webp'),
    ('gu-zhen-ren-ten-year-qa.jpg', 'gu-zhen-ren-ten-year-qa-4k.webp'),
    ('gu-zhen-ren-dream-revision-satire.jpg', 'gu-zhen-ren-dream-revision-satire-4k.webp'),
]


def build(source_name, output_name):
    source = INLINE / source_name
    output = INLINE / output_name
    if not source.is_file():
        raise FileNotFoundError(source)
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        has_alpha = image.mode in ('RGBA', 'LA') or 'transparency' in image.info
        image = image.convert('RGBA' if has_alpha else 'RGB')
        profile = opened.info.get('icc_profile')
        width, height = image.size
        scale = MAX_EDGE / max(width, height)
        size = (round(width * scale), round(height * scale))
        image = image.resize(size, Image.Resampling.LANCZOS)
        # A small output-space unsharp pass offsets the softness introduced by
        # enlarging small source images, without inventing texture or repainting
        # text. Applying it only to color channels keeps transparent edges clean.
        if has_alpha:
            color = image.convert('RGB').filter(ImageFilter.UnsharpMask(
                radius=1.0, percent=70, threshold=4))
            color.putalpha(image.getchannel('A'))
            image = color
        else:
            image = image.filter(ImageFilter.UnsharpMask(
                radius=1.0, percent=70, threshold=4))
        options = {'format': 'WEBP', 'quality': QUALITY, 'method': 6}
        if profile:
            options['icc_profile'] = profile
        image.save(output, **options)
    print(f'{source_name}: {width}×{height} → {size[0]}×{size[1]} '
          f'({output.stat().st_size:,} bytes)')


def main():
    for source_name, output_name in SOURCES:
        build(source_name, output_name)


if __name__ == '__main__':
    main()
