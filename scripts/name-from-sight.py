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
MANIFEST_DIR = ROOT / 'research/art/manifest'
DECISIONS = MANIFEST_DIR / 'visual-naming.jsonl'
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
        pool = [f for f in pool if f['id'] in wanted]
        # An id-scoped decision says what it names. What it must not do is reach
        # back over a record a later decision already settled: a folder-wide
        # contact-sheet row lists 19 ids and was written before the per-frame
        # review of the same sequence, and without this the older row rewrote the
        # newer one's numbers and titles. `redescribe` remains the opt-in for a
        # decision that really does supersede what a record already carries.
        if not decision.get('redescribe'):
            pool = [f for f in pool
                    if not f.get('creatorTitle') and not f.get('creatorSource')
                    and not f['subjects']]
        return sorted(pool, key=natural_key)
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
    """True when a review manifest already recorded a *subject* for this record.

    A recorded subject is a decision and this pass must not overwrite it. A blank
    entry is not: the classification manifests write `subjects: []` to mean "the
    filename and a thumbnail did not settle who is in the frame", which is the
    absence of a decision, not a decision that nobody is there. Treating the two
    the same silently voided every later decision for 303 records -- including
    the 32-frame Red Lotus sequence, whose decision was written, resolved to the
    right ids, and then discarded because an earlier pass had left the list
    empty.
    """
    state = DECIDED.get(record['id'])
    return bool(state)


# id -> the subjects a review recorded. Only a non-empty list is a decision.
DECIDED = {}


def describe(decision, records, planned=None):
    """Apply a decision to its records and return the changes.

    `planned` is the state this run has already decided on, so a decision that
    was applied by an earlier run is not re-reported as a change on every run.
    It is also what stops a later decision from undoing an earlier one in the
    same run: without it the catalogue each decision compares against is the
    one on disk, and the last decision to touch a record wins by accident.
    """
    changes = []
    start = decision.get('number_from', 1)
    for offset, record in enumerate(records):
        number = start + offset
        # The source's own number wins; a record that carries none is numbered
        # by its position so the sequence still reads in order.
        n = page_number(record) or number
        title = (decision.get('title') or '#{n}').format(n=n, page=n)
        # A per-record map fixes the numbers a retitle cannot read back from the
        # old title (the import's own count is not a part number).
        if decision.get('numbers') and record['id'] in decision['numbers']:
            n = decision['numbers'][record['id']]
            title = (decision.get('title') or '#{n}').format(n=n, page=n)
        # A decision that corrects what a record is called needs to say the whole
        # title per record: the import's own count ("frame 12") is not a part
        # number, and the two folders it drew from number their files separately.
        if decision.get('titles') and record['id'] in decision['titles']:
            title = decision['titles'][record['id']]
        subjects = decision.get('subjects') or []
        categories = decision.get('categories') or record['categories']
        title = title.strip()
        before = (planned or {}).get(record['id'])
        if before:
            old_title, old_subjects, old_categories = before
        else:
            old_title, old_subjects, old_categories = (
                record['title'], record['subjects'], record['categories'])
        # A review's subject is kept even when this pass has a better name for
        # the picture: titles describe, subjects assert who is in the frame, and
        # only the reviewer saw it.
        #
        # `title_only` says the title and category are already right and this
        # decision is only about who is in the picture. It must not be read as
        # "nothing here counts" -- a folder whose titles the import had already
        # numbered correctly resolved to a no-op that way, and the reviewed
        # subject was quietly dropped.
        if decided_by_review(record):
            subjects = old_subjects
            categories = old_categories
        if decision.get('title_only'):
            title = old_title
            categories = old_categories
        # A decision whose finding is that nobody is in the plate still has to
        # leave its evidence on the record, even when the title and category it
        # wants are already there. Without that the plate goes on looking
        # unreviewed to the identification pass, which then renames it.
        needs_evidence = (decision.get('subjects_reviewed') and not subjects
                          and EVIDENCE not in (record.get('classificationEvidence') or ''))
        if (old_title == title and old_subjects == subjects
                and old_categories == categories and not needs_evidence):
            continue
        changes.append((record['id'], old_title, title,
                        old_subjects, subjects,
                        old_categories, categories,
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

    # Decisions may be filed as their own reviewed manifest, which is how a
    # review of one collection is kept separate from the file this pass freezes.
    decisions = [json.loads(line) for line in DECISIONS.read_text().splitlines() if line.strip()]
    for extra in sorted(MANIFEST_DIR.glob('visual-naming-*.jsonl')):
        if extra.name == 'visual-naming-applied.jsonl':
            continue
        decisions.extend(json.loads(line) for line in extra.read_text().splitlines() if line.strip())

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
                if ident and row['subjects']:
                    DECIDED[ident] = row['subjects']

    changes, claimed, planned = [], set(), {}
    for decision in decisions:
        records = resolve(decision, files, folder_of)
        if not records:
            print(f'!! no records matched: {decision.get("note", "?")[:70]}')
            continue
        overlap = claimed & {r['id'] for r in records}
        if overlap:
            print(f'!! {len(overlap)} records already claimed by an earlier decision')
        claimed |= {r['id'] for r in records}
        made = describe(decision, records, planned)
        for cid, _, title, _, subjects, _, categories, _ in made:
            planned[cid] = (title, subjects, categories)
        changes.extend(made)
        label = decision.get('title') or '; '.join(sorted(decision.get('titles', {}).values()))
        print(f'{len(records):4}  {label[:52]:52}  <- {decision.get("note", "")[:56]}')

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
        if decision.get('subjects_reviewed') and not subjects:
            # An empty cast can be the finding. `subjects: []` alone cannot say
            # that -- it is also what an unsettled import leaves behind -- so a
            # decision that looked and found nobody says so, and this is the one
            # place that records it. The evidence string is what keeps the
            # identification pass from treating the plate as still unnamed and
            # rebuilding its title from the filename.
            record['classificationEvidence'] = (EVIDENCE + '; '
                                                + decision.get('note', '')).strip('; ')
            record['categories'] = categories
        elif subjects or decision.get('subjects'):
            record['subjects'] = subjects
            # A decision that finds nobody in the picture (an epigraph, a
            # calligraphy plate) keeps the categories a review gave it; the
            # decision's own categories are a default for records that had none.
            record['categories'] = categories
            # Only an assertion about who is in the picture is a visual review.
            # Retitling to the source's own name does not re-decide that, and
            # overwriting the classification evidence would claim it did.
            record['classificationEvidence'] = (EVIDENCE + '; '
                                                + decision.get('note', '')).strip('; ')

    LOG.write_text(''.join(json.dumps({
        'id': cid, 'before': {'title': old, 'subjects': olds, 'categories': oldc},
        'after': {'title': new, 'subjects': news, 'categories': newc},
        'evidence': decision.get('note'),
    }, ensure_ascii=False) + '\n'
        for cid, old, new, olds, news, oldc, newc, decision in changes))
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=1) + '\n')
    print(f'\ncatalogue written; {len(changes)} records logged to {LOG.name}')
    return 0


if __name__ == '__main__':
    sys.exit(main(apply='--apply' in sys.argv[1:]))
