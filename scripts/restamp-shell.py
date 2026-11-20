#!/usr/bin/env python3
"""Point the shell's ?v= tags at the bytes it actually loads.

`export-pages.cjs` versions the copy it writes into `dist/`, but `index.html` in
the repository root is the source it reads, so its tags still name the previous
build. Rebuilding the gallery data therefore leaves the root page asking for a
`js/gallery-data.js?v=...` that no longer exists -- the deploy is green and a
returning visitor sees yesterday's gallery, or a local test fails on a hash that
is one build behind.

The tag is the same rule the exporter uses: the first ten hex digits of the
SHA-256 of the file being served. Nothing is invented, and a tag that already
matches is left untouched so the file is not rewritten for nothing.

  python3 scripts/restamp-shell.py            # rewrite index.html in place
  python3 scripts/restamp-shell.py --check    # exit non-zero if a tag is stale
"""
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHELL = ROOT / 'index.html'
ASSET = re.compile(r'\b(src|href)="(/(?:js|css)/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"')


def main(argv):
    check = '--check' in argv
    source = SHELL.read_text()
    stale, missing = [], []

    def restamp(match):
        attr, url = match.group(1), match.group(2)
        local = ROOT / url.lstrip('/')
        if not local.is_file():
            missing.append(url)
            return match.group(0)
        digest = hashlib.sha256(local.read_bytes()).hexdigest()[:10]
        if f'?v={digest}' not in match.group(0):
            stale.append(f'{url} -> {digest}')
        return f'{attr}="{url}?v={digest}"'

    restamped = ASSET.sub(restamp, source)
    for url in missing:
        print(f'{url}: named by the shell but not on disk')
    if not stale:
        print(f'shell tags are current ({len(ASSET.findall(source))} asset(s))')
        return 1 if missing else 0
    if check:
        print('stale tags: ' + ', '.join(stale))
        return 1
    SHELL.write_text(restamped)
    print('restamped: ' + ', '.join(stale))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
