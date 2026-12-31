#!/usr/bin/env python3
"""Build the site's light, textured Gu insignia Open Graph cover in Pillow."""
from pathlib import Path
import random

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og-image-grand-design.jpg"
SEAL = ROOT / "assets" / "inline" / "gu-seal-icon.png"
WORDMARK = ROOT / "assets" / "wordmark-light-4k.webp"
SCALE = 2
WIDTH, HEIGHT = 1200, 630
SIZE = (WIDTH * SCALE, HEIGHT * SCALE)

# Warm, light-theme paper with restrained rose, jade and antique-gold colour.
canvas = Image.new("RGBA", SIZE, (248, 245, 236, 255))
washes = Image.new("RGBA", SIZE, (0, 0, 0, 0))
wash_draw = ImageDraw.Draw(washes, "RGBA")
wash_draw.ellipse((-220, -360, 720, 530), fill=(198, 216, 194, 78))
wash_draw.ellipse((720, -260, 1510, 610), fill=(222, 170, 164, 82))
wash_draw.ellipse((320, 340, 1160, 1040), fill=(226, 205, 150, 83))
wash_draw.ellipse((-420, 460, 430, 1110), fill=(194, 186, 213, 43))
washes = washes.filter(ImageFilter.GaussianBlur(170 * SCALE))
canvas = Image.alpha_composite(canvas, washes)

# A soft central paper glow keeps the red marks legible without a hard card box.
glow = Image.new("RGBA", SIZE, (0, 0, 0, 0))
glow_draw = ImageDraw.Draw(glow, "RGBA")
glow_draw.ellipse((175 * SCALE, 64 * SCALE, 1025 * SCALE, 566 * SCALE), fill=(255, 253, 247, 112))
glow = glow.filter(ImageFilter.GaussianBlur(76 * SCALE))
canvas = Image.alpha_composite(canvas, glow)

# Fine paper grain and a few understated fibers; deterministic for repeatable exports.
rng = random.Random(20261115)
texture = Image.new("RGBA", SIZE, (0, 0, 0, 0))
texture_draw = ImageDraw.Draw(texture, "RGBA")
for _ in range(17000):
    x, y = rng.randrange(SIZE[0]), rng.randrange(SIZE[1])
    alpha = rng.randrange(4, 13)
    if rng.randrange(2):
        color = (101, 79, 55, alpha)
    else:
        color = (255, 255, 249, alpha)
    texture_draw.point((x, y), fill=color)
for _ in range(470):
    x, y = rng.randrange(SIZE[0]), rng.randrange(SIZE[1])
    length = rng.randrange(5, 22) * SCALE
    texture_draw.line((x, y, x + length, y + rng.randrange(-2, 3) * SCALE), fill=(130, 102, 70, 12), width=SCALE)
canvas = Image.alpha_composite(canvas, texture)

draw = ImageDraw.Draw(canvas, "RGBA")
# Quiet inset outline: enough structure for a social card, without competing with the marks.
draw.rounded_rectangle(
    (34 * SCALE, 34 * SCALE, (WIDTH - 34) * SCALE, (HEIGHT - 34) * SCALE),
    radius=22 * SCALE,
    outline=(145, 36, 34, 225),
    width=3 * SCALE,
)

# Large, correctly branded marks: the red seal and the existing red Gu Zhen Ren wordmark.
seal = Image.open(SEAL).convert("RGBA")
seal_size = 202 * SCALE
seal = seal.resize((seal_size, seal_size), Image.Resampling.LANCZOS)
wordmark = Image.open(WORDMARK).convert("RGBA")
wordmark = wordmark.crop(wordmark.getchannel("A").getbbox())
wordmark_width = 770 * SCALE
wordmark_height = round(wordmark.height * wordmark_width / wordmark.width)
wordmark = wordmark.resize((wordmark_width, wordmark_height), Image.Resampling.LANCZOS)

gap = 46 * SCALE
composition_width = seal.width + gap + wordmark.width
left = (SIZE[0] - composition_width) // 2
seal_top = (SIZE[1] - seal.height) // 2
wordmark_left = left + seal.width + gap
wordmark_top = (SIZE[1] - wordmark.height) // 2

# Tiny soft contact shadows lift the transparent artwork from the paper texture.
shadow_layer = Image.new("RGBA", SIZE, (0, 0, 0, 0))
shadow_alpha = seal.getchannel("A").point(lambda value: round(value * 0.14))
shadow = Image.new("RGBA", seal.size, (82, 42, 34, 0))
shadow.putalpha(shadow_alpha)
shadow_layer.alpha_composite(shadow, (left + 2 * SCALE, seal_top + 5 * SCALE))
word_shadow_alpha = wordmark.getchannel("A").point(lambda value: round(value * 0.12))
word_shadow = Image.new("RGBA", wordmark.size, (82, 42, 34, 0))
word_shadow.putalpha(word_shadow_alpha)
shadow_layer.alpha_composite(word_shadow, (wordmark_left + SCALE, wordmark_top + 4 * SCALE))
shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(5 * SCALE))
canvas = Image.alpha_composite(canvas, shadow_layer)
canvas.alpha_composite(seal, (left, seal_top))
canvas.alpha_composite(wordmark, (wordmark_left, wordmark_top))

canvas.convert("RGB").resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS).save(
    OUT, "JPEG", quality=94, optimize=True, progressive=True
)
print(f"Wrote light-theme Gu insignia share card: {OUT} ({WIDTH}x{HEIGHT})")
