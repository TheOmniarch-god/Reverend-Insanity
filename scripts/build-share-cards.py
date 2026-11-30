#!/usr/bin/env python3
"""Generate Open Graph / social share cards for the site.

Two things can be produced:

1. The single, site-wide default card (``--default-out``), used on the home
   page and every wiki/lore page that is not a specific artwork. This is a
   small, hand-approved brand asset meant to be committed to the repository,
   not regenerated on every export.

2. One card per published, non-mature artwork (``--out``), each one framed in
   the same light, Poppins-set layout and carrying that artwork's own
   thumbnail, title and artist credit. These are build output: regenerated
   on every export, written into ``dist/`` and never committed to the
   private repository.

Mature-gated artwork intentionally gets no custom card here: the site's own
mature gate keeps those thumbnails blurred until a visitor opts in per visit,
and a statically cached, always-visible share-card image would defeat that
on every platform that unfurls links. Pages for mature files keep the
generic site default image instead; see export-pages.cjs.

Both cards use the site's *light* theme palette and Poppins typeface (the
site's own ``--tg-font-family-heading``/``--tg-font-family-body``), since
that is what unauthenticated/default visitors see — a static share image
can't follow a viewer's own dark/light preference, so it follows the
default rather than inventing a separate "fantasy dark mode" look that
doesn't match the site itself.

Requires Pillow (`pip install Pillow`). No other dependencies.
"""
import argparse
import functools
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.path.join(ROOT, 'scripts', 'assets', 'fonts')

CARD_W, CARD_H = 1200, 630

# Palette matches the site's own *light* theme CSS variables (css/main.css):
# --tg-color-surface-0/2/3, --tg-color-progressive/link and friends. The site
# defaults to this theme for visitors who haven't opted into dark mode, so
# the (necessarily static) share image follows it rather than dark mode.
BG_TOP = (255, 251, 246)     # --tg-color-surface-1 #fffbf6
BG_BOTTOM = (240, 227, 207)  # --tg-color-surface-3 #f0e3cf
CREAM = (249, 244, 238)      # --tg-color-surface-0
RED = (142, 38, 34)          # --tg-color-progressive #8e2622
RED_LINK = (161, 44, 47)     # --tg-color-link #a12c2f
RED_DIM = (178, 128, 118)    # muted brick tone for quiet labels/hairlines
RED_BRIGHT = (184, 52, 46)   # a touch more vivid, for emphasis
INK = (32, 24, 21)           # --tg-color-emphasized #201815
SUBTLE = (112, 101, 90)      # --tg-color-subtle #5a5148, lightened for legibility at this size

CJK_RE = re.compile(r'[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]')


@functools.lru_cache(maxsize=None)
def font(path, size):
    return ImageFont.truetype(os.path.join(FONT_DIR, path), size)


class Fonts:
    def __init__(self):
        # Poppins throughout for Latin text, matching the site's own
        # --tg-font-family-heading/--tg-font-family-body. Chinese names still
        # need Noto Sans SC — Poppins has no CJK glyphs — set at the same
        # weight so a Chinese name carries the same visual authority.
        self.sans_bold = lambda s: font('poppins-latin-700-normal.woff2', s)
        self.sans_semibold = lambda s: font('poppins-latin-600-normal.woff2', s)
        self.cjk_bold = lambda s: font('noto-sans-sc-chinese-simplified-700-normal.woff2', s)
        self.cjk_regular = lambda s: font('noto-sans-sc-chinese-simplified-400-normal.woff2', s)


F = Fonts()


def vertical_gradient(w, h, top, bottom):
    img = Image.new('RGB', (1, h), 0)
    for y in range(h):
        t = y / max(1, h - 1)
        img.putpixel((0, y), tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return img.resize((w, h))


def vignette(img, strength=0.55, color=(0, 0, 0)):
    """Blend the image towards `color` at the edges. Used both to deepen a
    dark backdrop's corners and, in the light theme, to warm a cream
    backdrop's edges slightly towards a soft sepia instead of pure black."""
    w, h = img.size
    mask = Image.new('L', (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([-w * 0.25, -h * 0.35, w * 1.25, h * 1.35], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(120))
    tint = Image.new('RGB', (w, h), color)
    out = Image.composite(img, tint, mask)
    return Image.blend(img, out, strength)


def draw_corner_flourish(draw, cx, cy, size, flip_x, flip_y, color, bright):
    """A layered ruyi-cloud style corner medallion, nested arcs plus a bead
    accent, reading clearly as an embroidered corner at thumbnail size."""
    sx = -1 if flip_x else 1
    sy = -1 if flip_y else 1
    start = 180 if sx > 0 and sy > 0 else 270 if sx < 0 and sy > 0 else 90 if sx > 0 and sy < 0 else 0
    for i, r in enumerate((size, size * 0.72, size * 0.46, size * 0.24)):
        bbox = [cx - r if sx < 0 else cx, cy - r if sy < 0 else cy,
                cx + r if sx > 0 else cx, cy + r if sy > 0 else cy]
        bbox = [min(bbox[0], bbox[2]), min(bbox[1], bbox[3]), max(bbox[0], bbox[2]), max(bbox[1], bbox[3])]
        w = 4 if i == 0 else 3 if i == 1 else 2
        draw.arc(bbox, start, start + 90, fill=color, width=w)
    tip_r = size * 0.9
    tip_x = cx + sx * tip_r * 0.707
    tip_y = cy + sy * tip_r * 0.707
    bead = size * 0.09
    draw.ellipse([tip_x - bead, tip_y - bead, tip_x + bead, tip_y + bead], fill=bright)


def stitch_border(draw, x0, y0, x1, y1, color):
    """Double line with small perpendicular 'stitch' ticks, like a
    hand-embroidered mat edge."""
    draw.rectangle([x0, y0, x1, y1], outline=color, width=2)
    inset = 10
    draw.rectangle([x0 + inset, y0 + inset, x1 - inset, y1 - inset], outline=color, width=1)
    step = 26
    tick = 5
    for x in range(int(x0) + step, int(x1), step):
        draw.line([(x, y0 + 2), (x, y0 + 2 + tick)], fill=color, width=1)
        draw.line([(x, y1 - 2), (x, y1 - 2 - tick)], fill=color, width=1)
    for y in range(int(y0) + step, int(y1), step):
        draw.line([(x0 + 2, y), (x0 + 2 + tick, y)], fill=color, width=1)
        draw.line([(x1 - 2, y), (x1 - 2 - tick, y)], fill=color, width=1)


_BASE_FRAME = None


def _build_base_frame():
    img = vertical_gradient(CARD_W, CARD_H, BG_TOP, BG_BOTTOM)
    img = vignette(img, 0.18, color=(214, 192, 160))
    draw = ImageDraw.Draw(img)
    stitch_border(draw, 22, 22, CARD_W - 22, CARD_H - 22, RED_DIM)
    flourish = 46
    draw_corner_flourish(draw, 38, 38, flourish, False, False, RED, RED_BRIGHT)
    draw_corner_flourish(draw, CARD_W - 38, 38, flourish, True, False, RED, RED_BRIGHT)
    draw_corner_flourish(draw, 38, CARD_H - 38, flourish, False, True, RED, RED_BRIGHT)
    draw_corner_flourish(draw, CARD_W - 38, CARD_H - 38, flourish, True, True, RED, RED_BRIGHT)
    return img


def base_card():
    # The gradient, vignette, border and corner medallions are identical on
    # every card; build that frame once and hand back a cheap copy.
    global _BASE_FRAME
    if _BASE_FRAME is None:
        _BASE_FRAME = _build_base_frame()
    img = _BASE_FRAME.copy()
    return img, ImageDraw.Draw(img)


_SEAL_CACHE = {}


def paste_seal(img, cx, cy, size, rotate=-11):
    key = (size, rotate)
    seal = _SEAL_CACHE.get(key)
    if seal is None:
        # The site's own light-theme seal: white glyph on the progressive
        # red, matching assets/inline/gu-seal-icon.png used for the light
        # theme elsewhere on the site (rail logo, favicon, footer).
        seal_path = os.path.join(ROOT, 'assets', 'inline', 'gu-seal-icon.png')
        base = Image.open(seal_path).convert('RGBA')
        base = base.resize((size, size), Image.LANCZOS)
        seal = base.rotate(rotate, resample=Image.BICUBIC, expand=True)
        _SEAL_CACHE[key] = seal
    img.paste(seal, (int(cx - seal.width / 2), int(cy - seal.height / 2)), seal)


def split_runs(text):
    """Split text into (is_cjk, substring) runs for mixed-script rendering."""
    runs = []
    cur = ''
    cur_cjk = None
    for ch in text:
        is_cjk = bool(CJK_RE.match(ch))
        if cur_cjk is None or is_cjk == cur_cjk:
            cur += ch
            cur_cjk = is_cjk
        else:
            runs.append((cur_cjk, cur))
            cur, cur_cjk = ch, is_cjk
    if cur:
        runs.append((cur_cjk, cur))
    return runs


def tokenize(text):
    """Break text into wrap tokens: whitespace-delimited Latin words, or
    single CJK characters (CJK does not wrap on spaces)."""
    tokens = []
    for is_cjk, chunk in split_runs(text):
        if is_cjk:
            tokens.extend(list(chunk))
        else:
            parts = chunk.split(' ')
            for i, p in enumerate(parts):
                if p:
                    tokens.append(p)
                if i < len(parts) - 1:
                    tokens.append(' ')
    return tokens


def measure(draw, token, latin_font, cjk_font):
    f = cjk_font if token and CJK_RE.match(token[0]) else latin_font
    return draw.textlength(token, font=f), f


def wrap_mixed(draw, text, latin_font, cjk_font, max_width, max_lines):
    tokens = tokenize(text)
    lines, cur, cur_w = [], [], 0
    for tok in tokens:
        w, _ = measure(draw, tok, latin_font, cjk_font)
        if tok == ' ' and cur_w == 0:
            continue
        if cur_w + w > max_width and cur:
            lines.append(cur)
            cur, cur_w = [], 0
            if tok == ' ':
                continue
        cur.append(tok)
        cur_w += w
        if len(lines) >= max_lines:
            break
    if cur and len(lines) < max_lines:
        lines.append(cur)
    # If tokens remain unused, mark the last line as truncated.
    used = sum(len(l) for l in lines)
    if used < len(tokens):
        last = ''.join(lines[-1]).rstrip()
        while last and draw.textlength(last + '…', font=latin_font) > max_width:
            last = last[:-1]
        lines[-1] = [last + '…']
    return [''.join(l).rstrip() for l in lines]


def draw_mixed_line(draw, xy, text, latin_font, cjk_font, fill, letter_spacing=0):
    x, y = xy
    for is_cjk, chunk in split_runs(text):
        f = cjk_font if is_cjk else latin_font
        if letter_spacing:
            for ch in chunk:
                draw.text((x, y), ch, font=f, fill=fill)
                x += draw.textlength(ch, font=f) + letter_spacing
        else:
            draw.text((x, y), chunk, font=f, fill=fill)
            x += draw.textlength(chunk, font=f)
    return x


def build_default_card():
    img, draw = base_card()
    logo = Image.open(os.path.join(ROOT, 'assets', 'wordmark-light-4k.webp')).convert('RGBA')
    target_w = 560
    logo = logo.resize((target_w, int(logo.height * target_w / logo.width)), Image.LANCZOS)
    lx = (CARD_W - logo.width) // 2
    ly = 118
    img.paste(logo, (lx, ly), logo)

    tagline = 'G U   Z H E N   R E N   E N C Y C L O P E D I A'
    tf = F.sans_semibold(22)
    tw = draw.textlength(tagline, font=tf)
    draw.text(((CARD_W - tw) / 2, ly + logo.height + 28), tagline, font=tf, fill=RED)

    phrase = 'Man is the spirit of all things; Gu are the true essence of Heaven and Earth.'
    pf = F.sans_semibold(22)
    pw = draw.textlength(phrase, font=pf)
    draw.text(((CARD_W - pw) / 2, ly + logo.height + 66), phrase, font=pf, fill=SUBTLE)

    paste_seal(img, CARD_W - 92, CARD_H - 90, 86)

    domain = 'reverendinsanity.com.ng'
    df = F.sans_semibold(18)
    draw.text((104, CARD_H - 52), domain, font=df, fill=RED_DIM)
    return img.convert('RGB')


def fit_contain(im, box_w, box_h):
    ratio = min(box_w / im.width, box_h / im.height)
    nw, nh = max(1, int(im.width * ratio)), max(1, int(im.height * ratio))
    return im.resize((nw, nh), Image.LANCZOS)


def cover_crop(im, w, h):
    """Scale + centre-crop an image to exactly fill a w x h box, cropping
    the overflow (as CSS `object-fit: cover` / `background-size: cover`)."""
    ratio = max(w / im.width, h / im.height)
    nw, nh = max(1, round(im.width * ratio)), max(1, round(im.height * ratio))
    im2 = im.resize((nw, nh), Image.LANCZOS)
    x0, y0 = (nw - w) // 2, (nh - h) // 2
    return im2.crop((x0, y0, x0 + w, y0 + h))


def horizontal_scrim(img, x_start, color, max_alpha):
    """Blend the card towards `color` from x_start to the right edge with a
    left-to-right gradient, so text stays legible over any artwork colour —
    in the light theme this lightens towards cream rather than darkening."""
    w, h = img.size
    mask = Image.new('L', (w, h), 0)
    row = []
    for x in range(w):
        if x <= x_start:
            a = 0
        else:
            t = min(1.0, (x - x_start) / (w * 0.22))
            a = int(max_alpha * (t ** 1.4))
        row.append(a)
    grad = Image.new('L', (w, 1))
    grad.putdata(row)
    mask.paste(grad.resize((w, h)))
    tint = Image.new('RGB', (w, h), color)
    return Image.composite(tint, img, mask)


def build_artwork_backdrop(art):
    """Full-bleed backdrop: the artwork itself, blurred and lightened
    towards cream, so its own colours set the mood instead of a generic
    gradient — this is also what quietly neutralises a stark white sketch
    canvas, which simply blurs into more of the same cream wash."""
    bg = cover_crop(art, CARD_W, CARD_H)
    bg = bg.filter(ImageFilter.GaussianBlur(54))
    light = Image.new('RGB', bg.size, CREAM)
    bg = Image.blend(bg, light, 0.62)
    bg = vignette(bg, 0.22, color=(205, 182, 158))
    bg = horizontal_scrim(bg, 540, CREAM, 215)
    return bg


def squircle_mask(size, radius_frac=0.24):
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * radius_frac), fill=255)
    return mask.filter(ImageFilter.GaussianBlur(1))


def build_artwork_card(image_path, title, artist_name):
    art = Image.open(image_path).convert('RGB')
    img = build_artwork_backdrop(art)
    draw = ImageDraw.Draw(img)

    # Sharp artwork thumbnail, cropped to a square and masked into a squircle,
    # set on the left over its own blurred backdrop.
    sq_size = 420
    sq_x, sq_y = 70, (CARD_H - sq_size) // 2
    thumb = cover_crop(art, sq_size, sq_size)
    mask = squircle_mask(sq_size)
    shadow = Image.new('RGBA', (CARD_W, CARD_H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        [sq_x - 6, sq_y + 14, sq_x + sq_size + 6, sq_y + sq_size + 26],
        radius=int(sq_size * 0.24), fill=(60, 44, 36, 95))
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    img.paste(Image.new('RGB', img.size, (40, 28, 22)), (0, 0), shadow.split()[3])
    img.paste(thumb, (sq_x, sq_y), mask)
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([sq_x, sq_y, sq_x + sq_size, sq_y + sq_size],
                            radius=int(sq_size * 0.24), outline=RED, width=3)

    # Text panel on the right, over the lightened/scrimmed backdrop.
    panel_x = 560
    panel_w = CARD_W - 60 - panel_x
    kicker = 'GU ZHEN REN ENCYCLOPEDIA'
    kf = F.sans_semibold(17)
    draw_mixed_line(draw, (panel_x, 96), kicker, kf, kf, RED_DIM, letter_spacing=2)

    title_latin = F.sans_bold(44)
    title_cjk = F.cjk_bold(40)
    lines = wrap_mixed(draw, title, title_latin, title_cjk, panel_w, 4)
    ty = 140
    for line in lines:
        draw_mixed_line(draw, (panel_x, ty), line, title_latin, title_cjk, INK)
        ty += 54

    # Artist credit reads as its own small editorial block — a quiet label
    # above a bold name — so a Chinese name carries the same visual weight
    # as a Latin one instead of looking thin next to a bold "by".
    label_f = F.sans_semibold(15)
    draw_mixed_line(draw, (panel_x, ty + 22), 'ARTWORK BY', label_f, label_f, RED_DIM, letter_spacing=2)

    artist_latin = F.sans_bold(28)
    artist_cjk = F.cjk_bold(26)
    credit_lines = wrap_mixed(draw, artist_name, artist_latin, artist_cjk, panel_w, 1)
    draw_mixed_line(draw, (panel_x, ty + 50), credit_lines[0] if credit_lines else artist_name, artist_latin, artist_cjk, RED)

    draw.line([(panel_x, CARD_H - 96), (panel_x + 64, CARD_H - 96)], fill=RED_DIM, width=2)
    domain = 'reverendinsanity.com.ng'
    df = F.sans_semibold(16)
    draw.text((panel_x, CARD_H - 78), domain, font=df, fill=SUBTLE)

    paste_seal(img, panel_x + panel_w - 46, CARD_H - 84, 72)
    return img.convert('RGB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--catalogue', default=os.path.join(ROOT, 'research/art/catalogue.json'))
    ap.add_argument('--out', help='Directory to write one JPEG per published, non-mature artwork')
    ap.add_argument('--default-out', help='Path to write the single site-wide default card')
    ap.add_argument('--ids', help='Comma-separated artwork ids to limit to (testing)')
    ap.add_argument('--limit', type=int, help='Only process the first N files (testing)')
    ap.add_argument('--quality', type=int, default=82)
    args = ap.parse_args()

    if args.default_out:
        card = build_default_card()
        os.makedirs(os.path.dirname(args.default_out) or '.', exist_ok=True)
        card.save(args.default_out, quality=args.quality, optimize=True)
        print('Wrote', args.default_out)

    if args.out:
        with open(args.catalogue, encoding='utf-8') as fh:
            data = json.load(fh)
        artists = {a['id']: a for a in data['artists']}
        files = data['files']
        if args.ids:
            wanted = set(args.ids.split(','))
            files = [f for f in files if f['id'] in wanted]
        if args.limit:
            files = files[:args.limit]
        os.makedirs(args.out, exist_ok=True)
        written = 0
        skipped_mature = 0
        skipped_missing = 0
        for f in files:
            if f.get('mature'):
                skipped_mature += 1
                continue
            thumb_rel = f.get('thumbnail') or f.get('image')
            if not thumb_rel:
                skipped_missing += 1
                continue
            thumb_path = os.path.join(ROOT, thumb_rel.lstrip('/'))
            if not os.path.exists(thumb_path):
                thumb_path = os.path.join(ROOT, (f.get('image') or '').lstrip('/'))
            if not os.path.exists(thumb_path):
                skipped_missing += 1
                continue
            artist = artists.get(f['artist'], {})
            try:
                card = build_artwork_card(thumb_path, f.get('title') or 'Untitled', artist.get('name') or 'Unknown artist')
            except Exception as e:
                print('FAILED', f['id'], e, file=sys.stderr)
                continue
            card.save(os.path.join(args.out, f['id'] + '.jpg'), quality=args.quality, optimize=True)
            written += 1
            if written % 500 == 0:
                print(f'...{written} cards written')
        print(f'Wrote {written} artwork share cards to {args.out} '
              f'({skipped_mature} mature skipped, {skipped_missing} missing source skipped)')


if __name__ == '__main__':
    main()
