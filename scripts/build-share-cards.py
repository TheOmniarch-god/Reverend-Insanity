#!/usr/bin/env python3
"""Generate Open Graph / social share cards for the site.

Two things can be produced:

1. The single, site-wide default card (``--default-out``), used on the home
   page and every wiki/lore page that is not a specific artwork. This is a
   small, hand-approved brand asset meant to be committed to the repository,
   not regenerated on every export.

2. One card per published, non-mature artwork (``--out``), each one framed in
   the same light, Poppins-set layout and carrying that artwork's own
   thumbnail, title and evidence-aware creator/source label. A folder or posting
   account is never presented as the artist unless a separate credit is recorded.
   These are build output: regenerated on every export, written into ``dist/``
   and never committed to the private repository.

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
import math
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


def build_default_card(with_ring=False, theme='light'):
    """Build the single site-wide default share card. `theme` selects which
    of the site's own two CSS themes (light/dark) to follow — a static
    share image can't react to a viewer's own preference, so it commits to
    one; light is what unauthenticated/default visitors see and is what
    ships, but a dark alternative (matching html[data-theme="dark"]) can be
    produced from the same layout for comparison."""
    return _apply_default_overlay(_themed_backdrop(theme), theme, with_ring=with_ring)


def build_default_card_split(with_ring=False, seam_left_y=430, seam_right_y=10, feather=70):
    """A dusk-to-dawn hybrid: the light and dark hero artworks meet along a
    soft diagonal seam while both are still vivid (so you can actually see
    two different pieces of art, not just two different fade-outs), then
    both settle into a single dark, gold-lettered text panel — one
    internally consistent theme for every word and the seal, so nothing
    blends into illegible or muddy half-and-half colour. `seam_left_y` /
    `seam_right_y` set the seam's height at the card's left/right edges."""
    light_hero = cover_crop(Image.open(os.path.join(ROOT, 'assets', 'bg-light-4k.webp')).convert('RGB'), CARD_W, CARD_H)
    dark_hero = cover_crop(Image.open(os.path.join(ROOT, 'assets', 'bg-dark-4k.webp')).convert('RGB'), CARD_W, CARD_H)
    w, h = CARD_W, CARD_H
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).polygon(
        [(0, 0), (w, 0), (w, seam_right_y), (0, seam_left_y)], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather))
    combined = Image.composite(light_hero, dark_hero, mask)
    # Settle the whole combined backdrop into ONE consistent dark surface
    # tone, regardless of which art shows through above, so the type panel
    # below is always legible gold-on-near-black rather than straddling two
    # different target colours.
    combined = Image.blend(combined, Image.new('RGB', (w, h), DARK_SURFACE), 0.12)
    combined = vertical_fade(combined, DARK_SURFACE, [(0.0, 40), (0.46, 150), (0.72, 255), (1.0, 255)])
    return _apply_default_overlay(combined, 'dark', with_ring=with_ring)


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


def build_artwork_card(image_path, title, credit_label, credit_name):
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
    kicker = 'GU ZHEN REN ENCYCLOPAEDIA'
    kf = F.sans_semibold(17)
    draw_mixed_line(draw, (panel_x, 96), kicker, kf, kf, RED_DIM, letter_spacing=2)

    title_latin = F.sans_bold(44)
    title_cjk = F.cjk_bold(40)
    lines = wrap_mixed(draw, title, title_latin, title_cjk, panel_w, 4)
    ty = 140
    for line in lines:
        draw_mixed_line(draw, (panel_x, ty), line, title_latin, title_cjk, INK)
        ty += 54

    # Keep a verified creator credit distinct from the source folder or
    # posting account. The label is explicit so a collection name cannot be
    # mistaken for the person who made the image.
    label_f = F.sans_semibold(15)
    draw_mixed_line(draw, (panel_x, ty + 22), credit_label, label_f, label_f, RED_DIM, letter_spacing=2)

    credit_latin = F.sans_bold(28)
    credit_cjk = F.cjk_bold(26)
    credit_lines = wrap_mixed(draw, credit_name, credit_latin, credit_cjk, panel_w, 1)
    draw_mixed_line(draw, (panel_x, ty + 50), credit_lines[0] if credit_lines else credit_name, credit_latin, credit_cjk, RED)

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
    ap.add_argument('--ring', action='store_true', help='Include the decorative ring of text behind the default card\'s seal')
    ap.add_argument('--theme', choices=['light', 'dark'], default='light', help='Palette for the default card')
    ap.add_argument('--split', action='store_true', help='Render a diagonal light/dark blend of the default card instead of a single theme')
    ap.add_argument('--ids', help='Comma-separated artwork ids to limit to (testing)')
    ap.add_argument('--limit', type=int, help='Only process the first N files (testing)')
    ap.add_argument('--quality', type=int, default=82)
    args = ap.parse_args()

    if args.default_out:
        if args.split:
            card = build_default_card_split(with_ring=args.ring)
        else:
            card = build_default_card(with_ring=args.ring, theme=args.theme)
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
            credit_label, credit_name = share_card_credit(f, artist)
            try:
                card = build_artwork_card(thumb_path, f.get('title') or 'Untitled', credit_label, credit_name)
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
