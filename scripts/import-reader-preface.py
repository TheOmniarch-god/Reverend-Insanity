#!/usr/bin/env python3
"""Import the translated preface from a downloaded ri-public-site/preface.html.

Usage: python3 scripts/import-reader-preface.py /path/to/preface.html <source-revision>
The prose parser is shared with the chapter importer; verify paragraph IDs before
publishing and record the exact upstream revision in the generated payload.
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('reader_import', root / 'scripts/import-reader-chapters.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
source = Path(sys.argv[1]).read_text(encoding='utf8')
revision = sys.argv[2]
if not re.fullmatch(r'[0-9a-f]{40}', revision):
    raise SystemExit('Provide the full source commit SHA')
parser = module.ProseParser()
parser.feed(source)
expected = len(re.findall(r'<p\b[^>]*\bid="p\d+"', source))
if not parser.title or not expected or len(parser.rows) != expected:
    raise SystemExit(f'Preface: found {len(parser.rows)} paragraphs, expected {expected}')
payload = {'source': 'TheOmniarch-god/ri-public-site/preface.html', 'revision': revision,
           'title': parser.title.removesuffix(' · Gu Zhen Ren').strip(), 'paragraphs': parser.rows}
(root / 'reader/preface.js').write_text('window.READER_PREFACE = ' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
print(f'Preface: {len(parser.rows)} paragraphs from {revision}')
