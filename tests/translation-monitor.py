import importlib.util
import json
import tempfile
from pathlib import Path

spec = importlib.util.spec_from_file_location('monitor', 'scripts/check-translation-updates.py')
monitor = importlib.util.module_from_spec(spec)
spec.loader.exec_module(monitor)
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    monitor.ROOT = root
    (root / 'reader').mkdir()
    source = root / 'source'
    source.mkdir()
    chapter = source / 'chapter-1.html'
    chapter.write_text('<p class="ch-title">Title</p><div class="prose"><p id="p1">stone<a class="note-ref" href="/notes">2</a>s</p></div>')
    (root / 'reader/chapters.js').write_text('window.READER_DATA = ' + json.dumps({'chapters': [{'number': 1, 'title': 'Title', 'paragraphs': [{'html':'stones', 'scene':False, 'poem':False}]}]}) + ';\n')
    assert monitor.compare(source) == [], 'note references must not become prose'
    chapter.write_text(chapter.read_text().replace('stone<a','gem<a'))
    assert any('replace' in c for c in monitor.compare(source)), 'corrected prose is detected'
    chapter.write_text(chapter.read_text().replace('Title','New title'))
    assert any('title changed' in c for c in monitor.compare(source)), 'title changes are detected'
    (source / 'chapter-2.html').write_text('<p class="ch-title">Two</p><div class="prose"><p id="p1">Next.</p></div>')
    assert any('new chapter' in c for c in monitor.compare(source)), 'new chapter is detected'
    chapter.write_text('<p class="ch-title">Title</p><div class="prose"><p>No paragraph id.</p></div>')
    try:
        monitor.compare(source)
        raise AssertionError('malformed source must not be accepted')
    except ValueError:
        pass
print('PASS: translation monitoring detects new chapters and corrections without importing note markers')
