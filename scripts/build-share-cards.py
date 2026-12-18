#!/usr/bin/env python3
"""Generate Open Graph / social share cards for the site.

Three kinds of share image can be produced:

1. The single, site-wide default card (``--default-out``), used on the home
   page and pages without their own representative image. This is a small,
   hand-approved brand asset meant to be committed to the repository, not
   regenerated on every export.

2. One image-led preview per published, non-mature artwork (``--out``), using
   the artwork itself with the same simple bottom fade. Platform metadata carries
   the title and description, so neither is duplicated inside the image.
3. One square rendered preview per story page with representative art
   (``--page-manifest`` and ``--page-out``), with uncropped art, page category,
   headline, short summary and site credit. The square format gives link unfurls
   more image area while Open Graph metadata supplies the platform's own
   title/description/source row.

Artwork, article, encyclopedia and Reader preview cards are build output,
not committed to the private repository. Mature-gated artwork intentionally gets
no custom card here: the site's own mature gate keeps those thumbnails blurred
until a visitor opts in per visit, and a statically cached, always-visible
share-card image would defeat that on every platform that unfurls links. Pages
for mature files keep the generic site default image instead; see export-pages.cjs.

The static default card follows the site's red-theme appearance. Artwork cards
stay image-only; editorial and wiki page cards carry a small set of story details
inside the image because Reddit may crop away a platform's separate description.

Requires Pillow (`pip install Pillow`). No other dependencies.
"""
import argparse
import functools
import json
import math
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.path.join(ROOT, 'scripts', 'assets', 'fonts')

CARD_W, CARD_H = 1200, 630
MAX_ARTWORK_CARD_SIDE = 1600

# Palette matches the site's own *light* theme CSS variables (css/main.css):
# --tg-color-surface-0/2/3, --tg-color-progressive/link and friends. The site
# defaults to this theme for visitors who haven't opted into dark mode, so
# the (necessarily static) share image follows it rather than dark mode.
CREAM = (249, 244, 238)      # --tg-color-surface-0
RED = (142, 38, 34)          # --tg-color-progressive #8e2622
RED_LINK = (161, 44, 47)     # --tg-color-link #a12c2f
RED_DIM = (178, 128, 118)    # muted brick tone for quiet labels/hairlines
RED_BRIGHT = (184, 52, 46)   # a touch more vivid, for emphasis
INK = (32, 24, 21)           # --tg-color-emphasized #201815
SUBTLE = (112, 101, 90)      # --tg-color-subtle #5a5148, lightened for legibility at this size

# The site's *dark* theme palette (css/main.css html[data-theme="dark"]),
# offered as an alternative default-card look: near-black surface, warm gold
# accent instead of red, light warm-grey body text.
DARK_SURFACE = (5, 5, 7)     # --tg-color-surface-0 (dark) #050507
DARK_INK = (244, 241, 233)   # --tg-color-emphasized (dark) #f4f1e9
DARK_SUBTLE = (166, 162, 154)  # --tg-color-subtle (dark) #a6a29a
GOLD = (200, 154, 62)        # --tg-color-progressive (dark) #c89a3e
GOLD_DIM = (158, 139, 101)   # muted gold for quiet labels/hairlines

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


_SEAL_CACHE = {}


LIGHT_SEAL_PATH = os.path.join(ROOT, 'assets', 'inline', 'gu-seal-icon.png')
DARK_SEAL_PATH = os.path.join(ROOT, 'assets', 'brand', 'gu-seal-dark.png')


def _seal_image(size, rotate, seal_path=LIGHT_SEAL_PATH):
    key = (size, rotate, seal_path)
    seal = _SEAL_CACHE.get(key)
    if seal is None:
        # The site's own light-theme seal (white glyph on the progressive
        # red) by default, matching assets/inline/gu-seal-icon.png used for
        # the light theme elsewhere on the site (rail logo, favicon,
        # footer) — or the gold-on-brick dark-theme seal when asked for.
        base = Image.open(seal_path).convert('RGBA')
        base = base.resize((size, size), Image.LANCZOS)
        seal = base.rotate(rotate, resample=Image.BICUBIC, expand=True)
        _SEAL_CACHE[key] = seal
    return seal


def paste_seal(img, cx, cy, size, rotate=-11):
    seal = _seal_image(size, rotate)
    img.paste(seal, (int(cx - seal.width / 2), int(cy - seal.height / 2)), seal)


def draw_ring_text(img, cx, cy, radius, phrase, text_font, color, start_angle=-90):
    """Paint `phrase`, repeated to fill the circle, running clockwise around
    (cx, cy) at `radius` — a static stand-in for the site's own spinning
    ring of text behind its main wordmark (.ring in css/main.css), which
    can't actually spin in a still image."""
    probe = ImageDraw.Draw(Image.new('L', (1, 1)))
    unit_widths = [probe.textlength(ch, font=text_font) for ch in phrase]
    unit_width = sum(unit_widths) or 1
    circumference = 2 * math.pi * radius
    repeats = max(1, round(circumference / unit_width))
    text = phrase * repeats
    widths = [probe.textlength(ch, font=text_font) for ch in text]
    total = sum(widths) or 1
    scale = 360.0 / total
    angle = start_angle
    for ch, w in zip(text, widths):
        mid_angle = angle + (w * scale) / 2
        theta = math.radians(mid_angle)
        x, y = cx + radius * math.cos(theta), cy + radius * math.sin(theta)
        pad = int(text_font.size * 1.6)
        glyph = Image.new('RGBA', (pad, pad), (0, 0, 0, 0))
        ImageDraw.Draw(glyph).text((pad / 2, pad / 2), ch, font=text_font, fill=color, anchor='mm')
        glyph = glyph.rotate(-(mid_angle + 90), resample=Image.BICUBIC, expand=True)
        img.alpha_composite(glyph, (int(x - glyph.width / 2), int(y - glyph.height / 2)))
        angle += w * scale


def paste_hero_seal(img, cx, cy, size, rotate=-11, with_ring=False, seal_path=LIGHT_SEAL_PATH, ring_color=None, opacity=0.68):
    """The large, corner 'brand mark' treatment for the default card: an
    optional faint ring of repeating text, a bigger, fainter echo of the
    seal sitting slightly off behind it (a soft double-exposure/shadow), and
    the crisp seal on top — all sharing the same slant."""
    rgba = img.convert('RGBA')
    if with_ring:
        ring_font = F.sans_semibold(14)
        rc = ring_color or (*RED, 46)
        draw_ring_text(rgba, cx, cy, size * 0.82, 'GU ZHEN REN ENCYCLOPAEDIA  •  ', ring_font, rc)
    echo = _seal_image(int(size * 1.22), rotate - 5, seal_path=seal_path)
    echo = echo.copy()
    alpha = echo.split()[3].point(lambda a: int(a * 0.16))
    echo.putalpha(alpha)
    ex, ey = cx + size * 0.16, cy + size * 0.14
    rgba.alpha_composite(echo, (int(ex - echo.width / 2), int(ey - echo.height / 2)))
    seal = _seal_image(size, rotate, seal_path=seal_path).copy()
    # Soften the solid red stamp so it supports the artwork instead of
    # competing with the centered wordmark and tagline.
    seal.putalpha(seal.getchannel('A').point(lambda alpha: round(alpha * opacity)))
    rgba.alpha_composite(seal, (int(cx - seal.width / 2), int(cy - seal.height / 2)))
    img.paste(rgba.convert('RGB'), (0, 0))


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


def mixed_line_width(draw, text, latin_font, cjk_font, letter_spacing=0):
    total = 0
    for is_cjk, chunk in split_runs(text):
        f = cjk_font if is_cjk else latin_font
        if letter_spacing:
            for ch in chunk:
                total += draw.textlength(ch, font=f) + letter_spacing
        else:
            total += draw.textlength(chunk, font=f)
    return total


def draw_mixed_line_centered(draw, cx, y, text, latin_font, cjk_font, fill, letter_spacing=0):
    w = mixed_line_width(draw, text, latin_font, cjk_font, letter_spacing)
    draw_mixed_line(draw, (cx - w / 2, y), text, latin_font, cjk_font, fill, letter_spacing)


def vertical_fade(img, color, stops):
    """Fade the image to `color` using a multi-stop alpha gradient down the
    height, mirroring the real homepage header's own hero treatment
    (css/main.css .tg-mainpage-header): hero art visible at the top, easing
    into the page's own background toward the bottom where the wordmark and
    text sit. `stops` is a list of (fraction_of_height, alpha_0_255)."""
    w, h = img.size
    row = [0] * h
    for y in range(h):
        t = y / max(1, h - 1)
        a, b = stops[0], stops[-1]
        for s0, s1 in zip(stops, stops[1:]):
            if s0[0] <= t <= s1[0]:
                a, b = s0, s1
                break
        span = (b[0] - a[0]) or 1
        row[y] = int(a[1] + (b[1] - a[1]) * (t - a[0]) / span)
    grad = Image.new('L', (1, h))
    grad.putdata(row)
    mask = grad.resize((w, h))
    tint = Image.new('RGB', (w, h), color)
    return Image.composite(tint, img, mask)


def _theme_assets(theme):
    dark = theme == 'dark'
    return dict(
        dark=dark,
        bg_name='bg-dark-4k.webp' if dark else 'bg-light-4k.webp',
        wordmark_name='wordmark-dark-4k.webp' if dark else 'wordmark-light-4k.webp',
        seal_path=DARK_SEAL_PATH if dark else LIGHT_SEAL_PATH,
        surface=DARK_SURFACE if dark else CREAM,
        kicker_color=GOLD_DIM if dark else RED_DIM,
        body_color=DARK_SUBTLE if dark else SUBTLE,
        domain_color=GOLD_DIM if dark else RED_DIM,
        ring_color=(*GOLD, 54) if dark else (*RED, 46),
    )


def _themed_backdrop(theme):
    """The hero art for one theme, dimmed and faded down into that theme's
    own page-background colour — everything in build_default_card() up to
    (but not including) the text/wordmark/seal overlay, so it can also be
    diagonally blended with the other theme's backdrop for a hybrid card."""
    a = _theme_assets(theme)
    hero = Image.open(os.path.join(ROOT, 'assets', a['bg_name'])).convert('RGB')
    img = cover_crop(hero, CARD_W, CARD_H)
    # A slight uniform dim towards the page surface tone, on top of the
    # fade below, so the whole backdrop recedes a touch and the (bold) text
    # and brand mark read clearly over it everywhere, not just lower down.
    img = Image.blend(img, Image.new('RGB', img.size, a['surface']), 0.14)
    # Reach full page-background colour sooner still, so the now
    # considerably larger text block has a clean, legible field to sit on
    # from well up the card rather than crowding the bottom edge.
    stops = [(0.0, 95), (0.24, 170), (0.44, 255), (1.0, 255)]
    return vertical_fade(img, a['surface'], stops)


def _apply_default_overlay(img, theme, with_ring=False):
    """Draw the kicker / real wordmark logo / tagline / corner seal / domain
    onto an already-prepared backdrop, using one theme's palette and asset
    set throughout, so every piece of type and the seal stay internally
    consistent (no half-red/half-gold lettering)."""
    a = _theme_assets(theme)
    draw = ImageDraw.Draw(img)
    cx = CARD_W / 2

    kicker = 'GU ZHEN REN ENCYCLOPAEDIA'
    kf = F.sans_bold(25)
    draw_mixed_line_centered(draw, cx, 254, kicker, kf, kf, a['kicker_color'], letter_spacing=4)

    # The real site wordmark (same graphic the live homepage header uses),
    # not a retyped approximation — this is the "logo, live-site style" look.
    # Sized up substantially again so the whole information block reads as a
    # bold, dominant headline rather than a small cluster of text.
    wordmark = Image.open(os.path.join(ROOT, 'assets', a['wordmark_name'])).convert('RGBA')
    wm_w = 500
    wm_h = round(wordmark.height * (wm_w / wordmark.width))
    wordmark = wordmark.resize((wm_w, wm_h), Image.LANCZOS)
    wm_x = round(cx - wm_w / 2)
    wm_y = 294
    img.paste(wordmark, (wm_x, wm_y), wordmark)

    # The tagline is the one line that can collide with the corner seal if it
    # grows too wide, so it stays close to its prior size while everything
    # else around it scales up.
    phrase = 'Man is the spirit of all things; Gu are the true essence of Heaven and Earth.'
    pf = F.sans_bold(21)
    pw = draw.textlength(phrase, font=pf)
    draw.text((cx - pw / 2, wm_y + wm_h + 18), phrase, font=pf, fill=a['body_color'])

    # A large, slanted brand mark anchored in the corner — bigger again, and
    # pushed even further into the corner (and bleeding further off the
    # edge, like a wax stamp) so its larger nominal size doesn't creep into
    # the centred title/tagline above it.
    paste_hero_seal(img, CARD_W - 98, CARD_H - 86, 190, with_ring=with_ring,
                     seal_path=a['seal_path'], ring_color=a['ring_color'])
    draw = ImageDraw.Draw(img)

    domain = 'reverendinsanity.com.ng'
    df = F.sans_bold(24)
    dw = draw.textlength(domain, font=df)
    draw.text((cx - dw / 2, wm_y + wm_h + 18 + 32), domain, font=df, fill=a['domain_color'])
    return img.convert('RGB')


def bottom_fade(img, color=(0, 0, 0), start=0.60, max_alpha=28):
    """Apply a very soft, low-opacity fade at the bottom of an image."""
    w, h = img.size
    row = []
    for y in range(h):
        t = min(1.0, max(0.0, (y / max(1, h - 1) - start) / (1.0 - start)))
        smooth = t * t * (3 - 2 * t)
        row.append(round(max_alpha * smooth))
    gradient = Image.new('L', (1, h))
    gradient.putdata(row)
    mask = gradient.resize((w, h))
    tint = Image.new('RGB', (w, h), color)
    return Image.composite(tint, img, mask)


def build_default_card():
    """Build the restrained site-wide image-led share card.

    Social platforms already show the page title and description beside the
    image. Keep the image free of duplicate copy and use only the site seal,
    contained in its existing red tile, over a generic bottom fade.
    """
    hero = Image.open(os.path.join(ROOT, 'assets', 'bg-light-4k.webp')).convert('RGB')
    img = bottom_fade(cover_crop(hero, CARD_W, CARD_H))

    tile = Image.open(os.path.join(ROOT, 'assets', 'inline', 'gu-seal-guide-cover.png')).convert('RGBA')
    tile_size = 118
    tile = tile.resize((tile_size, tile_size), Image.Resampling.LANCZOS)
    # Keep the tile inside the central square-safe area, where Reddit and
    # other feed views may crop the wide image to a thumbnail.
    img.paste(tile, ((CARD_W - tile_size) // 2 - 145, CARD_H - tile_size - 48), tile)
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


def share_card_credit(file_record, artist):
    """Return a truthful label/value pair for an artwork share card.

    The catalogue's ``artist`` field also indexes source collections, so it is
    not automatically a creator credit. Only an on-image credit or a matched
    first-party creator source is presented as such; otherwise the card keeps
    the folder, posting account or other source label explicit.
    """
    if file_record.get('creatorCredit'):
        return 'ON-IMAGE ARTIST CREDIT', file_record['creatorCredit']
    if file_record.get('creatorSource'):
        return 'MATCHED CREATOR SOURCE', artist.get('name') or 'Creator not identified'
    account = artist.get('postingAccount')
    name = artist.get('name') or ''
    match = re.match(r'^Unknown artist \(Rednote post by (.+)\)$', name)
    evidence = ' '.join(str(artist.get(key) or '') for key in ('evidence', 'folderName')).lower()
    source_id = str(file_record.get('sourceId') or '').lower()
    socials = artist.get('socials') or []
    rednote_source = ('rednote' in evidence or 'xiaohongshu' in evidence
                      or 'rednote.com' in source_id or 'xiaohongshu.com' in source_id
                      or any(isinstance(social, dict) and (
                          str(social.get('name') or '').lower() in {'rednote', 'xiaohongshu'}
                          or 'rednote.com' in str(social.get('url') or '').lower()
                          or 'xiaohongshu.com' in str(social.get('url') or '').lower()
                      ) for social in socials))
    if account or match or rednote_source:
        posting_name = account or (match.group(1) if match else '')
        if not posting_name:
            posting_name = name if name and not name.lower().startswith('unknown artist') else 'Unidentified Rednote account'
        return 'POSTING ACCOUNT', posting_name
    if artist.get('folderId') or artist.get('tierFolderId'):
        return 'SOURCE FOLDER', name or 'Folder label not identified'
    if name.lower().startswith('unknown artist') or not name:
        return 'ARTIST NOT IDENTIFIED', 'Unidentified'
    return 'SOURCE LABEL', name


def fit_max_dimension(im, max_side=MAX_ARTWORK_CARD_SIDE):
    """Reduce oversized art without changing its aspect ratio or enlarging it."""
    scale = min(1.0, max_side / max(im.size))
    if scale >= 1.0:
        return im.copy()
    size = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
    return im.resize(size, Image.Resampling.LANCZOS)


def build_artwork_card(image_path, title, credit_label, credit_name):
    """Use the source artwork at its own aspect ratio, without a frame or crop.

    Social platforms supply titles and descriptions outside the image. The
    small bottom fade is deliberately subtle so it nearly disappears into art.
    """
    art = Image.open(image_path).convert('RGB')
    return bottom_fade(fit_max_dimension(art)).convert('RGB')


def build_page_card(image_path, title, summary, category, byline='BY THE OMNIARCH'):
    """Render a Reddit-friendly preview from an editorial or wiki page.

    The platform's own UI supplies its source row and link actions; this
    image supplies the story art, headline, short dek and site identity.
    Keep the crisp cover uncropped, while a blurred, softly faded extension
    fills the wide canvas. The headline and label sit in the centered
    square-safe area so Reddit's feed thumbnail crop still carries the story.
    """
    source = Image.open(image_path)
    if source.mode in ('RGBA', 'LA') or 'transparency' in source.info:
        rgba = source.convert('RGBA')
        background = Image.new('RGBA', rgba.size, CREAM + (255,))
        background.alpha_composite(rgba)
        art = fit_max_dimension(background.convert('RGB'))
    else:
        art = fit_max_dimension(source.convert('RGB'))
    card_h = 1200
    art_h = 760
    card = Image.new('RGB', (CARD_W, card_h), CREAM)

    # Native square cards give link unfurls a substantial image area, closer to
    # the large Reddit preview treatment. Keep source art whole; a softened
    # extension fills any side gaps without shrinking the focal image.
    art_backdrop = cover_crop(art, CARD_W, art_h).filter(ImageFilter.GaussianBlur(26))
    art_backdrop = Image.blend(art_backdrop, Image.new('RGB', art_backdrop.size, CREAM), 0.35)
    card.paste(art_backdrop, (0, 0))
    featured = fit_contain(art, 1150, 710)
    card.paste(featured, ((CARD_W - featured.width) // 2, (art_h - featured.height) // 2))

    # Ease the art into the paper panel without an abrupt seam.
    fade_h = 64
    for y in range(fade_h):
        alpha = round(255 * (y / (fade_h - 1)) ** 1.7)
        strip = card.crop((0, art_h - fade_h + y, CARD_W, art_h - fade_h + y + 1))
        card.paste(Image.blend(strip, Image.new('RGB', strip.size, CREAM), alpha / 255),
                   (0, art_h - fade_h + y))

    draw = ImageDraw.Draw(card)
    safe_center = CARD_W / 2
    kicker = (category or 'ARTICLE').upper()
    kicker_font = F.sans_bold(20)
    kicker_y = 785
    draw_mixed_line_centered(draw, safe_center, kicker_y, kicker, kicker_font,
                             F.cjk_bold(20), RED_LINK, letter_spacing=1.4)

    clean_title = re.sub(r'\s+', ' ', str(title or 'Untitled article')).strip()
    title_font_size = 58
    title_font = F.sans_semibold(title_font_size)
    title_lines = wrap_mixed(draw, clean_title, title_font, F.cjk_bold(title_font_size), 960, 2)
    title_top = 830
    line_height = 68
    for index, line in enumerate(title_lines):
        draw_mixed_line_centered(draw, safe_center, title_top + index * line_height, line,
                                 title_font, F.cjk_bold(title_font_size), INK)

    summary_font_size = 25
    summary_font = F.sans_semibold(summary_font_size)
    summary_lines = wrap_mixed(draw, re.sub(r'\s+', ' ', str(summary or '')).strip(),
                               summary_font, F.cjk_regular(summary_font_size), 960, 3)
    summary_top = title_top + len(title_lines) * line_height + 12
    for index, line in enumerate(summary_lines):
        draw_mixed_line_centered(draw, safe_center, summary_top + index * 32, line,
                                 summary_font, F.cjk_regular(summary_font_size), SUBTLE)

    # A compact site seal and readable source line anchor the card, while the
    # platform renders its own title, description and link controls alongside.
    tile_size = 38
    tile = Image.open(os.path.join(ROOT, 'assets', 'inline', 'gu-seal-guide-cover.png')).convert('RGBA')
    tile = tile.resize((tile_size, tile_size), Image.Resampling.LANCZOS)
    footer_text = re.sub(r'\s+', ' ', str(byline or 'GU ZHEN REN ENCYCLOPAEDIA')).strip().upper() + '  ·  REVERENDINSANITY.COM.NG'
    footer_font = F.sans_bold(16)
    footer_width = draw.textlength(footer_text, font=footer_font)
    group_width = tile_size + 14 + footer_width
    group_x = round(safe_center - group_width / 2)
    footer_y = 1138
    card.paste(tile, (group_x, footer_y), tile)
    draw.text((group_x + tile_size + 14, footer_y + 10), footer_text,
              font=footer_font, fill=RED)
    return card


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--catalogue', default=os.path.join(ROOT, 'research/art/catalogue.json'))
    ap.add_argument('--out', help='Directory to write one JPEG per published, non-mature artwork')
    ap.add_argument('--page-manifest', help='JSON list of story-page images and metadata to render')
    ap.add_argument('--page-out', help='Directory for rendered story-page share cards')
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
            image_rel = f.get('image') or f.get('thumbnail')
            if not image_rel:
                skipped_missing += 1
                continue
            image_path = os.path.join(ROOT, image_rel.lstrip('/'))
            if not os.path.exists(image_path) and f.get('thumbnail'):
                image_path = os.path.join(ROOT, f['thumbnail'].lstrip('/'))
            if not os.path.exists(image_path):
                skipped_missing += 1
                continue
            artist = artists.get(f['artist'], {})
            credit_label, credit_name = share_card_credit(f, artist)
            try:
                card = build_artwork_card(image_path, f.get('title') or 'Untitled', credit_label, credit_name)
            except Exception as e:
                print('FAILED', f['id'], e, file=sys.stderr)
                continue
            card.save(os.path.join(args.out, f['id'] + '.jpg'), quality=args.quality, optimize=True)
            written += 1
            if written % 500 == 0:
                print(f'...{written} cards written')
        print(f'Wrote {written} artwork share cards to {args.out} '
              f'({skipped_mature} mature skipped, {skipped_missing} missing source skipped)')

    if args.page_manifest:
        with open(args.page_manifest, encoding='utf-8') as fh:
            pages = json.load(fh)
        if not args.page_out:
            ap.error('--page-out is required with --page-manifest')
        os.makedirs(args.page_out, exist_ok=True)
        written = 0
        for page in pages:
            slug = str(page.get('slug') or '')
            kind = str(page.get('kind') or '')
            image_rel = str(page.get('image') or '')
            if (not re.fullmatch(r'[a-z0-9-]+', slug) or kind not in {'article', 'wiki', 'reader'}
                    or not image_rel.startswith('/assets/')):
                print('SKIPPED invalid page card record', repr(page), file=sys.stderr)
                continue
            image_path = os.path.join(ROOT, image_rel.lstrip('/'))
            if not os.path.isfile(image_path):
                print('SKIPPED missing page cover', slug, image_path, file=sys.stderr)
                continue
            try:
                card = build_page_card(
                    image_path,
                    page.get('title'),
                    page.get('summary'),
                    page.get('category'),
                    page.get('byline') or 'GU ZHEN REN ENCYCLOPAEDIA'
                )
                card.save(os.path.join(args.page_out, kind + '-' + slug + '.jpg'), quality=args.quality, optimize=True)
            except Exception as e:
                print('FAILED page card', slug, e, file=sys.stderr)
                raise
            written += 1
        print(f'Wrote {written} story-page share cards to {args.page_out}')


if __name__ == '__main__':
    main()
