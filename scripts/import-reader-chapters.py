#!/usr/bin/env python3
"""Import published chapter prose from locally downloaded reader HTML.

Usage: python3 scripts/import-reader-chapters.py /path/to/reader-html SOURCE_REVISION
Source: TheOmniarch-god/ri-public-site; download the published chapter-N.html
files separately. Only prose paragraphs and emphasis are copied. Interactive
art controls remain on the original reader, which stays linked from each page.
"""
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class ProseParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.paragraph = None
        self.rows = []
        self.title = None
        self.in_title = False
        self.poem_depth = None
        self.note_depth = 0

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get('class', '').split()
        if self.note_depth:
            self.note_depth += 1
            return
        if self.paragraph is not None and tag == 'a' and 'note-ref' in classes:
            self.note_depth = 1
            return
        if tag == 'p' and 'ch-title' in classes:
            self.in_title = True
            self.title = ''
        if not self.depth:
            if tag == 'div' and 'prose' in classes:
                self.depth = 1
            return
        if tag == 'div':
            self.depth += 1
            if 'prose-poem' in classes:
                self.poem_depth = self.depth
        if tag == 'p':
            if self.paragraph is not None:
                raise ValueError('nested paragraph')
            self.paragraph = {'html': '', 'scene': 'scene-break' in classes, 'poem': self.poem_depth is not None}
        elif self.paragraph is not None and tag in ('em', 'strong', 'i', 'b'):
            self.paragraph['html'] += '<' + tag + '>'
        elif self.paragraph is not None and tag == 'br':
            self.paragraph['html'] += '<br>'

    def handle_endtag(self, tag):
        if self.note_depth:
            self.note_depth -= 1
            return
        if self.in_title and tag == 'p':
            self.in_title = False
        if not self.depth:
            return
        if tag == 'p' and self.paragraph is not None:
            self.paragraph['html'] = self.paragraph['html'].strip()
            if self.paragraph['html']:
                self.rows.append(self.paragraph)
            self.paragraph = None
        elif self.paragraph is not None and tag in ('em', 'strong', 'i', 'b'):
            self.paragraph['html'] += '</' + tag + '>'
        if tag == 'div':
            if self.poem_depth == self.depth:
                self.poem_depth = None
            self.depth -= 1

    def handle_data(self, data):
        if self.note_depth:
            return
        if self.in_title:
            self.title += data
        if self.paragraph is not None:
            self.paragraph['html'] += html.escape(data)


def main():
    directory = Path(sys.argv[1])
    if len(sys.argv) != 3:
        raise SystemExit('Supply the downloaded chapter directory and its source commit SHA')
    revision = sys.argv[2]
    if not re.fullmatch(r'[0-9a-f]{40}', revision):
        raise SystemExit('Source revision must be a full commit SHA')
    chapters = []
    numbers = sorted(int(p.stem.split("-")[1]) for p in directory.glob("chapter-[0-9]*.html") if re.fullmatch(r"chapter-[0-9]+", p.stem))
    if not numbers or numbers != list(range(1, max(numbers) + 1)):
        raise SystemExit("Chapter files must form an uninterrupted sequence starting at 1")
    import hashlib
    for n in numbers:
        source_path = directory / f'chapter-{n}.html'
        source_bytes = source_path.read_bytes()
        source = source_bytes.decode('utf8')
        parser = ProseParser()
        parser.feed(source)
        expected = len(re.findall(r'<p\b[^>]*\bid="p', source))
        if not parser.title or len(parser.rows) != expected:
            raise SystemExit(f'chapter {n}: found {len(parser.rows)} paragraphs, expected {expected}')
        # GitHub's contents API reports a Git blob SHA. Record it alongside the
        # repository revision so a future source comparison can verify exactly
        # which published HTML was imported.
        blob = hashlib.sha1(b'blob ' + str(len(source_bytes)).encode('ascii') + b'\0' + source_bytes).hexdigest()
        chapters.append({'number': n, 'title': parser.title.strip(), 'sourceRevision': revision,
                         'sourceBlob': blob, 'paragraphs': parser.rows})
        print(f'chapter {n}: {len(parser.rows)} paragraphs, source blob {blob}')
    payload = {'source': 'TheOmniarch-god/ri-public-site', 'revision': revision, 'chapters': chapters}
    (ROOT / 'reader/chapters.js').write_text('window.READER_DATA = ' + json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')

if __name__ == '__main__':
    main()
