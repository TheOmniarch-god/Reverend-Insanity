#!/usr/bin/env python3
"""Keep the light theme red and the dark theme gold.

The light theme and the dark theme are two palettes of one site: light is the
paper-and-red reading of it, dark is the gold-on-black one. That rule kept
getting broken by accident -- a search pill overridden twice with the last
override gold, a gold foil edge on the story card, warm-brown borders on the
category boxes -- because a literal is easy to add and invisible in review.

So this check reads the stylesheet, resolves which rules apply in light mode,
and fails if any of them still carry a gold or gold-brown colour. A gold that
is legitimately the dark theme's must be written behind
`html[data-theme="dark"]`; a shared rule that legitimately paints its own dark
surface (the search panel, the artwork viewer) is listed below.

Run: python3 tests/theme-palette.py
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSS = (ROOT / 'css/main.css').read_text()

# Rules whose surface is dark in both themes, so their own gold text is not the
# light theme's gold.
DARK_SURFACE = re.compile(r'search-box|search-suggest|art-viewer|tg-omniarch|^:root$')

# Rules carrying a brand's own colour (YouTube red, an external community
# logo's own backing colour) or a caption chip overlaid on photography/video
# thumbnails (white text on a fixed dark-maroon plate for legibility over any
# image). These are independent of the site's red/gold theme switch by
# design, in both directions, so the red-in-dark check below skips them.
BRAND_OR_OVERLAY = re.compile(r'aria-label\^=|editorial-image-label|saga-of-gu|donghua-card-tag|gu-seal-icon')


def is_gold(value):
    """True for a gold, gold-brown or warm-copper colour, hex or rgb()."""
    found = []
    for m in re.finditer(r'#([0-9a-fA-F]{6})\b', value):
        h = m.group(1).lower()
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        if r > g > b and (r - b) > 40 and r > 110 and g > 85 and b < 190:
            found.append('#' + h)
    for m in re.finditer(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', value):
        r, g, b = (int(x) for x in m.groups())
        if r > g > b and (r - b) > 35 and 100 < r < 235 and 70 < g < 200 and b < 160:
            found.append(m.group(0) + ')')
    return found


def is_red(value):
    """True for the light theme's maroon/red accent family, hex or rgb().

    Distinguished from gold by a low, red-dominant green channel (gold's
    green channel tracks close to its red channel; red's sits well below it).
    """
    found = []
    for m in re.finditer(r'#([0-9a-fA-F]{6})\b', value):
        h = m.group(1).lower()
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        if r > g and r > b and abs(g - b) < 40 and (r - g) > 40 and r > 90 and g < 110:
            found.append('#' + h)
    for m in re.finditer(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', value):
        r, g, b = (int(x) for x in m.groups())
        if r > g and r > b and abs(g - b) < 40 and (r - g) > 40 and r > 90 and g < 110:
            found.append(m.group(0) + ')')
    return found


def rules(text):
    """(selector, property, value) for every declaration, comments stripped."""
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    for block in re.finditer(r'([^{}]+)\{([^{}]*)\}', text):
        selectors = block.group(1).strip()
        for decl in block.group(2).split(';'):
            if ':' not in decl:
                continue
            prop, _, value = decl.partition(':')
            yield selectors, prop.strip(), value.strip()


def applies_in_light(selector):
    """A rule reaches light mode unless it is scoped to the dark theme alone."""
    dark = 'data-theme="dark"' in selector
    light_only = 'html:not([data-theme="dark"])' in selector
    return not dark or light_only


def clean_selector(selector):
    return re.sub(r'html:not\(\[data-theme="dark"\]\)\s*', '', selector).strip()


base_gold, light_overrides = [], []
for selector, prop, value in rules(CSS):
    # Every light-only declaration can cover a shared rule, whether or not it is
    # itself gold: the override is usually the red one.
    if 'html:not([data-theme="dark"])' in selector:
        light_overrides.append((clean_selector(selector), prop))
    if is_gold(value) and applies_in_light(selector) \
            and not DARK_SURFACE.search(clean_selector(selector)) \
            and not BRAND_OR_OVERLAY.search(clean_selector(selector)):
        base_gold.append((clean_selector(selector), prop, is_gold(value)))

# A base rule's gold is gone if a later light-only rule sets the same property on
# an element the selector matches. That is how the cascade resolves it, and it is
# what a browser will paint.
left = []
for selector, prop, hits in base_gold:
    element = selector.split(',')[0].strip().split()[-1]
    element = re.sub(r'::?[a-z-]+$', '', element)
    family = {'border', 'border-bottom', 'border-color', 'border-top', 'border-left', 'border-right', 'border-bottom-color', 'border-top-color', 'border-left-color', 'border-right-color'}
    covered = any(o_prop == prop or (o_prop in family and prop in family)
                  for o_sel, o_prop in light_overrides
                  if element and element in o_sel)
    if not covered:
        left.append(f'{selector} {{{prop}}}: {", ".join(hits)}')

# The search panel is light in light mode, despite its shared dark styles.
# Explicit light-only rules must never introduce gold there (or anywhere else).
for selector, prop, value in rules(CSS):
    if 'html:not([data-theme="dark"])' in selector:
        assert not is_gold(value), f'gold in light-only rule: {selector} {{{prop}}}: {value}'

# The search highlight has a shared gold rule, so require its light override.
assert any('#search-suggest mark' in selector and prop == 'color' and not is_gold(value)
           for selector, prop, value in rules(CSS)
           if 'html:not([data-theme="dark"])' in selector), 'search highlights need a light red override'

# And the dark theme must keep its gold: a palette test that washed both themes
# red would pass the check above and be just as wrong.
dark_gold = [(s, p, is_gold(v)) for s, p, v in rules(CSS)
             if 'data-theme="dark"' in s and is_gold(v)]
assert dark_gold, 'the dark theme has lost its gold entirely'

# --- The mirror bug: light theme's red bleeding into dark mode ------------
# This is the direction that actually kept recurring in practice: a shared
# rule (or a focus ring, a badge, a category box) carries the literal red
# hex with no `html[data-theme="dark"]` override anywhere, so it stays red
# even once the page is switched to dark/gold. Same cascade-aware approach
# as the gold check above, mirrored: collect every dark-scoped override,
# then flag any red base rule whose element+property isn't covered by one.
dark_overrides = []
for selector, prop, value in rules(CSS):
    if 'data-theme="dark"' in selector and 'html:not(' not in selector:
        dark_overrides.append((clean_selector(selector.replace('html[data-theme="dark"]', '').strip()), prop))

def applies_in_dark(selector):
    return 'html:not([data-theme="dark"])' not in selector

base_red = []
for selector, prop, value in rules(CSS):
    if 'data-theme="dark"' in selector:
        continue  # this rule IS the dark-mode scoping, not a base rule
    if is_red(value) and applies_in_dark(selector) and not BRAND_OR_OVERLAY.search(selector) \
            and not DARK_SURFACE.search(selector):
        base_red.append((selector, prop, is_red(value)))

left_red = []
for selector, prop, hits in base_red:
    element = selector.split(',')[0].strip().split()[-1]
    element = re.sub(r'::?[a-z-]+$', '', element)
    family = {'border', 'border-bottom', 'border-color', 'border-top', 'border-left', 'border-right', 'border-bottom-color', 'border-top-color', 'border-left-color', 'border-right-color'}
    covered = any(o_prop == prop or (o_prop in family and prop in family)
                  for o_sel, o_prop in dark_overrides
                  if element and element in o_sel)
    if not covered:
        left_red.append(f'{selector} {{{prop}}}: {", ".join(hits)}')

if left or left_red:
    if left:
        print('FAIL: gold still reaches the light theme in '
              f'{len(left)} rule(s):')
        for item in left:
            print('  ' + item)
    if left_red:
        print('FAIL: red still reaches the dark theme (no dark override) in '
              f'{len(left_red)} rule(s):')
        for item in left_red:
            print('  ' + item)
    sys.exit(1)

print(f'PASS: {len(light_overrides)} light-theme rules carry red over the shared '
      f'palette; no gold reaches light mode; {len(dark_gold)} dark-theme rules keep theirs; '
      f'no red reaches dark mode uncovered ({len(dark_overrides)} dark overrides checked)')
