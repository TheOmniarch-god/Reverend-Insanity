#!/usr/bin/env python3
"""Build the site's hand-designed, non-AI Open Graph cover in Pillow."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og-image-grand-design.jpg"
S = 2
W, H = 1200, 630
w, h = W * S, H * S

# A restrained charcoal-to-oxblood field, built as vector-like layers.
im = Image.new("RGB", (w, h))
pix = im.load()
for y in range(h):
    t = y / max(1, h - 1)
    top = (21, 25, 27)
    bottom = (37, 22, 24)
    c = tuple(round(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
    for x in range(w):
        # Subtle warmth grows toward the right, behind the celestial motif.
        glow = max(0.0, 1 - math.sqrt(((x / w) - .80) ** 2 + ((y / h) - .38) ** 2) / .7)
        pix[x, y] = (min(255, int(c[0] + 19 * glow)), min(255, int(c[1] + 3 * glow)), min(255, int(c[2] + 1 * glow)))

d = ImageDraw.Draw(im, "RGBA")
def xy(points): return [(int(x*S), int(y*S)) for x, y in points]
def line(points, fill, width=1): d.line(xy(points), fill=fill, width=max(1, int(width*S)), joint="curve")
def polygon(points, fill): d.polygon(xy(points), fill=fill)
def ellipse(box, fill=None, outline=None, width=1):
    d.ellipse(tuple(int(v*S) for v in box), fill=fill, outline=outline, width=max(1, int(width*S)))

# Fine architectural frame and registration marks.
d.rounded_rectangle((26*S, 26*S, (W-26)*S, (H-26)*S), radius=13*S, outline=(201, 162, 104, 95), width=1*S)
for x, y, sx, sy in [(48,48,1,1),(W-48,48,-1,1),(48,H-48,1,-1),(W-48,H-48,-1,-1)]:
    line([(x,y),(x+18*sx,y)], (219,181,116,190), 1.4)
    line([(x,y),(x,y+18*sy)], (219,181,116,190), 1.4)

# Celestial disc, orbit rings and measured radial marks.
cx, cy = 914, 252
for r, alpha in [(218,16),(194,20),(168,25)]:
    ellipse((cx-r,cy-r,cx+r,cy+r), fill=(139,35,38,alpha))
ellipse((cx-144,cy-144,cx+144,cy+144), fill=(154,46,47,238))
ellipse((cx-131,cy-131,cx+131,cy+131), outline=(220,167,110,155), width=1)
ellipse((cx-112,cy-112,cx+112,cy+112), outline=(242,205,151,67), width=1)
# Orbit arcs are drawn as lightly interrupted circles, a designed celestial instrument.
for r, a0, a1, color, wt in [(239,202,337,(225,181,117,112),1.3),(263,18,146,(225,181,117,72),1),(207,18,165,(250,221,171,76),1)]:
    d.arc(tuple(int(v*S) for v in (cx-r,cy-r,cx+r,cy+r)), start=a0, end=a1, fill=color, width=max(1,int(wt*S)))
for deg in range(0, 360, 15):
    angle = math.radians(deg)
    r0, r1 = 249, 258 if deg % 45 == 0 else 253
    line([(cx+r0*math.cos(angle),cy+r0*math.sin(angle)),(cx+r1*math.cos(angle),cy+r1*math.sin(angle))], (235,196,132,118), 1)

# Distant ridgelines, built as original geometric silhouettes.
polygon([(545,405),(650,302),(700,344),(787,248),(837,316),(902,226),(977,328),(1050,266),(1168,385),(1200,397),(1200,630),(500,630)], (54,57,58,210))
polygon([(522,459),(651,358),(711,399),(790,308),(858,390),(934,304),(1008,396),(1085,328),(1200,444),(1200,630),(490,630)], (38,42,43,245))
polygon([(500,518),(632,425),(713,467),(818,365),(890,459),(976,383),(1060,476),(1132,418),(1200,476),(1200,630),(470,630)], (28,32,33,255))
# Fine ridge accents in muted gold and pale stone.
line([(545,405),(650,302),(700,344),(787,248),(837,316)], (204,170,116,115), 1.5)
line([(837,316),(902,226),(977,328),(1050,266),(1168,385)], (204,170,116,88), 1.3)
line([(522,459),(651,358),(711,399),(790,308),(858,390)], (230,220,197,75), 1)
line([(858,390),(934,304),(1008,396),(1085,328),(1200,444)], (230,220,197,62), 1)

# A small, hand-drawn Gu moth mark at the center of the celestial disc.
# Its symmetry is deliberate graphic design, not a generated character image.
body = (cx, 246)
polygon([(cx-7,242),(cx-44,215),(cx-71,219),(cx-53,239),(cx-30,252),(cx-11,253)], (237,208,149,230))
polygon([(cx+7,242),(cx+44,215),(cx+71,219),(cx+53,239),(cx+30,252),(cx+11,253)], (237,208,149,230))
polygon([(cx-8,250),(cx-43,260),(cx-54,280),(cx-25,272),(cx-9,260)], (199,157,103,220))
polygon([(cx+8,250),(cx+43,260),(cx+54,280),(cx+25,272),(cx+9,260)], (199,157,103,220))
line([(cx,231),(cx,278)], (247,231,179,255), 3)
ellipse((cx-4,227,cx+4,235), fill=(251,232,186,255))
line([(cx-2,229),(cx-14,216)], (247,231,179,210), 1)
line([(cx+2,229),(cx+14,216)], (247,231,179,210), 1)
for side in (-1,1):
    line([(cx+side*12,238),(cx+side*45,225),(cx+side*60,224)], (255,230,184,145), 1)
    line([(cx+side*10,250),(cx+side*39,263),(cx+side*46,272)], (255,230,184,130), 1)

# Left-side typographic hierarchy; all text remains live-editable in source.
serif = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
serif_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
sans = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
sans_bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(path, size): return ImageFont.truetype(path, int(size*S))
def text(pos, value, f, fill, spacing=0):
    x, y = pos
    if not spacing:
        d.text((int(x*S),int(y*S)), value, font=f, fill=fill)
        return
    for ch in value:
        d.text((int(x*S),int(y*S)), ch, font=f, fill=fill)
        x += d.textlength(ch, font=f) / S + spacing

text((82,112), "THE GU WORLD", font(sans_bold,13), (225,184,119,255), spacing=3.0)
line([(82,145),(128,145)], (155,52,48,255), 3)
text((78,164), "GU ZHEN REN", font(serif_bold,58), (246,239,222,255))
text((83,248), "ENCYCLOPAEDIA", font(sans_bold,17), (204,163,112,255), spacing=3.0)
line([(82,291),(452,291)], (213,172,113,130), 1)
text((82,319), "Characters · Gu · Cultivation", font(sans,17), (226,218,202,238))
text((82,347), "A field guide to a world of" , font(sans,17), (226,218,202,238))
text((82,375), "ambition, change and living Gu.", font(sans,17), (226,218,202,238))

# Footer signature and seal block.
line([(82,500),(1116,500)], (207,167,111,94), 1)
d.rounded_rectangle((82*S,525*S,122*S,565*S), radius=5*S, fill=(139,35,38,255), outline=(222,181,118,235), width=1*S)
# Original abstract seal mark: balanced bars and a central aperture.
line([(91,536),(113,536)], (248,230,194,255), 2)
line([(91,543),(113,543)], (248,230,194,255), 2)
line([(91,550),(113,550)], (248,230,194,255), 2)
line([(98,532),(98,559)], (248,230,194,220), 1)
line([(106,532),(106,559)], (248,230,194,220), 1)
text((139,535), "REVEREND INSANITY ENCYCLOPAEDIA", font(sans_bold,11), (230,211,176,255), spacing=1.55)
text((139,555), "THEOMNIARCH.COM.NG", font(sans,9), (177,165,146,230), spacing=1.4)

# Restrained grain for a printed, editorial finish.
random.seed(1841)
noise = Image.new("RGBA", (w,h), (0,0,0,0)); nd = ImageDraw.Draw(noise)
for _ in range(14500):
    x=random.randrange(w); y=random.randrange(h); alpha=random.randrange(3,12)
    nd.point((x,y), fill=(245,223,184,alpha))
im = Image.alpha_composite(im.convert("RGBA"), noise).convert("RGB")
im = im.resize((W,H), Image.Resampling.LANCZOS)
OUT.parent.mkdir(parents=True, exist_ok=True)
im.save(OUT, "JPEG", quality=92, optimize=True, progressive=True)
print(f"Wrote hand-designed social card: {OUT} ({W}x{H})")
