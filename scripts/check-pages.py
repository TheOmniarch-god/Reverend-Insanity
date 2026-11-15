"""Check exported HTML's root-relative links and private-file exclusions."""
from pathlib import Path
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
for field in ['folderResolution', 'exactDerivativeAliasOf', 'aliasEvidence']:
    assert '"' + field + '"' not in public_catalogue, 'private field leaked into exported data: ' + field
for route in ['chapter-1', 'category-men', 'atoz/A']:
    assert (root / 'wiki' / route / 'index.html').is_file(), route
print(f'PASS: {checked} HTML references; chapter/category/A–Z routes; private-file isolation')
