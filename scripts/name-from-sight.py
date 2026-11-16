#!/usr/bin/env python3
"""Name artworks from what is actually in the picture.

The filename pass (identify-artworks.py) can only repeat what a filename says.
When a collection uploads files called `file-12.webp` or numbers them
"Artwork by pakawad — 92", that pass has to leave them unnamed, and the gallery
falls back to the import's numbering. This script closes that gap: the decisions
live in `research/art/manifest/visual-naming.jsonl`, each one a scope plus the
name, subjects and evidence, and this script applies them.

Every decision must say what was looked at and why. The evidence string it
writes is `visual review of the individual image` plus the reviewer's note, so
nothing in the catalogue pretends a filename proved something a person did not
see.

Dry run by default; `--apply` writes the catalogue.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
DECISIONS = ROOT / 'research/art/manifest/visual-naming.jsonl'
LOG = ROOT / 'research/art/manifest/visual-naming-applied.jsonl'

EVIDENCE = 'visual review of the individual image'


def page_number(record):
    """The number the source put in the filename, or 0.

    Collections number their files three ways: "(p12)", "(12)", and a bare
    trailing " Red Lotus past 12". Whichever it is, that number is the sequence
    the artist published, so it is kept rather than re-assigned.
    """
    name = record['originalFilename']
    for pattern in (r'\(p(\d+)\)', r'\((\d+)\)', r'[ _-](\d+)\.[a-z]+$'):
        match = re.search(pattern, name, re.I)
        if match:
            return int(match.group(1))
    return 0


def natural_key(record):
    """Sort "past 2" before "past 10", and unnumbered files last."""
    name = record['originalFilename']
    return ([int(t) if t.isdigit() else t.lower()
             for t in re.split(r'(\d+)', name)],)


def resolve(decision, files, folder_of):
    """Every record a decision covers, in the order the source numbered them."""
    artist = decision['artist']
    pool = [f for f in files if f['artist'] == artist]

    if 'ids' in decision:
        wanted = set(decision['ids'])
        return [f for f in pool if f['id'] in wanted]
    if 'folder' in decision:
        want = decision['folder']
        pool = [f for f in pool if folder_of(f) == want]
    if 'title_is' in decision:
        want = decision['title_is']
        pool = [f for f in pool if f['title'] == want]
    if 'title_starts' in decision:
        want = decision['title_starts']
        pool = [f for f in pool if f['title'].startswith(want)]
    if 'filename_is' in decision:
        want = decision['filename_is']
        pool = [f for f in pool if f['originalFilename'] == want]
    # Only unnamed records are ever renamed. A record that already carries a
    # creator's project title, a matched creator post, or a reviewed subject was
    # named by someone who had a reason; a folder-wide decision must not
    # overwrite it. `redescribe` is the explicit opt-in for the rare case where
    # the new evidence really does supersede the old.
    if not decision.get('redescribe'):
        pool = [f for f in pool
                if not f.get('creatorTitle') and not f.get('creatorSource')
                and not f['subjects']]
    return sorted(pool, key=natural_key)


def decided_by_review(record):
    """True when a review manifest already recorded a subject for this record.

    Background and no subject both count: a reviewer who wrote "Fang Yuan
    backstory, frame 12, nobody named" made a call. A title can still be
    improved, but the subject and category are theirs to change, not this
    pass's.
    """
    return record['id'] in DECIDED


DECIDED = set()


def describe(decision, records):
    """Apply a decision to its records and return the changes."""
    changes = []
    start = decision.get('number_from', 1)
    for offset, record in enumerate(records):
        number = start + offset
        # The source's own number wins; a record that carries none is numbered
        # by its position so the sequence still reads in order.
        n = page_number(record) or number
        title = decision['title'].format(n=n, page=n)
        subjects = decision.get('subjects') or []
        categories = decision.get('categories') or record['categories']
        title = title.strip()
        # A review's subject and category are kept even when this pass has a
        # better name for the picture. Titles describe; subjects assert who is
        # in the frame, and only the reviewer saw it.
        if decided_by_review(record) or decision.get('title_only'):
            subjects = record['subjects']
            categories = record['categories']
        if (record['title'] == title and record['subjects'] == subjects
                and record['categories'] == categories):
            continue
        changes.append((record['id'], record['title'], title,
                        record['subjects'], subjects,
                        record['categories'], categories,
                        decision))
    return changes


def main(apply=False):
    catalogue = json.loads(CATALOGUE.read_text())
    files = catalogue['files']
    by_id = {f['id']: f for f in files}

    # Reuse the folder resolution from the naming pass so a decision can name a
    # Drive folder rather than listing fifteen ids.
    sys.path.insert(0, str(ROOT / 'scripts'))
    from importlib.machinery import SourceFileLoader
    naming = SourceFileLoader('identify_artworks',
                              str(ROOT / 'scripts/identify-artworks.py')).load_module()
    folders = naming.folder_names()
    parents = naming.file_folders()

    def folder_of(record):
        return folders.get(parents.get(record['sourceId']), '')

    decisions = [json.loads(line) for line in DECISIONS.read_text().splitlines() if line.strip()]

    for path in sorted(ROOT.glob('research/art/manifest/*.jsonl')):
        if path.name.startswith(('identification-', 'visual-naming')):
            continue
        for line in path.read_text().splitlines():
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                continue
            if isinstance(row, dict) and isinstance(row.get('subjects'), list):
                ident = row.get('artworkId') or row.get('id')
                if ident:
                    DECIDED.add(ident)

    changes, claimed = [], set()
    for decision in decisions:
        records = resolve(decision, files, folder_of)
        if not records:
            print(f'!! no records matched: {decision.get("note", "?")[:70]}')
            continue
        overlap = claimed & {r['id'] for r in records}
        if overlap:
            print(f'!! {len(overlap)} records already claimed by an earlier decision')
        claimed |= {r['id'] for r in records}
        changes.extend(describe(decision, records))
        print(f'{len(records):4}  {decision["title"][:52]:52}  <- {decision.get("note", "")[:56]}')

    print(f'\n{len(claimed)} records covered, {len(changes)} to change')
    for cid, old, new, _, _, _, _, _ in changes[:12]:
        print(f'  {cid}: {old!r} -> {new!r}')

    if '--freeze' in sys.argv[1:] and apply:
        # Pin what each decision resolved to. A folder-scoped decision is meant
        # to be read, but the catalogue it matched changes as decisions land, so
        # the resolved ids are written back and every later run uses those. The
        # note stays, so the file still says what was looked at.
        frozen = {d.get('note'): d for d in decisions}
        resolved = {}
        for decision in decisions:
            ids = [r['id'] for r in resolve(decision, files, folder_of)]
            resolved.setdefault(decision.get('note'), ids)
        out = []
        for decision in decisions:
            row = dict(decision)
            row['ids'] = resolved.get(row.get('note'), [])
            for key in ('folder', 'title_is', 'title_starts', 'filename_is'):
                row.pop(key, None)
            out.append(row)
        DECISIONS.write_text(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in out))
        print(f'froze {len(out)} decisions to explicit record ids')

    if not apply:
        print('\ndry run: re-run with --apply to write the catalogue')
        return 0

    for cid, _, title, _, subjects, _, categories, decision in changes:
        record = by_id[cid]
        record['title'] = title
        if subjects or decision.get('subjects'):
            record['subjects'] = subjects
        record['categories'] = categories
        record['classificationEvidence'] = (EVIDENCE + '; '
                                            + decision.get('note', '')).strip('; ')

    LOG.write_text(''.join(json.dumps({
        'id': cid, 'before': {'title': old, 'subjects': olds, 'categories': oldc},
        'after': {'title': new, 'subjects': news, 'categories': newc},
        'evidence': decision.get('note'),
    }, ensure_ascii=False) + '\n'
        for cid, old, new, olds, news, oldc, newc, decision in changes))
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    print(f'\ncatalogue written; {len(changes)} records logged to {LOG.name}')
    return 0


if __name__ == '__main__':
    sys.exit(main(apply='--apply' in sys.argv[1:]))
