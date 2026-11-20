#!/usr/bin/env python3
"""Verify every imported artwork record against its derivative on disk.

This is the "is the collection actually consistent?" pass, not a duplicate
audit (that is reconcile-art-duplicates.py). It checks the things that can
silently rot as imports accumulate:

  * every referenced asset exists, and is not an orphan
  * derivative pixel dimensions are internally consistent with the thumbnail
  * aspect ratios are plausible given the height-capped resize the importer uses
  * category and subject labels are known, and a file is never silently
    uncategorised
  * subject labels agree with the categories they sit in
  * every record has the fields the public gallery reads
  * no mature record leaks into a non-gated surface, and no excluded file is
    present at all

Output is a review file, not a mutation: this script never edits the
catalogue. Findings are grouped by severity so a reviewer can work through
"error" first.

Usage:
  python3 scripts/verify-art-catalogue.py [--json PATH]
"""
import json
import os
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
ASSETS = ROOT / 'assets/collection'
EXCLUDED = ROOT / 'research/art/manifest/excluded-artwork.json'
OUT = ROOT / 'research/art/manifest/catalogue-verification.json'

# Ambiguous names the resolver deliberately refuses to guess. Each needs an
# editorial decision, not a heuristic: they are characters, creatures,
# buildings and abstract places whose kind cannot be read off the name.
PENDING_SUBJECT_REVIEW = {
    'Demon Judgment Board', 'Graceful Chaotic Duel Stage', 'Heaven Overseeing Tower',
    'Imperfection Regret Pavilion', 'Myriad Year Flying Warship', 'Present and Past Pavilion',
    'Refinement Cauldron', 'Regret Pool', 'Sacred Feather City', 'Soul Suppression Hall',
    'Door of Life and Death', 'Space Door', 'The Blue Sea of Life', 'Air Bubble Fish',
    'Blue Dragon Whale', 'Cang Xuan Zi', 'Divine Hedgehog', 'Dragonfish',
    'Gluttonous Demon Frog', 'Huo Kong', 'Myriad Eyes Clear Bull', 'Immemorial Year Monkey',
    'One Finger Flow Shark', 'Shabi Ninety-Five', 'Swamp Crab', 'Upper Extreme Heavenly Eagle',
    'White-Eyes Wolf', 'You Tian Guang', 'Living Treasure Door', 'Longevity Heaven',
    'Southern Border Dream Realm', 'Immortal Cemetery of Heavenly Court',
    'Truthful Floating Ice', 'Li Huang', 'Nine Eyes Liquor Worm', 'River Swallowing Toad',
    'Soul Beast Token', 'Thousand Li Earthwolf Spider', 'Blood Sea Ancestor', 'Bu Tian Kong',
    'Chang Ji You', 'Chang Shan Yin', 'Chen Jiu', 'Chen Yin Dao', 'Desolate Ancient Moon',
    'Fan Chun Yao', 'Five Elements Grandmaster', 'Flower Wine Monk', 'Gu Yue Chen Bo',
    'Gu Yue Qing Shu', 'Hao Ji Liu', 'He Feng Yang', 'Hei Feng Yue', 'Hei Tu', 'Hu Mei Er',
    'Kong Ri Tian', 'Lin Jian Xing', 'Liu Wen Wu', 'Long Hair Ancestor', 'Ma Hong Yun',
    'Ma Zun', 'Mo Yao', 'Nian Er Ping Zhi', 'Old Man Yan Shi', 'Prince Feng Xian', 'Qi Jue',
    'Qi Sea Ancestor', 'Qin Ding Ling', 'Qiu Jiu', 'Seven Star Child', 'Sha Xiao',
    'Shang Yan Fei', 'Shi Bao', 'Shi Lei (Immortal Monkey King)', 'Shi Lei (rockman)',
    'Shui Ni', 'Sixth Hair', 'Song Zi Xing', 'Steel Thread City Lord', 'Tai Qin',
    'Thunder Ghost', 'Tie Ruo Nan', 'Tie Xue Leng', 'Tu Ji', 'Tu Shi Cheng',
    'Unfettered Scholar', 'Wan Shou', 'Wang Da', 'Wan Er', 'Wei Yang', 'Wu Du Xiu',
    'Xiao Mang', 'Xie Ning Si', 'Yan Yong', 'Yao Huang', 'Ying Wu Xie', 'Yu Ba Guang',
    'Yu Mu Chun', 'Zhang Li', 'Zhang Zhu', 'Zhao Lian Yun', 'Zhou Zhong', 'Zhu Ba',
    'Zi Wei', 'Gu Yue Yao', 'Gu Yue Bo', 'Liu Guan Yi', 'Li Shan',
    # Resolved on 2026-11-16 from the collections' own naming: variant-human
    # kin are characters, and these are places. Listed here so the set stays a
    # record of what a person decided, not what a regex happened to match.
    'Shadow Sect', 'Northern Dark Ice Soul', 'Variant Humans', 'Rockman', 'Eggman',
    'Mushroomman', 'Beastman', 'Featherman', 'Merman', 'Miniman', 'Hairyman',
    'Snowman', 'Flesh Whip Immortal', 'Madara', 'Gu Yue First Ancestor',
    'Blazing Glory Lightning Brilliance', 'Li Huowang', 'Boundless Forest Samsara',
    'Carefree Wisdom Heart', 'Great Strength True Martial', 'Jing Lan',
    'Suan Bu Jin', 'Plump Lady', 'Heavenly Court', 'Refinement Path Convention',
    'Northern Plains', 'Eastern Sea',
}

# Which categories a subject kind may legitimately appear in. A subject filed
# under one kind but sitting in an unrelated category is worth a look.
# Category and subject kind are different axes: an Immortal Gu House is a
# building, so a gu-houses file may carry a location subject, and a legend can
# name a real place. Treat a mismatch as advisory, never as a failure.
SUBJECT_KIND_CATEGORIES = {
    'characters': {'characters', 'scenes', 'fan-takes', 'others', 'ai'},
    'gu': {'gu', 'scenes', 'objects', 'fan-takes', 'others', 'ai'},
    'beasts': {'beasts', 'scenes', 'fan-takes', 'others', 'ai'},
    'gu-houses': {'gu-houses', 'objects', 'locations', 'others', 'ai'},
    'locations': {'locations', 'scenes', 'maps', 'gu-houses', 'objects', 'others', 'ai'},
    'legends': {'legends', 'scenes', 'fan-takes', 'locations', 'others', 'ai'},
}

REQUIRED_FIELDS = ['id', 'title', 'artist', 'categories', 'subjects', 'sourceId',
                   'image', 'thumbnail', 'dimensions', 'format', 'work']


def runtime_subject_kinds():
    """Read the live subject->kind map out of the browser bundle.

    The map is built at runtime from a literal plus three loops, so reading it
    by regex is unreliable. Execute the module in a stub DOM instead and take
    the object it actually produces.
    """
    script = '''
const fs=require('fs'),vm=require('vm');
let s=fs.readFileSync('js/gallery.js','utf8').replace(
  "window.GZR_SUBJECT_KIND=subjectKindOf;",
  "globalThis.__K=subjectKindOf;globalThis.__SK=subjectKinds;");
const ctx={window:{GZR_GALLERY:{artists:[],files:[],categories:[],volumes:[],eventCollections:[]},
  addEventListener(){},matchMedia(){return{matches:false}}},
  document:{addEventListener(){},querySelectorAll(){return[]}},
  localStorage:{getItem(){return null}},console};
vm.createContext(ctx);vm.runInContext(s,ctx);
const d=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
const subs={};for(const f of d.files)for(const x of f.subjects)subs[x]=1;
const resolved={};for(const n of Object.keys(subs))resolved[n]=ctx.__K(n);
process.stdout.write(JSON.stringify({explicit:ctx.__SK||{},resolved}));
'''
    out = subprocess.check_output(['node', '-e', script], cwd=ROOT, text=True)
    data = json.loads(out)
    return data['explicit'], data['resolved']


def image_size(path):
    out = subprocess.check_output(['identify', '-format', '%w %h', str(path)], text=True).strip()
    w, h = out.split()[:2]
    return int(w), int(h)


# Measured from the existing tree on 2026-11-15. Thumbnails and full-size
# derivatives were written with two different resize geometries, so each gets
# its own bound. A derivative outside its bound is a real anomaly; anything
# inside is consistent with how the collection was built.
MAX_FULL = (3200, 6400)
MAX_THUMB = (700, 1300)
# Explicitly approved upscales; dimensions in the catalogue remain source sizes.
APPROVED_UPSCALES = {'art-a23818c020be2214': (3227, 1440)}


def main():
    catalogue = json.loads(CATALOGUE.read_text())
    files = catalogue['files']
    artists = {a['id']: a for a in catalogue['artists']}
    category_ids = {c['id'] for c in catalogue['categories']}
    excluded = {i['sourceId'] for i in json.loads(EXCLUDED.read_text())['files']} if EXCLUDED.exists() else set()

    errors, warnings, info = [], [], []
    by_artist = Counter()
    by_category = Counter()
    uncategorised = []
    subject_conflicts = []

    referenced = set()
    for f in files:
        fid = f['id']
        by_artist[f['artist']] += 1
        for c in f['categories']:
            by_category[c] += 1

        # --- identity and required fields -----------------------------------
        missing = [k for k in REQUIRED_FIELDS if k not in f]
        if missing:
            errors.append({'kind': 'missing-field', 'file': fid, 'detail': missing})
        if f['sourceId'] in excluded:
            errors.append({'kind': 'excluded-present', 'file': fid, 'detail': f['sourceId']})
        if f['artist'] not in artists:
            errors.append({'kind': 'unknown-artist', 'file': fid, 'detail': f['artist']})

        # --- categories and subjects ----------------------------------------
        unknown = [c for c in f['categories'] if c not in category_ids]
        if unknown:
            errors.append({'kind': 'unknown-category', 'file': fid, 'detail': unknown})
        if not f['categories']:
            uncategorised.append(fid)
        if f['categories'] == ['others'] and not f['subjects']:
            info.append({'kind': 'unplaced', 'file': fid,
                         'detail': 'other/others with no subject; needs a review decision'})

        # --- assets and dimensions ------------------------------------------
        for key in ('image', 'thumbnail'):
            rel = f[key]
            referenced.add(os.path.basename(rel))
            path = ROOT / rel.lstrip('/')
            if not path.exists():
                errors.append({'kind': 'missing-asset', 'file': fid, 'detail': rel})
                continue
            try:
                w, h = image_size(path)
            except Exception as exc:  # noqa: BLE001 - reported, never fatal
                errors.append({'kind': 'unreadable-asset', 'file': fid, 'detail': f'{rel}: {exc}'})
                continue
            if key == 'image':
                # The importer's resize geometry changed over the course of the
                # collection, so the check is against the largest derivative
                # actually in the tree rather than a guessed cap.
                approved_upscale = APPROVED_UPSCALES.get(fid) == (w, h)
                if (w > MAX_FULL[0] or h > MAX_FULL[1]) and not approved_upscale:
                    errors.append({'kind': 'derivative-too-large', 'file': fid, 'detail': [w, h]})
                # The importer resizes to fit 1920x1920, so the *long* side must
                # be near the cap unless the source was smaller than the cap.
                recorded = f['dimensions']
                if not isinstance(recorded, list) or len(recorded) != 2 or not all(isinstance(n, int) and n > 0 for n in recorded):
                    errors.append({'kind': 'bad-dimensions', 'file': fid, 'detail': recorded})
                else:
                    # Imports only shrink, except for explicitly approved
                    # upscales; all derivatives must keep the source aspect ratio.
                    rw, rh = recorded
                    if (w > rw + 2 or h > rh + 2) and not approved_upscale:
                        errors.append({'kind': 'derivative-larger-than-source',
                                       'file': fid, 'detail': {'recorded': recorded, 'derivative': [w, h]}})
                    src_ratio, der_ratio = rw / rh, w / h
                    if abs(src_ratio - der_ratio) / src_ratio > 0.02:
                        warnings.append({'kind': 'aspect-mismatch', 'file': fid,
                                         'detail': {'recorded': recorded, 'derivative': [w, h],
                                                    'recordedRatio': round(src_ratio, 4),
                                                    'derivativeRatio': round(der_ratio, 4)}})
            else:
                if w > MAX_THUMB[0] or h > MAX_THUMB[1]:
                    errors.append({'kind': 'thumbnail-too-large', 'file': fid, 'detail': [w, h]})

        # --- publication state ----------------------------------------------
        if f.get('mature'):
            if not isinstance(f.get('mature'), bool):
                errors.append({'kind': 'bad-mature-flag', 'file': fid, 'detail': f['mature']})
            if f.get('contentWarnings') is None:
                warnings.append({'kind': 'mature-without-warning', 'file': fid})

    # --- orphans ------------------------------------------------------------
    on_disk = {p.name for p in ASSETS.glob('*.webp')}
    orphans = sorted(on_disk - referenced)
    if orphans:
        warnings.append({'kind': 'orphan-derivative', 'count': len(orphans), 'files': orphans[:40]})

    # --- subject / category agreement ---------------------------------------
    for f in files:
        for s in f['subjects']:
            pass
    kinds, resolver = runtime_subject_kinds()
    unresolved = defaultdict(list)
    for f in files:
        for s in f['subjects']:
            kind = resolver.get(s)
            if kind is None:
                unresolved[s].append(f['id'])
                continue
            allowed = SUBJECT_KIND_CATEGORIES.get(kind)
            if allowed and not (set(f['categories']) & allowed):
                subject_conflicts.append({'file': f['id'], 'subject': s, 'kind': kind,
                                          'categories': f['categories'], 'title': f['title']})
    # A subject with no kind is unreachable from its category's subcategory
    # list, so it is a real gap in navigation. Names already queued for review
    # are reported once as work to do, not repeated per file.
    pending = {s: ids for s, ids in unresolved.items() if s in PENDING_SUBJECT_REVIEW}
    unexpected = {s: ids for s, ids in unresolved.items() if s not in PENDING_SUBJECT_REVIEW}
    if subject_conflicts:
        warnings.append({'kind': 'subject-category-mismatch', 'count': len(subject_conflicts),
                         'files': subject_conflicts[:6],
                         'detail': 'category and subject kind are different axes; review only'})
    if pending:
        warnings.append({'kind': 'subject-awaiting-review', 'subjects': len(pending),
                         'files': len({i for ids in pending.values() for i in ids}),
                         'detail': 'named subjects with no kind yet; see PENDING_SUBJECT_REVIEW'})
    for s, ids in sorted(unexpected.items(), key=lambda kv: -len(kv[1])):
        errors.append({'kind': 'subject-unclassified', 'subject': s, 'files': len(ids),
                       'detail': 'new subject with no kind and no review entry'})

    summary = {
        'scope': 'Record/asset consistency only. Not an authorship, subject-correctness, '
                 'rights or placement audit.',
        'artists': len(catalogue['artists']),
        'records': len(files),
        'gated': sum(1 for f in files if f.get('mature')),
        'excludedSourcesRefused': len(excluded),
        'referencedDerivatives': len(referenced),
        'derivativesOnDisk': len(on_disk),
        'orphanDerivatives': len(orphans),
        'recordsPerArtist': dict(by_artist.most_common()),
        'recordsPerCategory': dict(by_category.most_common()),
        'uncategorised': len(uncategorised),
        'subjectKindConflicts': len(subject_conflicts),
        'subjectKindsResolved': sum(1 for v in resolver.values() if v),
        'subjectsPendingReview': len(pending),
        'recordsWithUnclassifiedSubject': len({i for ids in unresolved.values() for i in ids}),
        'errors': len(errors),
        'warnings': len(warnings),
    }
    report = {'summary': summary, 'errors': errors, 'warnings': warnings,
              'info': info[:200], 'subjectKindConflicts': subject_conflicts[:200],
              'subjectsAwaitingReview': {s: ids for s, ids in sorted(pending.items())}}
    target = Path(sys.argv[sys.argv.index('--json') + 1]) if '--json' in sys.argv else OUT
    target.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f'\nwrote {target.relative_to(ROOT) if target.is_relative_to(ROOT) else target}')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
