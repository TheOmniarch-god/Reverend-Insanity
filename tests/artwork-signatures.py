#!/usr/bin/env python3
"""Guard the artwork fingerprint thresholds against silent drift.

scripts/artwork-signatures.py turns "is this picture already on the site?" into a
number. The numbers are only meaningful because they were measured against a
human review -- the pairs in manifest/duplicate-review-2026-11-16.jsonl where a
reviewer had already written down a verdict. This test replays those verdicts and
fails if a threshold change makes the tool start calling distinct artworks the
same picture, or stops finding the ones a reviewer says are the same.

Run: python3 tests/artwork-signatures.py
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SIGNATURES = ROOT / 'research/art/manifest/artwork-signatures.json'
REVIEW = ROOT / 'research/art/manifest/duplicate-review-2026-11-16.jsonl'

sys.path.insert(0, str(ROOT / 'scripts'))
# Import the matcher, never a cached copy of it. A stale __pycache__ entry with
# the same size and mtime as an edited file shadows the edit, and this test
# would then be measuring thresholds that are no longer in the source.
sys.dont_write_bytecode = True
import importlib.util

spec = importlib.util.spec_from_file_location(
    'artwork_signatures', ROOT / 'scripts/artwork-signatures.py')
signatures = importlib.util.module_from_spec(spec)
spec.loader.exec_module(signatures)

assert SIGNATURES.is_file(), 'Run python3 scripts/artwork-signatures.py build first'
data = json.loads(SIGNATURES.read_text())
records = {r['id']: r for r in data['records']}
assert data['version'] == signatures.VERSION, (
    f"signatures are version {data['version']}, the script is {signatures.VERSION}: rebuild")
# The signature file must cover the catalogue, not a snapshot of it. Pinning the
# count meant every import invalidated the calibration; what matters is that a
# reviewed pair can be replayed, which the check below states directly.
catalogue_ids = {f['id'] for f in json.loads((ROOT / 'research/art/catalogue.json').read_text())['files']}
assert len(records) == data['count'], f'{len(records)} signatures for {data["count"]} records'
assert catalogue_ids <= set(records), (
    f'{len(catalogue_ids - set(records))} catalogue records have no signature: rebuild with '
    'python3 scripts/artwork-signatures.py build')

reviewed = [json.loads(line) for line in REVIEW.read_text().splitlines() if line.strip()]
assert reviewed, 'the duplicate review is empty'
# Every reviewed pair has to be replayable. A pair naming an id the signature
# file has never seen would be silently skipped and would flatter the score.
unplayable = [p for p in reviewed
              if p['artworkA'] not in records or p['artworkB'] not in records]
assert not unplayable, (
    f'{len(unplayable)} of {len(reviewed)} reviewed pairs name a record with no signature')

SAME = {'same image', 'same picture, different rendering'}
tally = {}
for pair in reviewed:
    a, b = records[pair['artworkA']], records[pair['artworkB']]
    distance, tone_gap = signatures.compare(a, b)
    tier = signatures.classify(distance, tone_gap)
    tally[(pair['verdict'], tier)] = tally.get((pair['verdict'], tier), 0) + 1

def count(verdict, tier):
    return tally.get((verdict, tier), 0)

same_total = sum(1 for p in reviewed if p['verdict'] in SAME)
same_found = sum(count(v, t) for v in SAME for t in ('HIGH', 'LOOK'))
false_high = count('different pictures', 'HIGH')
different_total = sum(1 for p in reviewed if p['verdict'] == 'different pictures')
false_alarm = count('different pictures', 'LOOK') + false_high

print(f'high-confidence false duplicates: {false_high}/{different_total} different pictures')
print(f'same pictures surfaced for review: {same_found}/{same_total}')
print(f'broad-scope false alarms: {false_alarm}/{different_total}')

# A false HIGH is the dangerous error: it says "we already have this" about a
# picture we do not have, and an import would silently drop it. Two is the
# measured floor for a structural hash at any sample size; more than that means
# the gate loosened.
assert false_high <= 2, f'{false_high} distinct pictures now classified as HIGH -- threshold too loose'
# Recall is the other half: a tool that finds nothing is safe but useless.
assert same_found >= 65, f'only {same_found}/{same_total} same pictures surfaced -- threshold too tight'
assert false_alarm <= max(30, len(reviewed) // 10), (
    f'{false_alarm}/{different_total} distinct pictures need review -- queue would be noise')

# The tool must stay usable on a batch, and must not import anything itself.
help_text = subprocess.run([sys.executable, str(ROOT / 'scripts/artwork-signatures.py'), '--help'],
                           capture_output=True, text=True, check=True).stdout
for command in ('build', 'check', 'scan', 'report'):
    assert command in help_text, f'usage no longer documents {command}'
source = (ROOT / 'scripts/artwork-signatures.py').read_text()
for forbidden in ('unlink', 'shutil.rmtree', 'catalogue.json\').write_text'):
    assert forbidden not in source, f'the matcher must never modify the catalogue: found {forbidden}'

print(f'PASS: {len(records)} fingerprint records; {false_high}/{different_total} false HIGH; '
      f'{same_found}/{same_total} same pictures surfaced; matcher is read-only')
