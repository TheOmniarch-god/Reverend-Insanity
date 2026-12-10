#!/usr/bin/env python3
"""Audit a supplied Golden House EPUB's compiled notes against its own chapters.

This checks internal consistency, not authenticity, provenance, dates or completeness.
No chapter text is emitted or copied. Pass the EPUB path as the only argument.
"""
import argparse
import collections
import json
import re
import zipfile
from xml.etree import ElementTree as ET

NS = {'x': 'http://www.w3.org/1999/xhtml'}
ROOT = 'OEBPS/Text/'
CHAPTER = re.compile(r'^OEBPS/Text/(ch_\d+\.xhtml)$')
PS = re.compile(r'(?i)(?:^|[（(])\s*ps\s*[：:]')


def text(element):
    return ''.join(element.itertext())


def compact(value):
    return re.sub(r'\s+', '', value)


def audit(path):
    with zipfile.ZipFile(path) as book:
        index = ET.fromstring(book.read(ROOT + 'author_notes.xhtml')).find('x:body', NS)
        if index is None:
            raise ValueError('Missing index body')
        groups = []
        for item in index:
            tag = item.tag.rsplit('}', 1)[-1]
            if tag == 'h3':
                link = item.find('x:a', NS)
                if link is None or not re.fullmatch(r'ch_\d+\.xhtml', link.get('href', '')):
                    raise ValueError('Invalid index heading or chapter link')
                groups.append({'file': link.get('href'), 'heading': text(link), 'paragraphs': []})
            elif tag == 'p' and groups:
                groups[-1]['paragraphs'].append(text(item))
        failures = []
        for group in groups:
            body = ET.fromstring(book.read(ROOT + group['file'])).find('x:body', NS)
            heading = body.find('x:h1', NS)
            title = re.sub(r'^#\d+\s+(?:\[第\d+卷\]\s*)?', '', group['heading'])
            chapter_text = compact(''.join(text(p) for p in body.findall('x:p', NS)))
            if heading is None or compact(text(heading)) != compact(title):
                failures.append({'file': group['file'], 'issue': 'title mismatch'})
            if not any(compact(p) for p in group['paragraphs']) or any(compact(p) not in chapter_text for p in group['paragraphs'] if compact(p)):
                failures.append({'file': group['file'], 'issue': 'missing indexed paragraph'})
        linked = {g['file'] for g in groups}
        duplicates = sorted(name for name, count in collections.Counter(g['file'] for g in groups).items() if count > 1)
        unindexed = []
        chapters = [n for n in book.namelist() if CHAPTER.fullmatch(n)]
        for name in chapters:
            body = ET.fromstring(book.read(name)).find('x:body', NS)
            if CHAPTER.fullmatch(name).group(1) not in linked and any(PS.search(text(p)) for p in body.findall('x:p', NS)):
                unindexed.append(CHAPTER.fullmatch(name).group(1))
        return {'chapter_files_scanned': len(chapters), 'indexed_entries': len(groups),
                'index_consistency_failures': failures, 'duplicate_index_links': duplicates,
                'unindexed_files_with_ps_marker': unindexed,
                'caution': 'Same-witness match only; PS hits may be publisher advertisements, story text or other non-author material.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('epub')
    print(json.dumps(audit(parser.parse_args().epub), ensure_ascii=False, indent=2))
