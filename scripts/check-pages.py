"""Check exported HTML's root-relative links and private-file exclusions."""
from pathlib import Path
import hashlib
import re
from urllib.parse import urlsplit, unquote

root = Path(__file__).resolve().parents[1] / 'dist'
assert (root / 'index.html').is_file(), 'Run node scripts/export-pages.cjs first'
missing = set()
checked = 0
for page in root.rglob('*.html'):
    for url in re.findall(r'''(?:src|href)=["']([^"']+)''', page.read_text()):
        if not url.startswith('/') or url.startswith('//'):
            continue
        target = root / unquote(urlsplit(url).path).lstrip('/')
        checked += 1
        if not target.is_file() and not (target / 'index.html').is_file():
            missing.add(url)
assert not missing, f'Missing local targets: {sorted(missing)}'
for excluded in ['Read', 'sources', 'data', 'research', 'tests', 'scripts', 'google_drive', '.git', 'vercel.json', 'DEPLOY.md']:
    assert not (root / excluded).exists(), excluded
public_catalogue = (root / 'js/gallery-data.js').read_text()
for field in ['folderResolution', 'exactDerivativeAliasOf', 'aliasEvidence', 'aliasSourceIds']:
    assert '"' + field + '"' not in public_catalogue, 'private field leaked into exported data: ' + field
for route in ['chapter-1', 'category-men', 'atoz/A']:
    assert (root / 'wiki' / route / 'index.html').is_file(), route

# A cached script or stylesheet is invisible in review: the deploy succeeds, the
# bytes on the origin are correct, and a returning visitor keeps running last
# week's file. Every js/css the shell loads must therefore carry a ?v= tag that
# is the hash of the file actually written next to it.
ASSET = re.compile(r'''(?:src|href)="/((?:js|css)/[^"?]+\.(?:js|css))\?v=([0-9a-f]{10})"''')
stale = []
tagged = set()
for page in root.rglob('*.html'):
    for rel, tag in ASSET.findall(page.read_text()):
        local = root / rel
        assert local.is_file(), f'{page} loads a missing file: {rel}'
        expected = hashlib.sha256(local.read_bytes()).hexdigest()[:10]
        if tag != expected:
            stale.append(f'{rel} is served as ?v={tag} but its content hashes to {expected}')
        tagged.add(rel)
assert not stale, f'cache-busting tags do not match the served files: {sorted(stale)[:3]}'
assert tagged, 'no versioned script or stylesheet was found; the export is not versioning'
# Every page has to answer for itself in the HTML that is actually served.
# A shared or unfurled link, or a crawler that does not run JavaScript, sees
# only these tags, so a missing canonical or a copied hub title is a real fault.
TITLE = re.compile(r'<title>(.*?)</title>', re.S)
CANON = re.compile(r'<link rel="canonical" href="([^"]+)">')
titles, canonicals, meta_counts = {}, {}, {}
for page in root.rglob('*.html'):
    text = page.read_text()
    # A redirect page is not a destination, and the root shell is the front
    # page itself, which carries its own tags in index.html.
    is_redirect = 'http-equiv="refresh"' in text or page.name == '404.html' or page.parent == root
    title = TITLE.search(text)
    canon = CANON.search(text)
    assert title, f'page has no title: {page}'
    title = title.group(1)
    if not is_redirect:
        assert canon, f'page has no canonical: {page}'
        canonicals[canon.group(1)] = canonicals.get(canon.group(1), 0) + 1
        titles.setdefault(title, set()).add(str(page))
    meta_counts[title] = meta_counts.get(title, 0) + 1
dupes = {url: n for url, n in canonicals.items() if n > 1}
assert not dupes, f'two pages claim the same address: {list(dupes)[:3]}'
bare = 'Gu Zhen Ren Encyclopedia | Reverend Insanity'
assert bare not in titles, 'a wiki page still shows the site title instead of its own'
# Two pages may legitimately carry the same title when they describe the same
# subject: the prose article and the artwork gallery for it, or the two names
# the protagonist is known by. They must still have distinct canonicals.
ALIAS = {('gu-zhen-ren', 'reverend-insanity'), ('gallery-legends', 'the-legends-of-ren-zu'),
         ('gallery-file-hope-gu', 'hope-gu')}
shared = {t: p for t, p in titles.items() if len(p) > 1}
unexplained = {}
generic = []
for title, pages in shared.items():
    slugs = {Path(x).parent.relative_to(root / 'wiki').as_posix() for x in pages}
    stems = {re.sub(r'^gallery-', '', s) for s in slugs}
    # Artwork pages inherit the collection owner's own filename, and that name
    # is sometimes reused for several different pieces. Those are reported
    # below rather than failed, because renaming them would invent a title.
    if all(s.startswith('gallery-file-') for s in slugs):
        generic.append(title)
        continue
    # One artwork page may carry the same title as the prose article naming the
    # same subject: the source filename is the title, and "Bai Ning Bing.jpg"
    # is exactly what that page is. That is allowed when a single article is
    # involved; its address is a human slug while the artwork page's address is
    # an opaque id, so the pair cannot be told apart from the URL alone. Any
    # other sharing -- two articles, two artwork pages, or artwork pages under
    # different articles -- is still a fault, and every address must differ.
    artwork = {s for s in slugs if s.startswith('gallery-file-')}
    if len(artwork) == len(slugs) - 1 and len(stems) > 1:
        continue
    if len(stems) != 1 and tuple(sorted(slugs)) not in ALIAS:
        unexplained[title] = sorted(slugs)
assert not unexplained, f'pages share a title instead of naming themselves: {list(unexplained.items())[:2]}'
assert len(canonicals) > 2000, f'only {len(canonicals)} canonical addresses: export incomplete'
# The sitemap must describe the site that was actually written, not a stale list.
sitemap = (root / 'sitemap.xml').read_text()
listed = set(re.findall(r'<loc>https://www\.reverendinsanity\.com\.ng/([^<]*)</loc>', sitemap))
published = {url.split('reverendinsanity.com.ng/', 1)[1] for url in canonicals}
listed_norm = {l.rstrip('/') for l in listed}
missing_from_sitemap = {p for p in published if p and p.rstrip('/') not in listed_norm}
assert not missing_from_sitemap, f'routes missing from the sitemap: {sorted(missing_from_sitemap)[:5]}'
print(f'PASS: {checked} HTML references; {len(canonicals)} unique canonicals; '
      f'{len(titles)} unique titles; {len(listed)} sitemap URLs; private-file isolation')
if generic:
    print(f'NOTE: {len(generic)} source titles are shared by several artwork files '
          f'(the collection reused names such as "Reverend Insanity artwork 38"); '
          f'each still has its own address.')
