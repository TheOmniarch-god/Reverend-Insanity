#!/usr/bin/env python3
"""Replace Reader chapter and synopsis text with the published source HTML.

Usage: python3 scripts/import-reader-chapters.py /path/to/source-site-html SOURCE_REVISION
The directory must contain index.html and the complete chapter-N.html sequence
from TheOmniarch-god/ri-public-site at the same commit. Source text is copied
wholesale; the importer does not patch selected sentences. Interactive art
controls remain on the original reader, which stays linked from each page.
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


class SynopsisParser(HTMLParser):
    """Capture every paragraph and the poem inside the source site's synopsis plate."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.active = False
        self.depth = 0
        self.current = None
        self.paragraphs = []
        self.poem = None
        self.in_poem = False

    def handle_starttag(self, tag, attrs):
        classes = dict(attrs).get('class', '').split()
        if not self.active:
            if tag == 'div' and 'synopsis-plate' in classes:
                self.active = True
                self.depth = 1
            return
        if tag == 'div':
            self.depth += 1
        elif tag == 'p' and 'plate-label' not in classes:
            self.current = ''
        elif tag == 'blockquote':
            self.poem = ''
            self.in_poem = True
        elif tag == 'br' and self.in_poem:
            self.poem += '<br>'

    def handle_endtag(self, tag):
        if not self.active:
            return
        if tag == 'p' and self.current is not None:
            self.paragraphs.append(self.current.strip())
            self.current = None
        elif tag == 'blockquote' and self.in_poem:
            self.poem = '<br>'.join(line.strip() for line in self.poem.split('<br>'))
            self.in_poem = False
        elif tag == 'div':
            self.depth -= 1
            if self.depth == 0:
                self.active = False

    def handle_data(self, data):
        if self.current is not None:
            self.current += html.escape(data)
        elif self.in_poem:
            self.poem += html.escape(data)


def sync_synopsis(source_index, revision):
    parser = SynopsisParser()
    parser.feed(source_index)
    if len(parser.paragraphs) != 7 or not parser.poem:
        raise SystemExit(f'Could not capture complete source synopsis: {len(parser.paragraphs)} paragraphs')
    progress_match = re.search(r'<!-- BUILD:status -->(.*?)<!-- /BUILD:status -->', source_index, re.S)
    original_match = re.search(r'<span class="status"><span class="dot dot-gray"></span>(.*?)</span>', source_index, re.S)
    if not progress_match or not original_match:
        raise SystemExit('Could not capture the source translation-status lines')
    progress = html.unescape(re.sub(r'<[^>]*>', '', progress_match.group(1))).strip()
    original = html.unescape(re.sub(r'<[^>]*>', '', original_match.group(1))).strip()
    body = '<div class="book-synopsis">' + ''.join('<p>' + item + '</p>' for item in parser.paragraphs) + '<blockquote><p>' + parser.poem + '</p></blockquote></div>'
    body += '<p class="book-source-status">' + html.escape(progress) + '<br>' + html.escape(original) + '</p>'
    reader_path = ROOT / 'reader/index.html'
    reader_html = reader_path.read_text(encoding='utf-8')
    opening = re.search(r'<div class="synopsis-section"[^>]*>', reader_html)
    if not opening:
        raise SystemExit('Reader synopsis section not found')
    opening_html = opening.group(0)
    opening_html = re.sub(r'\sdata-source-revision="[^"]*"', '', opening_html)
    opening_html = opening_html[:-1] + ' data-source-revision="' + revision + '">'
    reader_html = reader_html[:opening.start()] + opening_html + reader_html[opening.end():]
    pattern = re.compile(r'(<div class="book-synopsis">).*?</div>(<dl class="book-facts">)', re.S)
    reader_html, count = pattern.subn(lambda match: body + match.group(2), reader_html, count=1)
    if count != 1:
        raise SystemExit('Could not replace the full Reader synopsis block')
    reader_path.write_text(reader_html, encoding='utf-8')
    print(f'synopsis: replaced full source block at revision {revision}; {len(parser.paragraphs)} paragraphs plus poem')

def main():
    directory = Path(sys.argv[1])
    if len(sys.argv) != 3:
        raise SystemExit('Supply the downloaded chapter directory and its source commit SHA')
    revision = sys.argv[2]
    if not re.fullmatch(r'[0-9a-f]{40}', revision):
        raise SystemExit('Source revision must be a full commit SHA')
    source_index_path = directory / 'index.html'
    if not source_index_path.is_file():
        raise SystemExit('Source-site index.html is required so the full synopsis is synced too')
    source_index = source_index_path.read_text(encoding='utf8')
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
    sync_synopsis(source_index, revision)

if __name__ == '__main__':
    main()
