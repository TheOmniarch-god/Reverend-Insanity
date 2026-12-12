#!/usr/bin/env python3
"""Build a checked Pages export and copy it into a clean public-site checkout.

Does not commit, push, delete files, change branches, or modify Pages/DNS settings.
Run from a trusted local clone; the destination must be the public site's clean
main checkout. See DEPLOY.md. Requires Python 3, Pillow, Node.js and Git.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_REPOSITORY = 'TheOmniarch-god/TheOmniarch-god.github.io'


def run(*args: str, cwd: Path = ROOT, capture: bool = False) -> str:
    result = subprocess.run(args, cwd=cwd, check=True, text=True,
                            stdout=subprocess.PIPE if capture else None)
    return result.stdout.strip() if capture else ''


def check_destination(destination: Path) -> None:
    if destination == ROOT or ROOT in destination.parents or destination in ROOT.parents:
        raise ValueError('The public checkout must be outside the source repository.')
    if not destination.is_dir():
        raise ValueError('The public checkout directory does not exist.')
    top = Path(run('git', 'rev-parse', '--show-toplevel', cwd=destination, capture=True)).resolve()
    if top != destination:
        raise ValueError('Provide the root of the public repository checkout.')
    remote = run('git', 'remote', 'get-url', 'origin', cwd=destination, capture=True)
    allowed = {
        'https://github.com/' + PUBLIC_REPOSITORY,
        'https://github.com/' + PUBLIC_REPOSITORY + '.git',
        'git@github.com:' + PUBLIC_REPOSITORY,
        'git@github.com:' + PUBLIC_REPOSITORY + '.git',
        'ssh://git@github.com/' + PUBLIC_REPOSITORY + '.git',
    }
    if remote not in allowed:
        raise ValueError('Destination origin is not the expected public Pages repository.')
    if run('git', 'branch', '--show-current', cwd=destination, capture=True) != 'main':
        raise ValueError('The public checkout must already be on main; this tool never switches branches.')
    if run('git', 'status', '--porcelain', '--untracked-files=all', cwd=destination, capture=True):
        raise ValueError('The public checkout has changes; preserve or commit them before staging.')


def copy_export(export: Path, destination: Path) -> None:
    """Copy approved output only. Refuse symlinks; retain destination-only files."""
    files = list(export.rglob('*'))
    for source in files:
        rel = source.relative_to(export)
        if rel.parts[0] in ('.git', '.github', 'previews'):
            raise ValueError(f'Unexpected protected export path: {rel}')
        target = destination / rel
        if source.is_symlink() or any(p.is_symlink() for p in (target, *target.parents) if p != destination.parent):
            raise ValueError(f'Symlink encountered; refusing to copy {rel}')
    for source in files:
        target = destination / source.relative_to(export)
        if source.is_dir():
            target.mkdir(parents=True, exist_ok=True)
        elif source.is_file():
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
        else:
            raise ValueError(f'Unexpected non-file in export: {source}')


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('public_checkout', type=Path, help='Path to a clean local checkout of the public Pages repository')
    args = parser.parse_args()
    destination = args.public_checkout.expanduser().resolve()
    try:
        check_destination(destination)
        run('python3', '-c', 'import PIL')
        run('node', 'scripts/generate-community-article-pages.cjs', '--check')
        run('node', 'scripts/check-community-bundle.cjs')
        run('node', 'scripts/export-pages.cjs', '--custom-domain')
        run('python3', 'scripts/check-pages.py')
        run('python3', 'tests/share-cards.py')
        run('node', 'tests/catalogue.cjs')
        export = ROOT / 'dist'
        if (export / 'CNAME').read_text(encoding='utf-8').strip() != 'reverendinsanity.com.ng':
            raise ValueError('Export CNAME is incorrect; nothing was copied.')
        # Check again after the lengthy build, before touching the checkout.
        check_destination(destination)
        copy_export(export, destination)
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        print(f'Manual staging stopped: {exc}', file=sys.stderr)
        return 1
    print('\nExport copied into the public checkout. No commit or push was made.')
    print('Review its git diff and status, then publish using your normal authorised process.')
    print('Destination-only files (including previews) were retained; removals need separate review.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
