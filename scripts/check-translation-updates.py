#!/usr/bin/env python3
"""Compare a checked-out translation with the published reader snapshot.

Exit 0 when unchanged, 2 when content or chapters changed, and 1 for a
malformed source. Reports do not publish changes; they require editorial review.
"""
import difflib
import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('chapter_import', ROOT / 'scripts/import-reader-chapters.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

def compare(directory):
    text = (ROOT / 'reader/chapters.js').read_text(encoding='utf8')
    prefix = 'window.READER_DATA = '
    if not text.startswith(prefix) or not text.rstrip().endswith(';'):
        raise ValueError('Unexpected reader snapshot format')
    snapshot = json.loads(text.strip()[len(prefix):-1])
    existing = {c['number']: c for c in snapshot['chapters']}
    paths = {int(m.group(1)): p for p in directory.glob('chapter-*.html') if (m := re.fullmatch(r'chapter-(\d+)\.html', p.name))}
    if not paths or sorted(paths) != list(range(1, max(paths) + 1)):
        raise ValueError('Source chapter files are missing or not contiguous')
    changes = []
    for n in sorted(set(existing) | set(paths)):
        if n not in existing:
            changes.append(f'Chapter {n}: new chapter; full review required')
            continue
        if n not in paths:
            changes.append(f'Chapter {n}: missing from source checkout; verify before removing anything')
            continue
        html = paths[n].read_text(encoding='utf8')
        parser = module.ProseParser()
        parser.feed(html)
        expected = len(re.findall(r'<p\b[^>]*\bid="p', html))
        if not parser.title or not expected or len(parser.rows) != expected:
            raise ValueError(f'Chapter {n}: failed paragraph validation')
        old = existing[n]
        if parser.title.strip() != old['title']:
            changes.append(f'Chapter {n}: title changed')
        before = [json.dumps(row, ensure_ascii=False, sort_keys=True) for row in old['paragraphs']]
        after = [json.dumps(row, ensure_ascii=False, sort_keys=True) for row in parser.rows]
        for operation, a, b, c, d in difflib.SequenceMatcher(a=before, b=after, autojunk=False).get_opcodes():
            if operation != 'equal':
                changes.append(f'Chapter {n}: {operation}, snapshot paragraphs {a+1}–{b}, source paragraphs {c+1}–{d}')
    return changes

if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: check-translation-updates.py /path/to/translation-checkout')
    try:
        changes = compare(Path(sys.argv[1]))
    except (OSError, ValueError, KeyError) as e:
        print(f'Translation check failed: {e}', file=sys.stderr)
        sys.exit(1)
    print('\n'.join(changes) if changes else 'No chapter title or prose changes found.')
    sys.exit(2 if changes else 0)
