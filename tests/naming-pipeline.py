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

some_record = next(f for f in CATALOGUE['files'] if f.get('subjects'))
another = next(f for f in CATALOGUE['files'] if not f.get('subjects'))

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

print(f'PASS: empty subject lists no longer count as decisions; '
      f'{len(covered)} Red Lotus frames carry their subject')
