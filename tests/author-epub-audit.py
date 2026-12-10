import importlib.util
import tempfile
import unittest
import zipfile
from pathlib import Path

spec = importlib.util.spec_from_file_location('audit', 'scripts/audit-author-epub.py')
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


def html(body):
    return f'<html xmlns="http://www.w3.org/1999/xhtml"><body>{body}</body></html>'


class AuditTests(unittest.TestCase):
    def test_consistency_duplicate_and_unindexed_marker(self):
        with tempfile.TemporaryDirectory() as tmp:
            book = Path(tmp) / 'sample.epub'
            with zipfile.ZipFile(book, 'w') as z:
                z.writestr('OEBPS/Text/author_notes.xhtml', html('<h3><a href="ch_0001.xhtml">#1 Title</a></h3><p>PS: note</p><h3><a href="ch_0001.xhtml">#1 Title</a></h3><p>PS: missing</p>'))
                z.writestr('OEBPS/Text/ch_0001.xhtml', html('<h1>Title</h1><p>PS: note</p>'))
                z.writestr('OEBPS/Text/ch_0002.xhtml', html('<h1>Other</h1><p>PS: promotional text</p>'))
            result = audit.audit(book)
            self.assertEqual(result['indexed_entries'], 2)
            self.assertEqual(result['duplicate_index_links'], ['ch_0001.xhtml'])
            self.assertEqual(result['unindexed_files_with_ps_marker'], ['ch_0002.xhtml'])
            self.assertEqual(result['index_consistency_failures'], [{'file': 'ch_0001.xhtml', 'issue': 'missing indexed paragraph'}])


if __name__ == '__main__':
    unittest.main()
