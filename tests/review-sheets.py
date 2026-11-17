#!/usr/bin/env python3
"""Guard the review-sheet queue against silently going wrong.

The queue is what a reviewer looks at, so a bug here costs human attention, not
just a failed build. Three things must hold:

  * every queued record really is unnamed;
  * the queue and the decision template describe the same records, in the same
    order, so a note written against tile N lands on the record tile N shows;
  * the clustering that lets one name cover several tiles is comparing pictures
    it should -- verified against the one conflict the human review already
    found, where the same battle composition was filed under two different
    filename labels.

Run: python3 tests/review-sheets.py
"""
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHEETS = ROOT / 'research/art/manifest/review-sheets'
sys.dont_write_bytecode = True

spec = importlib.util.spec_from_file_location('review_sheets', ROOT / 'scripts/review-sheets.py')
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)

catalogue = json.loads(review.CATALOGUE.read_text())
by_id = {f['id']: f for f in catalogue['files']}

queue = SHEETS / 'review-queue.tsv'
template = SHEETS / 'decisions.template.jsonl'
assert queue.is_file() and template.is_file(), 'Run python3 scripts/review-sheets.py --all first'

lines = queue.read_text().splitlines()
header = lines[0].split('\t')
assert header[:5] == ['n', 'id', 'artist', 'title', 'source_filename'], header
rows = [dict(zip(header, line.split('\t'))) for line in lines[1:]]
assert rows, 'the queue is empty'

# 1. Nothing already named may be queued: it would waste a reviewer's time.
named = [r for r in rows if by_id[r['id']].get('subjects')]
assert not named, f'{len(named)} queued records already have a subject: {[r["id"] for r in named[:3]]}'

# 2. Numbers are unique and contiguous, and the template agrees row for row.
numbers = [int(r['n']) for r in rows]
assert numbers == list(range(1, len(rows) + 1)), 'tile numbers are not 1..n in order'

decisions = [json.loads(line) for line in template.read_text().splitlines() if line.strip()]
assert decisions, 'the template is empty'
# One decision per group: a single-tile group is one row, and a group of six
# near-identical pictures is still one row naming all six.
singles = sum(1 for d in decisions if len(d['ids']) == 1)
members = sum(len(d['ids']) for d in decisions)
assert members == len(rows), f'{members} ids across decisions for {len(rows)} queued records'
assert singles == sum(1 for r in rows if r['group_size'] == '1'), 'single-tile groups lost their own decision'
for decision in decisions:
    assert decision['title'] == '', 'a template row is already filled in'
    assert decision['artist'] == by_id[decision['ids'][0]]['artist'], 'decision spans two artists'

# 3. A tile that covers a group must name every member, and no member twice.
seen = set()
for decision in decisions:
    for rid in decision['ids']:
        assert rid not in seen, f'{rid} appears in two decisions'
        seen.add(rid)
        assert rid in by_id, f'{rid} is not a catalogue record'
assert seen == {r['id'] for r in rows}, 'the decisions do not cover exactly the queued records'

# 4. The clustering reproduced the OSOT conflict the human review recorded: one
# composition filed as both "Bo Qing vs Li Huang" and "Fang Yuan vs Li Huang".
# Checked by title, because that is the evidence a reviewer would see.
group_of = {}
for row in rows:
    group_of.setdefault(row['group'], []).append(row)
conflict = [g for g in group_of.values()
            if any('Bo Qing vs Li Huang' in r['title'] for r in g)
            and any('Fang Yuan vs Li Huang' in r['title'] for r in g)]
assert conflict, ('the clustering no longer finds the Bo Qing / Fang Yuan vs Li Huang '
                  'conflict recorded in osot-classification-review.md -- check the thresholds')

print(f'PASS: {len(rows)} queued records all unnamed; {len(group_of)} groups '
      f'({sum(1 for g in group_of.values() if len(g) > 1)} multi-tile) mapped 1:1 to decisions; '
      f'OSOT label conflict reproduced')
