#!/usr/bin/env python3
"""Check a captured Drive inventory against the queue manifest.

The import pipeline cannot start without knowing, per source file, its Drive
id, checksum and size, and without matching those against the expected counts.
This reads the inventory TSVs captured through the Drive connector, reconciles
them with research/art/manifest/queue-folder-resolution-2026-11-15.json, and
reports what is covered and what is still missing.

It also enforces the two standing policies that a plain file count would miss:

  * files whose Drive id is already in the catalogue are reported as already
    live, not as work to redo — re-staging them would duplicate published art;
  * the excluded `corruption 4` pair must be present in the inventory (so the
    queue count reconciles) but must never appear in the catalogue at any
    label.

And it checks identity across the whole queue, not just within one artist: a
repeated md5 or a repeated Drive id in two inventories means one file is being
counted twice or was shared between folders.

It proves the inventory is complete and internally consistent. It cannot prove
the files are importable: the originals still have to be downloaded through a
route that can reach Drive, checksummed again, and reviewed.

Private editorial tooling; never published by scripts/export-pages.cjs.

  python3 scripts/verify-import-inventory.py
"""
import collections
import glob
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
QUEUE = ROOT / 'research/art/manifest/queue-folder-resolution-2026-11-15.json'
CATALOGUE = ROOT / 'research/art/catalogue.json'
PATTERN = 'research/art/manifest/import-inventory-2026-11-16-artist-*.tsv'
DEFECTS = ROOT / 'research/art/manifest/staging-defects-2026-11-16.json'
EXCLUDED_RECORD = ROOT / 'research/art/manifest/excluded-artwork.json'
STAGING = ROOT / '.cache/art-import-staging/google_drive'

# Excluded at any label: never blurred, never listed, never published. They stay
# in the inventory so the queue's file count reconciles.
EXCLUDED_MD5 = {
    '68efd21ce499e214baaa970728e3167a': 'corruption 4 (p1).jpg',
    '53134a697b4f623aab96fd1ed42e355c': 'corruption 4 (p2).jpg',
}


def read_inventory(path):
    rows = []
    folders = {}
    for line in path.read_text().splitlines():
        if not line.strip():
            continue
        if line.startswith('# folders:'):
            # Each inventory declares its own folder key -> Drive folder name
            # mapping, so the key a row carries can never be inferred wrongly
            # from the folder's first letter (chibi/Chibi, Comic/other).
            for part in line[len('# folders:'):].split(';'):
                part = part.strip()
                if not part:
                    continue
                key, _, rest = part.partition('=')
                name = rest.rsplit(' (', 1)[0]
                folders[key.strip()] = name.strip()
            continue
        if line.startswith('#'):
            continue
        parts = line.split('\t')
        if len(parts) != 5:
            raise SystemExit('%s: malformed row: %r' % (path.name, line[:80]))
        source_id, md5, size, folder, name = parts
        if not re.fullmatch(r'[A-Za-z0-9_-]{20,}', source_id):
            raise SystemExit('%s: implausible Drive id: %r' % (path.name, source_id))
        if not re.fullmatch(r'[0-9a-f]{32}', md5):
            raise SystemExit('%s: implausible md5: %r' % (path.name, md5))
        if not size.isdigit():
            raise SystemExit('%s: implausible size: %r' % (path.name, size))
        rows.append({'sourceId': source_id, 'md5': md5, 'size': int(size),
                     'folder': folder, 'name': name})
    if not folders:
        raise SystemExit('%s: no "# folders:" declaration' % path.name)
    return rows, folders


def check_staging_defects(rows, problems):
    """Cross-check staging-defects-2026-11-16.json against the inventories.

    The defect report is only useful if it still describes the files. A
    truncated checksum or a renamed file makes it worse than nothing, so every
    claim in it is verified against the rows it points at.
    """
    if not DEFECTS.exists():
        problems.append('staging defect report missing: %s' % DEFECTS.name)
        return 0
    report = json.loads(DEFECTS.read_text())
    by_id = {}
    by_artist_name = {}
    for r in rows:
        by_id[r['sourceId']] = r
        by_artist_name.setdefault((r['artist'], r['name']), []).append(r)

    checked = 0
    for item in report.get('whitespaceNormalisation', []):
        hits = [r for r in by_artist_name.get((item['artistId'], item['from']), [])]
        if not hits:
            problems.append('defect report names a file that is not in the inventory: '
                            '%s %r' % (item['artistId'], item['from']))
        checked += 1
    for item in report.get('byteIdenticalUnderTwoIds', []):
        for source_id in item['sourceIds']:
            r = by_id.get(source_id)
            if not r:
                problems.append('defect report names a missing Drive id: %s' % source_id)
                continue
            if r['md5'] != item['md5'] or r['size'] != item['size']:
                problems.append('defect report disagrees with the inventory on %s'
                                % item['filename'])
        checked += 1
    for item in report.get('nameReusedAcrossFolders', []):
        for folder, detail in item['folders'].items():
            if len(detail['md5']) != 8:
                problems.append('defect report has a truncated md5 for %s %r'
                                % (item['artistId'], item['filename']))
                continue
            if not any(r['name'] == item['filename'] and r['md5'].startswith(detail['md5'])
                       and r['size'] == detail['size'] for r in rows):
                problems.append('defect report pair not found: %s %r in %s'
                                % (item['artistId'], item['filename'], folder))
        checked += 1
    return checked


def excluded_files(problems):
    """Read the authoritative exclusion record.

    The inventory also carries the excluded rows so the queue count reconciles,
    but the record of *which* files are refused is excluded-artwork.json. Reading
    it here means a mistyped MT or size in one of the inventories cannot quietly
    excuse a refused picture: the two sources have to agree.
    """
    if not EXCLUDED_RECORD.exists():
        problems.append('exclusion record missing: %s' % EXCLUDED_RECORD.name)
        return {}
    record = json.loads(EXCLUDED_RECORD.read_text())
    return {f['md5']: f for f in record['files'] if f.get('verdict') == 'excluded'}


def main():
    queue = json.loads(QUEUE.read_text())
    expected = {a['artistId']: a for a in queue['artists']}
    catalogue = json.loads(CATALOGUE.read_text())
    imported_ids = {f.get('sourceId') for f in catalogue['files']}
    catalogue_md5 = {f.get('md5') for f in catalogue['files'] if f.get('md5')}
    excluded_artist = {}

    covered = {}
    problems = []
    all_ids = collections.Counter()
    all_md5 = collections.defaultdict(list)
    all_rows = []
    excluded_seen = set()

    for path in sorted(glob.glob(str(ROOT / PATTERN))):
        artist = re.search(r'artist-(\d+)', path).group(0)
        rows, folders = read_inventory(Path(path))
        want = expected.get(artist)
        if not want:
            problems.append('%s: artist not in the queue manifest' % artist)
            continue
        if len(rows) != want['eligibleImageFiles']:
            problems.append('%s: %d rows, manifest expects %d'
                            % (artist, len(rows), want['eligibleImageFiles']))
        # Reconcile each folder, not just the artist total: a listing that
        # returned a short page can still add up to the right count when a
        # sibling folder over-reports.
        number = artist.split('-')[1]
        listed = collections.Counter(r['folder'] for r in rows)
        unknown = set(listed) - set(folders)
        if unknown:
            problems.append('%s: rows use undeclared folder keys %s'
                            % (artist, ','.join(sorted(unknown))))
        declared = {folders[k] for k in folders}
        expected_folders = {'root': want['rootImageFiles']}
        for child in want.get('children', []):
            expected_folders[child['name']] = child['imageFiles']
        if declared != set(expected_folders):
            problems.append('%s: declared folders %s, manifest has %s'
                            % (artist, sorted(declared), sorted(expected_folders)))
        for key, name in folders.items():
            if name in expected_folders and listed.get(key, 0) != expected_folders[name]:
                problems.append('%s: folder %r (%s) %d rows, manifest expects %d'
                                % (artist, name, key, listed.get(key, 0),
                                   expected_folders[name]))
        ids = [r['sourceId'] for r in rows]
        if len(set(ids)) != len(ids):
            problems.append('%s: duplicate Drive ids in the inventory' % artist)
        for r in rows:
            all_rows.append(dict(r, artist=artist))
            all_ids[r['sourceId']] += 1
            all_md5[r['md5']].append((artist, r))
            if r['md5'] in EXCLUDED_MD5:
                excluded_seen.add(r['md5'])
                excluded_artist[r['md5']] = artist
                if r['sourceId'] in imported_ids:
                    problems.append('%s: excluded file is in the catalogue (%s)'
                                    % (artist, r['name']))
        dupes = [k for k, v in collections.Counter(r['md5'] for r in rows).items() if v > 1]
        already = [r['sourceId'] for r in rows if r['sourceId'] in imported_ids]
        covered[artist] = {
            'files': len(rows),
            'folders': dict(collections.Counter(r['folder'] for r in rows)),
            'byteIdenticalPairs': len(dupes),
            'alreadyLive': len(already),
            'totalBytes': sum(r['size'] for r in rows),
        }

    # Identity across the whole queue, not just within one artist.
    for md5, hits in all_md5.items():
        if len(hits) > 1:
            artists = sorted({a for a, _ in hits})
            if len(artists) > 1:
                problems.append('md5 %s appears in several artists (%s) — one file '
                                'counted twice or shared between folders'
                                % (md5[:12], ', '.join(artists)))
    for source_id, count in all_ids.items():
        if count > 1:
            problems.append('Drive id %s appears %d times across the inventories'
                            % (source_id, count))

    record = excluded_files(problems)
    for md5, entry in record.items():
        hits = all_md5.get(md5, [])
        if not hits:
            problems.append('refused file missing from the inventory: %s (%s)'
                            % (entry['name'], md5[:12]))
            continue
        artist, row = hits[0]
        if row['sourceId'] != entry['sourceId']:
            problems.append('refused file %s has Drive id %s in the inventory but '
                            '%s in the exclusion record'
                            % (entry['name'], row['sourceId'], entry['sourceId']))
        if row['size'] != entry['size']:
            problems.append('refused file %s is %d bytes in the inventory but %d '
                            'in the exclusion record'
                            % (entry['name'], row['size'], entry['size']))
        if row['name'] != entry['name']:
            problems.append('refused file %s is named %r in the inventory'
                            % (entry['name'], row['name']))
    for md5 in EXCLUDED_MD5:
        if md5 not in excluded_seen:
            problems.append('refused file %s is missing from the inventory'
                            % EXCLUDED_MD5[md5])
    for source_id, entry in [(e['sourceId'], e) for e in record.values()]:
        if source_id in imported_ids:
            problems.append('refused file is published: %s' % entry['name'])
    if excluded_seen & catalogue_md5:
        problems.append('a refused file is in the catalogue')

    checked = check_staging_defects(all_rows, problems)

    total = sum(v['files'] for v in covered.values())
    want_total = sum(a['eligibleImageFiles'] for a in queue['artists'])
    remaining = want_total - total
    live = sum(v['alreadyLive'] for v in covered.values())
    alias_ids = {a for f in catalogue['files'] for a in f.get('aliasSourceIds', [])}
    aliased = len(alias_ids & {r['sourceId'] for r in all_rows})
    # Nothing is waiting to be staged once every row is either published, an
    # alias of a published record, or refused at content review.
    to_stage = total - live - len(excluded_seen) - aliased
    # Whether the staged originals are actually here, and whether the ones that
    # are here are the bytes the inventory promised. A file is settled when the
    # staging area holds it under its Drive id and its MD5 and size match; the
    # import build re-checks the same two values before converting anything.
    staged = settled = 0
    staged_mismatch = []
    if STAGING.is_dir():
        for row in all_rows:
            if row['md5'] in EXCLUDED_MD5:
                continue
            path = next((STAGING / (row['sourceId'] + ext) for ext in
                         ('.' + row['name'].rsplit('.', 1)[-1].lower(), '.jpg', '.webp',
                          '.png', '.jfif', '.jpeg', '.img')
                         if (STAGING / (row['sourceId'] + ext)).is_file()), None)
            if path is None:
                continue
            staged += 1
            digest = hashlib.md5(path.read_bytes()).hexdigest()
            if digest == row['md5'] and path.stat().st_size == row['size']:
                settled += 1
            else:
                staged_mismatch.append(row['name'])
    published = total - live - len(excluded_seen) - aliased
    missing_from_catalogue = sorted(
        row['sourceId'] for row in all_rows
        if row['md5'] not in EXCLUDED_MD5
        and row['sourceId'] not in imported_ids
        and row['sourceId'] not in {a for f in catalogue['files']
                                    for a in f.get('aliasSourceIds', [])})
    if staged_mismatch:
        problems.append('staged originals do not match the inventory: %s'
                        % ', '.join(staged_mismatch[:5]))
    if STAGING.is_dir() and settled < to_stage:
        problems.append('%d of %d originals are staged; %d are still missing'
                        % (settled, to_stage, to_stage - settled))
    if STAGING.is_dir() and missing_from_catalogue:
        problems.append('%d staged files are not in the catalogue: %s'
                        % (len(missing_from_catalogue), ', '.join(missing_from_catalogue[:3])))

    print('Queue inventory coverage — %d of %d artists, %d of %d files (%.0f%%)'
          % (len(covered), len(queue['artists']), total, want_total,
             100.0 * total / want_total if want_total else 0))
    for artist, info in sorted(covered.items()):
        marks = []
        if info['byteIdenticalPairs']:
            marks.append('duplicate md5=%d' % info['byteIdenticalPairs'])
        if info['alreadyLive']:
            marks.append('already live=%d' % info['alreadyLive'])
        print('  %s  %3d files  %8.1f MB  folders=%-18s %s'
              % (artist, info['files'], info['totalBytes'] / 1e6,
                 ','.join(sorted(info['folders'])), '  '.join(marks)))
    todo = [a['artistId'] for a in queue['artists'] if a['artistId'] not in covered]
    print('Still to inventory: %d files across %d artists (%s)'
          % (remaining, len(todo), ', '.join(todo)))
    print('State: %d of %d files published, %d excluded by policy, %d recorded as an '
          'alias of another file, %d waiting to be staged, %d originals staged'
          % (live, total, len(excluded_seen), aliased, to_stage, settled))
    print('Staging defect report: %d claims checked against the inventories' % checked)
    if problems:
        print('\nProblems:')
        for p in problems:
            print('  - ' + p)
        return 1
    if STAGING.is_dir():
        print('\nEvery captured inventory matches the manifest count and is internally '
              'consistent, every staged original matches its recorded MD5 and size, '
              'and every staged file has a catalogue record. Individual image review '
              'is recorded separately (staging-defects, duplicate review, refusals).')
    else:
        print('\nEvery captured inventory matches the manifest count and is internally '
              'consistent. No staging area is present in this checkout, so the '
              'originals have not been checked here.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
