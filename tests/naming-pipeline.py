#!/usr/bin/env python3
"""Pin the rule that decides when a naming decision may override an earlier one.

A review manifest writes `subjects` on every row it touches. An empty list means
"the filename and a thumbnail did not settle who is in the frame" — the absence
of a finding. A populated list is a finding, and a later pass must not overwrite
it.

Those two were previously treated the same, and the effect was invisible: every
decision whose records had been through a classification review resolved to the
right ids and was then quietly discarded. 303 records were in that state, and
the 32-frame Red Lotus sequence among them had its decision written, reviewed and
never applied. This test fails if the two states are conflated again.

Run: python3 tests/naming-pipeline.py
"""
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location('name_from_sight', ROOT / 'scripts/name-from-sight.py')
naming = importlib.util.module_from_spec(spec)
spec.loader.exec_module(naming)

CATALOGUE = json.loads((ROOT / 'research/art/catalogue.json').read_text())
by_id = {f['id']: f for f in CATALOGUE['files']}

# The catalogue no longer holds a blank record -- the last thirty-two were named
# on 2026-11-17 -- so the empty case is built rather than found. What this file
# guards is the reading of an empty list, not the existence of one.
some_record = next(f for f in CATALOGUE['files'] if f.get('subjects'))
another = dict(some_record, subjects=[])

# A review that found subjects is a decision: it wins.
naming.DECIDED = {some_record['id']: some_record['subjects']}
assert naming.decided_by_review(some_record), 'a recorded subject must count as a decision'

# A review that left the list empty made no finding, and must not block a later
# decision that did.
naming.DECIDED = {another['id']: []}
assert not naming.decided_by_review(another), (
    'an empty subjects list is the absence of a finding, not a decision that nobody is there')

# An untouched record is obviously not decided.
naming.DECIDED = {}
assert not naming.decided_by_review(some_record)

# The queue really did shrink: the decisions were applied, not just written.
decisions = [json.loads(line) for line in
             (ROOT / 'research/art/manifest/visual-naming.jsonl').read_text().splitlines() if line.strip()]
assert decisions, 'no naming decisions exist'
red_lotus = [d for d in decisions if d['title'].startswith('Red Lotus past')]
assert red_lotus, 'the Red Lotus past decision is gone'
covered = [r for r in red_lotus[0]['ids'] if r in by_id]
assert covered, 'the Red Lotus decision names records that are not in the catalogue'
unnamed = [r for r in covered if not by_id[r]['subjects']]
assert not unnamed, (
    f'{len(unnamed)} record(s) covered by the Red Lotus decision still have no subject -- '
    f'the decision is being discarded again')

# Every decision a run resolves must actually change something. A folder-scoped
# decision that was already applied used to be re-reported as a change, because
# describe() compared against the catalogue on disk rather than against what the
# run had already decided -- so the second run would quietly rewrite the record
# it had just named, and a stale decision could undo a fresh one.
import importlib.machinery
import io
import contextlib

naming = importlib.util.module_from_spec(spec)
spec.loader.exec_module(naming)
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    naming.main(apply=False)
out = buf.getvalue()
assert 'no records matched' in out, (
    'the Red Lotus decision is already applied, so it must resolve to nothing now')
# describe() must report a change only when something actually changes. A record
# that already carries the decision's title and subjects is a no-op, whether it
# got them from this run or from an earlier one.
record = dict(by_id[covered[0]])
already = dict(record, title='Red Lotus past 1', subjects=['Red Lotus'], categories=['scenes'])
decision = {'artist': 'artist-101', 'title': 'Red Lotus past {n}', 'subjects': ['Red Lotus']}
assert naming.describe(decision, [already]) == [], (
    'a decision that matches the record exactly is not a change')
half = dict(already, subjects=[])
assert naming.describe(decision, [half]), (
    'a decision that adds the missing subject is still a change')
# And decisions applied earlier in the same run must not be undone by a later
# one: describe() compares against the run's own plan, not the catalogue on disk.
planned = {record['id']: ('Red Lotus past 1', ['Red Lotus'], ['scenes'])}
stale = {'artist': 'artist-101', 'title': 'Red Lotus past {n}',
         'subjects': ['Red Lotus'], 'categories': ['scenes']}
assert naming.describe(stale, [record], planned) == [], (
    'a later decision re-applied the earlier one instead of leaving it alone')
# A decision that only settles a subject must still land when the title already
# matches. `title_only` means "leave the title and category alone", not "nothing
# here counts": a folder whose titles were already right used to resolve to a
# no-op and the reviewed subject was silently dropped.
paged = dict(record, title='Spectral Soul Past Manhua — part 5', subjects=[], categories=['scenes'])
only = {'artist': 'artist-101', 'title': paged['title'], 'subjects': ['Spectral Soul'],
        'title_only': True, 'ids': [paged['id']]}
made = naming.describe(only, [paged])
assert made and made[0][2] == paged['title'], 'a title_only decision must not rewrite the title'
assert made[0][4] == ['Spectral Soul'], 'a title_only decision must still write the subject'
assert made[0][6] == ['scenes'], 'a title_only decision must not touch the category'

print(f'PASS: empty subject lists no longer count as decisions; '
      f'{len(covered)} Red Lotus frames carry their subject; '
      f're-running the pipeline reports no phantom changes')
