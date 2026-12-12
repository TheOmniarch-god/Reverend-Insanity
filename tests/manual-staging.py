"""Safety checks for the manual Pages staging fallback (no network or Git writes)."""
import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory

path = Path(__file__).resolve().parents[1] / 'scripts' / 'stage-pages-manually.py'
spec = importlib.util.spec_from_file_location('manual_pages', path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

with TemporaryDirectory() as tmp:
    root = Path(tmp)
    export = root / 'export'
    target = root / 'public'
    (export / 'js').mkdir(parents=True)
    (target / 'previews').mkdir(parents=True)
    (target / '.git').mkdir()
    (export / 'js' / 'app.js').write_text('new')
    (export / 'CNAME').write_text('reverendinsanity.com.ng\n')
    (target / 'previews' / 'keep').write_text('keep')
    (target / '.git' / 'keep').write_text('keep')
    (target / 'other').write_text('retained')
    module.copy_export(export, target)
    assert (target / 'js' / 'app.js').read_text() == 'new'
    assert (target / 'previews' / 'keep').read_text() == 'keep'
    assert (target / '.git' / 'keep').read_text() == 'keep'
    assert (target / 'other').read_text() == 'retained'
    (export / 'previews').mkdir()
    try:
        module.copy_export(export, target)
        raise AssertionError('protected export path accepted')
    except ValueError:
        pass
    (export / 'previews').rmdir()
    (export / '.github').mkdir()
    try:
        module.copy_export(export, target)
        raise AssertionError('workflow directory accepted in export')
    except ValueError:
        pass
    (export / '.github').rmdir()
    (export / 'js' / 'bad').symlink_to('/etc/passwd')
    try:
        module.copy_export(export, target)
        raise AssertionError('symlink accepted')
    except ValueError:
        pass
print('PASS: staging retains existing paths and refuses protected paths and symlinks')
