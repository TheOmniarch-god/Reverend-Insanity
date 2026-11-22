#!/usr/bin/env python3
"""Point every page's ?v= tags at the bytes they actually load.

Same rule as restamp-shell.py (first ten hex digits of the SHA-256 of the
asset file), but applied across every index.html under the repo, not just
the root shell. Needed because css/main.css changed and every page's own
cache-busting query string for it is now stale.

  python3 scripts/restamp-all.py            # rewrite in place
  python3 scripts/restamp-all.py --check    # exit non-zero if any tag is stale
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSET = re.compile(r'\b(src|href)="(/(?:js|css)/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"')


def main(argv):
    check = '--check' in argv
    pages = sorted(p for p in ROOT.rglob('index.html') if 'dist' not in p.parts)
    total_stale = []
    total_missing = []
    changed_files = 0

    cache = {}

    def digest_for(url):
        if url not in cache:
            local = ROOT / url.lstrip('/')
            cache[url] = hashlib.sha256(local.read_bytes()).hexdigest()[:10] if local.is_file() else None
        return cache[url]

    for page in pages:
        source = page.read_text(encoding='utf-8')
        stale = []

        def restamp(match):
            attr, url = match.group(1), match.group(2)
            digest = digest_for(url)
            if digest is None:
                total_missing.append(f'{page}: {url}')
                return match.group(0)
            if f'?v={digest}' not in match.group(0):
                stale.append(f'{url} -> {digest}')
            return f'{attr}="{url}?v={digest}"'

        restamped = ASSET.sub(restamp, source)
        if stale:
            total_stale.append((page, stale))
            if not check:
                page.write_text(restamped, encoding='utf-8')
                changed_files += 1

    for url in total_missing:
        print(f'missing: {url}')
    if not total_stale:
        print(f'all {len(pages)} page(s) current')
        return 1 if total_missing else 0
    if check:
        for page, stale in total_stale:
            print(f'{page}: ' + ', '.join(stale))
        return 1
    print(f'restamped {changed_files} file(s) across {len(pages)} page(s)')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
