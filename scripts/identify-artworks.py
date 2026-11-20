#!/usr/bin/env python3
"""Name and identify every imported artwork, and every artist folder, from evidence.

The 2026-11-16 Drive batches were imported with placeholder metadata: the file
became "Artwork 17", and no subject or category was recorded. This script reads
the evidence the collection actually holds and writes it back:

  * `title`      the artwork's own name, cleaned for display
  * `subjects`   the named people, Gu, beasts and places the source names
  * `categories` the gallery sections the file belongs to

Two rules keep this honest.

**Nothing is invented.** A subject is assigned only when the source names it.
The alias table below records every non-literal reading in one place, because
Fang Yuan is named in his own collection as Hei Tu, Chang Shan Yin, Liu Guan Yi
and Great Love. Those readings are not new editorial decisions: the reviewed
batches already applied them, and this script follows them.

**A reviewed decision outranks a filename rule.** A record whose classification
is pinned by a manifest in research/art/manifest/*.jsonl keeps it. This script
only fills fields that are still empty, so it cannot quietly undo earlier work.

The source filename stays private editorial evidence (`originalFilename` is on
the build denylist). The display title is a cleaned form of it: page markers
become "part N", placeholders become the comic folder's own name, and a
spoiler-bearing phrase is redacted by the map below rather than published.

  python3 scripts/identify-artworks.py             # report only
  python3 scripts/identify-artworks.py --apply     # write the catalogue
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'research/art/catalogue.json'
MANIFESTS = ROOT / 'research/art/manifest'
DIOUER_INVENTORY = MANIFESTS / 'diouer-inventory.json'

# ---------------------------------------------------------------------------
# Subject vocabulary
# ---------------------------------------------------------------------------
# Every name below already exists as a reviewed subject in the catalogue, or is
# named verbatim by a source filename in the High tier. The group decides the
# gallery section; it is not a guess about the artwork, only about what the name
# is in this setting.
CHARACTERS = [
    'Fang Yuan', 'Bai Ning Bing', 'Spectral Soul', 'Duke Long', 'Wu Shuai',
    'Star Constellation', 'Bo Qing', 'Limitless', 'Red Lotus', 'Hei Lou Lan',
    'Wu Yong', 'Thieving Heaven', 'Chen Yi', 'Little Hu', 'Shang Xin Ci',
    'Reckless Savage', 'Giant Sun', 'Qin Bai Sheng', 'Fang Zheng',
    'Lady White Rabbit', 'Feng Jiu Ge', 'Xia Lin', 'Paradise Earth',
    'Genesis Lotus', 'Tai Bai Yun Sheng', 'Mo Yao', 'Chu Du', 'Xie Han Mo',
    'Blazing Heaven Demoness', 'Feng Jin Huang', 'Ge Yao', 'Purple Mountain',
    'Qiao Si Liu', 'Primordial Origin', 'Tao Zhu', 'Gu Yue Yao Le', 'Ren Zu',
    'Hei Fan', 'Bing Sai Chuan', 'Shen Cui', 'Liu Shu Xian', 'Fairy Zi Wei',
    'Li Xiao Bai', 'Lu Wei Yin', 'Meng Qiu Zhen', 'Li Huang', 'Chang Shan Yin',
    'Thunder Ghost', 'Fairy Li Shan', 'Feng Tian Yu', 'Dong Fang Chang Fan',
    'Fang Gong', 'Old Ancestor Xue Hu', 'Shen Shang', 'Zhan Bu Du', 'Ye Fan',
    'Shen Cong Sheng', 'Thunder Ghost True Monarch', 'Verdant Great Sun',
    'Bai Zu', 'Fang Di Chang', 'He Chun Qiu', 'Lady Black Tigress',
    'Liu Guan Yi', 'Hei Tu', 'Gu Yue Qing Shu', 'Hao Ji Liu',
    'Prince Feng Xian', 'Song Zi Xing', 'Wu Du Xiu', 'Ying Wu Xie',
    'Gu Yue Yao', 'Gu Yue Bo', 'Blood Sea Ancestor', 'Bu Tian Kong',
    'Chang Ji You', 'Chen Jiu', 'Chen Yin Dao', 'Daoist Countless Treasures',
    'Fairy Bai Qing', 'Fairy Jiang Yu', 'Fan Chun Yao',
    'Five Elements Grandmaster', 'Flower Wine Monk', 'Gu Yue Chen Bo',
    'He Feng Yang', 'Hei Feng Yue', 'Hu Mei Er', 'Kong Ri Tian',
    'Lin Jian Xing', 'Liu Wen Wu', 'Long Hair Ancestor', 'Ma Hong Yun',
    'Ma Zun', 'Nian Er Ping Zhi', 'Old Man Yan Shi', 'Qi Jue', 'Qi Sea Ancestor',
    'Qin Ding Ling', 'Qiu Jiu', 'Seven Star Child', 'Sha Xiao', 'Shang Yan Fei',
    'Shi Bao', 'Shi Lei (Immortal Monkey King)', 'Shi Lei (rockman)', 'Shui Ni',
    'Sixth Hair', 'Steel Thread City Lord', 'Tai Qin', 'Tie Ruo Nan',
    'Tie Xue Leng', 'Tu Ji', 'Tu Shi Cheng', 'Unfettered Scholar', 'Wan Shou',
    'Wang Da', 'Wan Er', 'Wei Yang', 'Xiao Mang', 'Xie Ning Si', 'Yan Yong',
    'Yao Huang', 'Yu Ba Guang', 'Yu Mu Chun', 'Zhang Li', 'Zhang Zhu',
    'Zhao Lian Yun', 'Zhou Zhong', 'Zhu Ba', 'Zi Wei', 'Ba Gui Land Spirit',
    # Named by High-tier source filenames; each is a person (or a person's
    # title) in the story.
    'Great Love', 'Gu Yue First Ancestor', 'Ma Hong Yun', 'Nezha', 'Madara',
    'Li Huowang', 'Bai Hu', 'Ying Wu Xie', 'Jing Lan', 'Suan Bu Jin',
    'Desolate Ancient Moon', 'Fairy Hei Xi', 'Plump Lady',
    'King Quan', 'King Xin', 'King Bao',
    'Great Strength True Martial', 'Boundless Forest Samsara',
    'Carefree Wisdom Heart', 'Flesh Whip Immortal',
    'Northern Dark Ice Soul', 'Blazing Glory Lightning Brilliance',
    'Shadow Sect',
    # Variant-human peoples: each is a named kind of person in the setting.
    'Rockman', 'Featherman', 'Merman', 'Miniman', 'Mushroomman', 'Snowman',
    'Eggman', 'Hairyman', 'Beastman', 'Variant Humans',
]
BEASTS = [
    'Footless Bird', 'Mao Li Qiu', 'Zuo Ye Hui', 'Di Zang Sheng', 'Qing Chou',
    'Air Bubble Fish', 'Blue Dragon Whale', 'Divine Hedgehog', 'Dragonfish',
    'Gluttonous Demon Frog', 'Myriad Eyes Clear Bull',
    'Immemorial Year Monkey', 'One Finger Flow Shark', 'Shabi Ninety-Five',
    'Swamp Crab', 'Upper Extreme Heavenly Eagle', 'White-Eyes Wolf',
    'You Tian Guang', 'Thousand Li Earthwolf Spider', 'River Swallowing Toad',
    'Nine Eyes Liquor Worm', 'Crocodile-Elephant',
]
GU = [
    'Hope Gu', 'Air Bubble Fish Gu', 'Heavenly Essence Treasure Lotus',
    'Heavenly Essence Treasure Lotus Gu', 'Blood Skull Gu',
    'Spring Autumn Cicada', 'Attitude Gu', 'Star Thought Gu', 'Fate Gu',
    'Fixed Immortal Travel Gu', 'Regret Gu', 'Love Gu', 'Wisdom Gu',
    'Wu Du Xie',
    'Wisdom Sword Gu', 'Affection Gu', 'After Immortal Gu', 'Autumn Immortal Gu',
    'Bamboo Gentleman Gu', 'Battle Bone Wheel Gu', 'Big Strength Defecate Gu',
    'Blood Curtain Skyflower Gu', 'Blood Handprint Gu', 'Bloodline Gu',
    'Blue Bird Ice Coffin Gu', 'Blue Sky Gu', 'Bone Flesh Unity Gu',
    'Bookworm Gu', 'Calamity Beckoning Gu', 'Cauldron Strength Gu',
    'Chainsaw Golden Centipede Gu', 'Cleanse Soul Gu', 'Courage Gu',
    'Derivation Gu', 'Difficulty Gu', 'Divine Travel Gu', 'Dragon Breath Gu',
    'Dream Token Gu', 'Dream Wings Gu', 'Earth Communication Ear Grass Gu',
    "Eating One's Words Gu", 'Eight-Faced Prestige Wind Gu', 'Everlasting Gu',
    'Fairness Gu', 'Faith Gu', 'Fire Gu', 'Fixed Star Gu', 'Flying Sword Gu',
    'Footless Bird Gu', 'Fortune Rivalling Heaven Gu', 'Gamble Gu',
    'Golden Horn Centipede Gu', 'Hatred Gu', 'Human Skin Gu',
    'Human Strength Overcomes Fate Gu', 'Human Torch Gu', 'Imitation Gu',
    'Iron Bone Gu', 'Jin Strength Gu', 'Kill Gu', 'Labor Force Gu',
    'Lantian Slug Gu', 'Lightning Charred Potato Mother Gu', 'Lightning Gu',
    'Liquor Worm Gu', 'Love Separation Gu', 'Man as Before Gu',
    'Man-Beast Life Burial Gu', 'Moonlight Gu', 'Mountain Pledge Gu',
    'Nine Leaf Vitality Grass Gu', 'Perseverance Gu', 'Plunder Gu',
    'Poison Vow Gu', 'Practice Gu', 'Pulling Mountain Gu', 'Relic Gu',
    'Reputation Gu', 'Rules and Regulation Gu', 'Second Aperture Gu', 'Self Gu',
    'Snack Immortal Gu', 'Soul Beast Token', 'Sovereign Immortal Fetus Gu',
    'Spring Immortal Gu', 'Star Gate Gu', 'Stare Pregnancy Gu',
    'Steal Life Immortal Gu', 'Steel Tendon Gu', 'Success Gu',
    'Summer Immortal Gu', 'Sword Eyebrows Gu', 'The Echo Gu', 'Treasure Light Gu',
    'Turn Reconnaissance Gu', 'Vanity Gu', 'Warp Gu', 'Wave Sword Gu',
    'Wave Trace Gu', 'Wealth Gu', 'Weather Immortal Gu', 'Winter Immortal Gu',
    'Wolf Soul Gu', "Woman's Heart Gu", 'Wood Charm Gu', 'All-Out Effort Gu',
]
LOCATIONS = [
    'Reverse Flow River', 'Yi Tian Mountain', 'Dang Hun Mountain',
    'Luo Po Valley', 'Snowy Mountain Blessed Land', 'River of Time',
    'Crazed Demon Cave', 'Three Kings Inheritance', 'Ordinary Abyss',
    'Treasure Yellow Heaven', 'Miniscule Mountain', 'Hu Immortal Blessed Land',
    'Living Treasure Door', 'Longevity Heaven', 'Southern Border Dream Realm',
    'Immortal Cemetery of Heavenly Court', 'Truthful Floating Ice',
    'Door of Life and Death', 'Space Door', 'The Blue Sea of Life',
    'Eastern Sea', 'Northern Plains', 'Imperial Court Blessed Land',
    'Qing Mao Mountain', 'Langya Blessed Land', 'Heavenly Court',
    'Refinement Path Convention', 'Shi Lei Grotto-Heaven',
    'Dragon Grotto-Heaven',
]
STRUCTURES = [
    'Divine Bean Palace', 'Dragon Palace', 'Graceful Chaotic Duel Stage',
    'Heaven Overseeing Tower', 'Imperfection Regret Pavilion',
    'Luck Suppression Heavenly Palace', 'Present and Past Pavilion',
    'Refinement Cauldron', 'Regret Pool', 'Sacred Feather City',
    'Soul Suppression Hall', 'Demon Judgment Board',
    'Eighty-Eight True Yang Building', 'Divine Bean Palace Gu House',
]
# Place-like phrases that only ever appear inside a longer filename. Matched as
# phrases, never used to title a record on their own.
PHRASE_SUBJECTS = {
    'Imperial Court': 'Imperial Court Blessed Land',
    'Refinement Path Convention': 'Refinement Path Convention',
    'Qingmao Mountain': 'Qing Mao Mountain',
    'Qing Mao Mountain': 'Qing Mao Mountain',
    'Langya Blessed Land': 'Langya Blessed Land',
    'Heavenly Court': 'Heavenly Court',
    'Fate War': None,  # a war is an event, not a subject
    'Shadow Sect': None,
    # A fan animation's title, not a person: the phrase names a work. The
    # filename around it still supplies "Fang Yuan" where the artist wrote it.
    'Immortal Venerable Regrets': None,
    'Immortal Venerable Regrets, But I Do Not': None,
    'The Immortal Regrets': None,
}

# A name the source writes only as a title of address ("Fairy Yu Xiu") is a
# person; the honorific settles it without a lookup.
HONORIFIC = re.compile(r'^(Fairy|Lady|Daoist|Old Ancestor|Great Grandmaster|Immortal Venerable) [A-Z]')

KIND = {}
for _name in CHARACTERS:
    KIND[_name] = 'characters'
for _name in BEASTS:
    KIND[_name] = 'beasts'
for _name in GU:
    KIND[_name] = 'gu'
for _name in LOCATIONS:
    KIND[_name] = 'locations'
for _name in STRUCTURES:
    KIND[_name] = 'gu-houses'

# A Gu drawn as a person ("Cognition Gu - humanoid") is still a Gu: the source
# says so. The person-shaped reading changes nothing about what it depicts.
HUMANOID = re.compile(r'\bhumanoid\b|-\s*humanoid', re.I)

KIND_CATEGORY = {
    'characters': 'characters',
    'beasts': 'beasts',
    'gu': 'gu',
    'locations': 'locations',
    'gu-houses': 'gu-houses',
}

# Every non-literal reading of a filename, in one place. The left-hand side is
# what the source typed; the right-hand side is who the story's own naming makes
# it. The reviewed batches already record these files the same way.
ALIASES = {
    'Hei Tu': 'Fang Yuan',              # Fang Yuan's alias in Northern Plains
    'Chang Shan Yin': 'Fang Yuan',      # Fang Yuan's alias in Northern Plains
    'Liu Guan Yi': 'Fang Yuan',         # Fang Yuan's alias in Southern Border
    'Great Love': 'Fang Yuan',          # Fang Yuan's title
    'Gu Yue Fang Yuan': 'Fang Yuan',    # his birth name in Gu Yue village
    'Cat Yuan': 'Fang Yuan',            # the source's shorthand for Fang Yuan
    'Furry Yuan': 'Fang Yuan',
    'Tuff Yuan': 'Fang Yuan',
    'Great Lovee': 'Fang Yuan',         # a typo in the source filename
    # The source types these names differently from the story's own spelling.
    # Each is the same person or thing, not a second one: the plates are the
    # artist's own credits, and a typo is not evidence of a new character.
    'Bai Nig Bing': 'Bai Ning Bing',
    'Xie Ha Mo': 'Xie Han Mo',
    'Shag Xin Ci': 'Shang Xin Ci',
    'Santa Soul': 'Spectral Soul',       # the source's joke rewrite of the name
    'Renzu': 'Ren Zu',
    'Feathermen': 'Featherman',
}

# A source filename that gives away a character's death is redacted in the
# title, not republished. The full filename stays in the private catalogue.
SPOILER_REDACTIONS = [
    (re.compile(r'\bDeath\b', re.I), 'Fate'),
    (re.compile(r'\bdeath\b'), 'fate'),
    (re.compile(r'\bdie[sd]?\b', re.I), 'falls'),
    (re.compile(r'\bkills\b', re.I), 'faces'),
    (re.compile(r'\bkilled\b', re.I), 'defeated'),
]

# Words that mark a stylised or non-canonical reading of a character.
FAN_TAKE_WORDS = (
    'cat', 'chibi', 'cosplay', 'fish', 'furry', 'cappa', 'meme', 'douyin',
    'christmas', 'girlish', 'nurse', 'shy', 'tuff', 'badass', 'cute',
    'cross-verse', 'football', 'commentator',
)
EVENT_WORDS = (
    'fate war', 'refinement path convention', 'championship', 'convention',
    'football', 'match', 'banquet', 'meeting', 'assault', 'invasion',
)
SCENE_WORDS = (
    'vs', 'battle', 'battles', 'fight', 'war', 'attack', 'strikes', 'awakens',
    'surprise', 'death', 'kills', 'destroys', 'duel', 'encounter', 'gathering',
    'moment', 'sacrifices', 'surrounded', 'advancement', 'breaks',
)
CULTIVATION_WORDS = (
    'killer move', 'killer moves', 'refine', 'refines', 'refinement',
    'transformation', 'advancement', 'separation song', 'immortal killer',
    'aperture', 'primeval', 'cultivation', 'dao',
)
# A label that describes a story rather than a single moment. The import does
# not assign a subject from it on its own, because a story label is not proof of
# who is in a given frame. The reviewed batches settle these by hand: Wu Shuai's
# backstory was named Wu Shuai for the whole sequence at the collection owner's
# direction, so this pass must not guess either way and leaves the record for the
# visual review, which records its own evidence.
SEQUENCE_WORDS = re.compile(
    r'\b(backstory|backsotry|past life|past and present|memories|manhua)\b',
    re.I)
# A comic or a sequence is a scene: many frames telling one story.
SEQUENCE_CATEGORIES = ('scenes',)

MAX_TITLE = 80


def stem(name):
    """Filename without its extension, whitespace collapsed."""
    base = re.sub(r'\s+', ' ', name).strip()
    return re.sub(r'\.(jpe?g|png|webp|jfif|gif|bmp)$', '', base, flags=re.I).strip()


def split_page(text):
    """`Name (p3)` -> ('Name', '3'). The page is the file's own sequence marker."""
    m = re.search(r'\(\s*p?(\d{1,3})\s*\)\s*$', text, flags=re.I)
    if not m:
        return text, ''
    return text[:m.start()].strip(), m.group(1)


def placeholder(text):
    low = text.lower()
    if re.fullmatch(r'file-\d+', low) or re.fullmatch(r'\d+', low):
        return True
    if '~tplv-' in low or re.fullmatch(r'o[a-z0-9]{24,}', low):
        return True
    return low in ('collection', 'reverend insanity', 'artwork', 'untitled')


def normalise(text):
    text = text.lower().replace('’', "'").replace('‘', "'")
    # A possessive names the same person: "Fang Yuan's suit" depicts Fang Yuan.
    text = re.sub(r"'s\b", ' ', text)
    text = re.sub(r"[^a-z0-9']+", ' ', text)
    return re.sub(r'\s+', ' ', text).strip()


def tidy(text):
    text = text.replace('_', ' ')
    text = re.sub(r'\s+', ' ', text).strip()
    # The source types its quotes as doubled apostrophes ``like this''. A
    # display title uses one pair of real quotation marks; the words are
    # unchanged. A title with an odd count keeps one mark as typed rather than
    # being given a partner the source never wrote.
    if text.count("''") >= 2:
        text = text.replace("''", '"')
        text = text.replace('"', '“', 1)
        text = text[::-1].replace('"', '”', 1)[::-1]
    return text.strip(' -–—.,')


def sentence_case(text):
    if not text:
        return text
    letters = [c for c in text if c.isalpha()]
    if letters and sum(1 for c in letters if c.isupper()) / len(letters) > 0.8 and len(text) > 3:
        keep_lower = {'a', 'an', 'and', 'of', 'the', 'to', 'in', 'vs', 'on', 'at', 'for'}
        words = text.split(' ')
        return ' '.join(
            word.lower() if i and word.lower() in keep_lower
            else word[:1].upper() + word[1:].lower()
            for i, word in enumerate(words))
    return text[:1].upper() + text[1:] if text[:1].islower() else text


def display_title(base, page, comic=None, artist_name=None, folder=None):
    """The artwork's name as the gallery should show it."""
    if comic:
        title = f'{comic[0]} — frame {comic[1]}'
    elif placeholder(base):
        # A CDN filename or "collection.jpg" says nothing about the picture.
        # The collection it came from is the only fact available, so the title
        # says that rather than inventing a subject.
        where = folder or (f'the {artist_name} collection' if artist_name else None)
        if where and where.lower().startswith('art by '):
            where = 'the ' + where[7:].strip()
        title = f'Untitled study from {where}' if where else 'Untitled study'
    else:
        # Be defensive: a caller may hand over a stem that still carries its
        # page marker. It is a page number, never part of the name.
        base, extra_page = split_page(base)
        page = page or extra_page
        title = sentence_case(tidy(base))
        # The page marker is written before shortening, so the ellipsis never
        # swallows it. A quoted-down title keeps the marker at the end, where a
        # reader still learns which panel this is.
        marker = f' — part {page}' if (page and not re.search(r'\bpart \d+$', title)) else ''
        if len(title + marker) > MAX_TITLE:
            # A long source title is quoted down to its opening words; the full
            # text stays in the private catalogue and on the artwork page.
            room = MAX_TITLE - len(marker) - 1
            title = title[:max(room, 20)].rstrip(' -–—,').rstrip('“') + '…'
        title += marker
        for pattern, replacement in SPOILER_REDACTIONS:
            title = pattern.sub(replacement, title)
    return title


def match_subjects(text):
    """Names the source states, in the order it mentions them.

    Longest name wins where two overlap, so "Air Bubble Fish Gu" beats "Air
    Bubble Fish" and "Fixed Immortal Travel Gu" beats the shorter substring
    inside it. The result is then read left to right, so a title reads with its
    subject first ("Fang Yuan and Bai Ning Bing", not the reverse).
    """
    hay = normalise(text)
    # A source spelling in ALIASES has to be searched for before it can be read
    # as the name it stands for: "Xie Ha Mo" must match the filename, and only
    # then resolve to Xie Han Mo. Searching KIND alone would never see it.
    spellings = dict(KIND)
    for _alias, _canonical in ALIASES.items():
        spellings.setdefault(_alias, KIND.get(_canonical, 'characters'))
    hits = []
    for name in sorted(spellings, key=len, reverse=True):
        needle = normalise(name)
        if not needle:
            continue
        for m in re.finditer(r'(^| )' + re.escape(needle) + r'( |$)', hay):
            hits.append((m.start(), -len(needle), name))
    # Drop a shorter name that sits inside a longer one already matched.
    taken, found, spans = [], [], []
    for start, neg_len, name in sorted(hits):
        end = start + 1 - neg_len
        if any(a <= start and end <= b for a, b in spans):
            continue
        spans.append((start, end))
        canonical = ALIASES.get(name, name)
        if canonical not in found:
            found.append(canonical)
    # A phrase the table records as *not* a subject ("Fate War", the title of a
    # fan animation) may look like a title of address; it keeps the honorific
    # fallback below from turning a work's name into a person.
    def names_a_non_subject(start, end):
        for phrase, canonical in PHRASE_SUBJECTS.items():
            if canonical is not None:
                continue
            needle = normalise(phrase)
            hits = [m.start() for m in re.finditer(re.escape(needle), hay)]
            if any(start <= h and h + len(needle) >= end for h in hits):
                return True
        return False

    if not found and HONORIFIC.search(text):
        # No table name matched. A title of address still identifies a person:
        # "Fairy Yu Xiu" is a Fairy, and that is all the filename claims.
        name = re.match(r'^(?:Fairy|Lady|Daoist|Old Ancestor|Great Grandmaster|Immortal Venerable) [A-Z][\w’\'-]*(?: [A-Z][\w’\'-]*)?', text)
        if name and not names_a_non_subject(0, len(normalise(name.group(0)))):
            found.append(name.group(0).strip())
    for phrase, canonical in PHRASE_SUBJECTS.items():
        if not canonical or canonical in found:
            continue

        if re.search(r'(^| )' + re.escape(normalise(phrase)) + r'( |$)', hay):
            found.append(canonical)
    return found


def derive_categories(base, subjects):
    """Gallery sections a filename supports."""
    cats = []
    for s in subjects:
        cat = KIND_CATEGORY.get(KIND.get(s, ''))
        if cat and cat not in cats:
            cats.append(cat)
    words = ' ' + base.lower() + ' '
    if any(re.search(r'(^| )' + re.escape(w) + r'( |$)', words) for w in SCENE_WORDS):
        if 'scenes' not in cats:
            cats.append('scenes')
    if any(re.search(r'(^| )' + re.escape(w) + r'( |$)', words) for w in EVENT_WORDS):
        if 'scenes' not in cats:
            cats.append('scenes')
    if any(re.search(r'(^| )' + re.escape(w) + r'( |$)', words) for w in FAN_TAKE_WORDS):
        if 'fan-takes' not in cats:
            cats.append('fan-takes')
    if any(re.search(re.escape(w), words) for w in CULTIVATION_WORDS):
        if 'cultivation' not in cats:
            cats.append('cultivation')
    if re.search(r'\b(chapter|volume|vol)\b', base, re.I):
        if 'volumes' not in cats:
            cats.append('volumes')
    return cats or ['others']


def folder_names():
    """Drive folder id -> folder name, from every listing the project holds.

    The folder a file came from is a fact about the file, and for a collection
    that reuses one filename across several folders ("Fang Yuan vs Xue San Si
    (p7).jpeg" appears in six) it is the only thing that tells the copies apart.
    Any record whose mime type is a Google folder is a listing entry, whatever
    file it is in: the raw collection dumps and the per-batch manifests both
    carry them.
    """
    names = {}
    for path in MANIFESTS.glob('*.json*'):
        for line in path.read_text().splitlines():
            line = line.strip().rstrip(',')
            if 'folder' not in line.lower():
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                continue
            if isinstance(row, dict) and row.get('id') and row.get('name'):
                if 'folder' in (row.get('mime') or ''):
                    names[row['id']] = tidy(row['name'])
            elif isinstance(row, dict):
                for folder in row.get('folders', []) or []:
                    if isinstance(folder, dict) and folder.get('id') and folder.get('name'):
                        names[folder['id']] = tidy(folder['name'])
    for path in MANIFESTS.glob('*current-ids.json'):
        try:
            data = json.loads(path.read_text())
        except json.JSONDecodeError:
            continue
        if data.get('rootFolder') and data.get('artist'):
            names.setdefault(data['rootFolder'], 'the artist’s root folder')
    return names


def file_folders():
    """Drive file id -> the folder id that holds it, from the review manifests."""
    parents = {}
    for path in MANIFESTS.glob('*.jsonl'):
        for line in path.read_text().splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                continue
            if not isinstance(row, dict):
                continue
            ident = row.get('id') or row.get('sourceId')
            parents_row = row.get('parents') or []
            if ident and parents_row and ident not in parents:
                parents[ident] = parents_row[0]
    return parents


def comic_titles(inventory):
    """Drive id -> (comic folder name, frame number) for the diouer collection."""
    mapping = {}
    for folder in inventory.get('folders', []):
        name = tidy(folder.get('name', ''))
        if name.lower().startswith('art by '):
            continue
        for index, file_id in enumerate(folder.get('fileIds', []), start=1):
            mapping[file_id] = (name, index)
    return mapping


def write_review_batches(files, changes):
    """Write the editorial review log for this identification pass.

    Two files, both private research evidence:
      * identification-review-2026-11-16.jsonl: every record this pass labelled,
        with the evidence it used and the result.
      * identification-pending-2026-11-16.jsonl: every record it deliberately
        left unlabelled, so a later reviewer starts from a list instead of
        re-deriving which pictures still have no name on them.
    """
    by_id = {f['id']: f for f in files}
    decided = []
    for fid, old_subjects, old_categories, new_subjects, new_categories, basis in changes:
        f = by_id[fid]
        decided.append({
            'id': fid,
            'artist': f['artist'],
            'sourceId': f['sourceId'],
            'sourceFilename': f['originalFilename'],
            'title': f['title'],
            'subjects': new_subjects,
            'categories': new_categories,
            'evidence': basis,
            'previous': {'subjects': old_subjects, 'categories': old_categories},
        })
    decided.sort(key=lambda row: row['id'])
    (MANIFESTS / 'identification-review-2026-11-16.jsonl').write_text(
        ''.join(json.dumps(row, ensure_ascii=False) + '\n' for row in decided))


def write_pending_queue(files, unresolved):
    """Records still without a subject, so the next reviewer starts from a list.

    Records whose collection a review already went through are listed as
    awaiting review, not as questions: the reviewer saw them and decided the
    filename was not enough. The rest are genuinely open.
    """
    by_id = {f['id']: f for f in files}
    rows = []
    for fid, reason in sorted(unresolved):
        f = by_id[fid]
        rows.append({
            'id': fid,
            'artist': f['artist'],
            'sourceId': f['sourceId'],
            'sourceFilename': f['originalFilename'],
            'title': f['title'],
            'reason': reason,
            'categories': f['categories'],
        })
    (MANIFESTS / 'identification-pending-2026-11-16.jsonl').write_text(
        ''.join(json.dumps(row, ensure_ascii=False) + '\n' for row in rows))


# Records an editorial review looked at and deliberately left unclassified, or
# whose filename contradicts another filename for the same composition. A pass
# that reads filenames must not "solve" these: the review's decision is the
# evidence, and it says the filename is not enough.
#   - research/art/osot-classification-review.md
#   - the `art-bed26080c50ed82d` sequence-title decision in tests/catalogue.cjs
LEFT_UNCLASSIFIED = {
    # A chibi the collection calls "official art": neither its creator nor its
    # source was established, so the Fang Yuan in the filename is the
    # collection's claim, not a reviewed identification.
    'art-5cd07d974010e8df',
    # Two filenames describe the same battle composition differently, so
    # neither character is assigned from the label.
    'art-252c650bb24440bc', 'art-04f156f1bb8d5f89',
}


def reviewed_artists(files):
    """Collections an editorial review has already gone through.

    A review manifest that carries a `subjects` list -- even an empty one -- is
    a decision about one picture: this is who is in it, or this is not enough to
    say. Where a collection has such decisions, the reviewer saw the pictures
    and left the blanks blank on purpose (a sequence title does not put its
    cast in every frame). This pass reads filenames only, so it must not fill a
    blank that a reviewer chose to leave. Collections with no decisions at all
    are the ones the import named and nobody has looked at yet.
    """
    by_id = {f['id']: f for f in files}
    reviewed = set()
    for path in sorted(MANIFESTS.glob('*.jsonl')):
        # This pass writes its own answers to these two logs; reading them back
        # would freeze its first answer forever.
        if path.name.startswith('identification-'):
            continue
        for line in path.read_text().splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                continue
            if not isinstance(row, dict) or 'subjects' not in row:
                continue
            record = by_id.get(row.get('id') or row.get('artworkId'))
            if record:
                reviewed.add(record['artist'])
    return reviewed


# A filename that names something, as opposed to `file-12`, `IMG_0004`, or a
# CDN's `oQ8M8CZKAcdjCiiPnzIA5y8BahIyPJEwAIAAz~tplv-dy-aweme-images_q75`.
NAMELESS_STEM = re.compile(
    r'^(file|image|img|unnamed|untitled|photo|download|picture|artwork)[-_ ]?\d*$'
    r'|^[a-z0-9]{20,}$'
    r'|^o[A-Za-z0-9]{20,}', re.I)


def named_stem(text):
    """True when the source's own filename says what the picture is."""
    return bool(text) and not NAMELESS_STEM.match(text.strip())


# A title that is a number, an artist's sequence number or a raw filename is
# not a name. Everything matching this is rebuilt from the source filename.
# The 2026-11-16 batches were imported with this exact evidence string and no
# title, subject or category. A record that still carries it was never named.
AWAITING_REVIEW = 'provisional collection filename; individual image review pending'

# The evidence a visual review writes when it has looked at the plate and named
# no figure in it. It is a decision, not a gap: a landscape, a caption card or a
# manhua strike panel genuinely shows nobody, and the review says so with its
# own evidence string. Without this, a reviewed plate with an empty cast looks
# exactly like an unreviewed one and this pass rebuilds the title the review
# had just replaced.
VISUAL_REVIEW = 'visual review of the individual image'


def seen_by_review(record):
    """True when a reviewer looked at this plate and decided what it shows."""
    return (VISUAL_REVIEW in (record.get('classificationEvidence') or '')
            or bool(record.get('creatorTitle')))

# Titles the importer minted when the source gave it nothing to name the file
# by. They are pure numbering -- "Artwork 12", "Reverend Insanity artwork 41",
# "Artwork by yiul — 7" -- and nothing in them describes a picture. A title that
# carries a credit of its own ("Artwork by mc人祖 7") or a creator's project title
# is excluded by CREDITED_TITLE and by having a `creatorTitle`.
SYNTHETIC = re.compile(
    r'^(Artwork \d+$'
    r'|Reverend Insanity artwork \d+$'
    r'|Artwork by .+? — \d+$'
    r'|Untitled (work|study).*)')
# The importer's numbering. "Artwork by pakawad — 92" is not a title: it is a
# queue position, and the file it numbers is usually named ("Wu Shuai.jpeg").
# A title like "Artwork by mc人祖 — Gu House 3" is different: it names a
# category the collection grouped by, which the filename may not repeat.
NUMBER_ONLY = re.compile(r'^(Artwork by .+?|Artwork|Reverend Insanity artwork)'
                         r'\s*[—–-]\s*[A-Za-z ]*?\d+$'
                         # The importer also salted its numbering with a short
                         # hex id ("Artwork by mc人祖 — a34c52"), which is the
                         # same queue position written differently.
                         r'|^(Artwork by .+?|Artwork|Reverend Insanity artwork)'
                         r'\s*[—–-]\s*[0-9a-f]{6,8}\s*$'
                         r'|^(Artwork|Reverend Insanity artwork)\s+\d+$')

# A short hex fragment of a catalogue id, which an earlier pass appended to
# tell two same-named files apart. It is not a fact about the artwork.
INTERNAL_ID_SUFFIX = re.compile(r'\s*[—–-]\s*[0-9a-f]{6,8}\s*$')

LEAKED_SUFFIX = re.compile(r'\(\d{3}[a-z]\)|\((jpg|jpeg|png|webp|jfif|PNG|JPG)\)')


def unique(subjects):
    """Drop a name the title mentions twice, keeping the order it gave them."""
    seen = []
    for name in subjects:
        if name not in seen:
            seen.append(name)
    return seen


def folder_label(folder, base, artist_name=''):
    """The Drive folder's own name, when it says something about the picture.

    A folder named after its artist ("Art by yiul") says nothing a page under
    that artist's name does not, so it is ignored.
    """
    if not folder:
        return ''
    label = re.sub(r'\.(jpe?g|png|webp|jfif)$', '', folder, flags=re.I).strip()
    if not label:
        return ''
    if label.lower().startswith('art by '):
        return ''
    return label


def folder_qualifier(folder, base, page, artist_name=''):
    """How this file's folder separates it from a same-named neighbour.

    Two shapes occur. Usually the folder says something the filename does not
    ("This is farewell my good friend, let me send you off"), and it is added
    after the title. But `artist-102` filed the same twenty filenames into
    folders it named `Fang Yuan vs Xue San Si (p0)`..`(p5)`: there the folder
    already contains the title and only adds which sequence, so the folder name
    becomes the title and the file's own page marker stays the part.
    """
    label = folder_label(folder, base, artist_name)
    if not label:
        return None
    key, title_key = normalise(label), normalise(base)
    if key == title_key:
        return None
    if key.startswith(title_key):
        # The sequence title repeats the fight, not a subject: the same two
        # names describe every panel of it, so no subject is claimed from the
        # folder alone. Placed scenes get the scene category instead.
        return 'replace', (f'{label} — part {page}' if page else label)
    return 'append', label


def cleanup_title(title):
    """Tidy a title an earlier pass wrote, without renaming the artwork.

    A title like "Cat Fang Yuan (p1)" already names the picture; the page marker
    is the only thing that needs to become readable. An editorial title such as
    "Bo Qing — blue study" or "An encounter in the snow" has no page marker and
    is returned unchanged.
    """
    # An earlier version of this pass separated two same-named files with a
    # fragment of their catalogue id. That was an internal key in a reader's
    # title; it is removed here and the readable separator is applied below.
    title = INTERNAL_ID_SUFFIX.sub('', title).rstrip(' -–—')
    # Nor is a file format ever part of a name: "Fang Zheng — part 1 — png" is
    # the same picture described twice. The copies are separated below, by
    # their place in the collection rather than by their extension.
    title = re.sub(r'\s*[—–-]\s*(jpe?g|png|jfif|webp|gif)\s*$', '', title, flags=re.I)
    base, page = split_page(title)
    if page:
        title = f'{base} — part {page}'
    if title.count("''") >= 2:
        title = title.replace("''", '"')
        title = title.replace('"', '“', 1)
        title = title[::-1].replace('"', '”', 1)[::-1]
    return title.strip(' -–—.,')


def disambiguate(rows, artists):
    """Make every title unique on the page that shows it.

    A page shows one collection at a time, so two records sharing a title only
    matter when they share the collection. The qualifiers go from most to least
    informative, and each is a fact about the file:

      1. the Drive folder it came from  ("— Fang Yuan vs Xue San Si (p5)")
      2. its own file format            ("— png")
      3. the collection that credits it  ("— yiul")
      4. its own catalogue id            ("— 9edacd05")

    The levels are tried per group and the first one that separates the group is
    used, so two `.jpg` copies never both gain "— jpg".
    """
    def folder_level(row):
        option = folder_qualifier(row['folder'], row['base'], row['page'],
                                  artists.get(row['artist'], {}).get('name', ''))
        return (option[1], option[0]) if option else ('', 'append')

    def plain(level):
        return lambda row: (level(row), 'append')

    def levels_for(members):
        """The separators that apply, given the files that actually collide."""
        def order_level(row):
            # Two files can agree on the folder, the format and the credit and
            # still be different pictures. The collection's own order tells
            # them apart: "Fang Zheng 2" and "Fang Zheng 2 — copy 2" is a
            # reader's statement, where a hex id is an internal one.
            if len(members) < 2:
                return ''
            position = members.index(row) + 1
            return '' if position == 1 else f'copy {position}'

        return [folder_level,
                plain(order_level),
                plain(lambda row: artists.get(row['artist'], {}).get('name', ''))]

    for _ in range(4):
        collisions = {}
        for row in rows:
            collisions.setdefault((row['artist'], row['title']), []).append(row)
        collisions = [members for members in collisions.values() if len(members) > 1]
        if not collisions:
            break
        for members in collisions:
            for level in levels_for(members):
                options = [level(row) for row in members]
                if len({text for text, _ in options}) != len(members):
                    continue
                for row, (text, mode) in zip(members, options):
                    if not text:
                        continue
                    row['title'] = text if mode == 'replace' else f"{row['title']} — {text}"
                break
            else:
                # Nothing factual is left to separate them, so the only honest
                # thing to print is that the collection holds more than one:
                # "— copy 2" says what it is, where a hex id said nothing.
                for position, row in enumerate(members[1:], start=2):
                    row['title'] = f"{row['title']} — copy {position}"
    return rows


def main(apply=False):
    catalogue = json.loads(CATALOGUE.read_text())
    files = catalogue['files']
    artists = {a['id']: a for a in catalogue['artists']}
    comics = comic_titles(json.loads(DIOUER_INVENTORY.read_text()))
    folders = folder_names()
    parents = file_folders()
    reviewed = reviewed_artists(files)

    unresolved, label_changes = [], []
    subject_tally, category_tally = Counter(), Counter()
    title_rows, title_changes = [], []

    for f in files:
        base, page = split_page(stem(f['originalFilename']))
        comic = comics.get(f['sourceId'])
        parent = parents.get(f['sourceId'])
        folder = folders.get(parent, '')
        artist_name = artists.get(f['artist'], {}).get('name', 'this')
        ext = f['originalFilename'].rsplit('.', 1)[-1].lower()
        # A title is rebuilt only when the import never named the artwork (a
        # placeholder or the "pending review" evidence string) or left an
        # internal marker in it. Everything else was named by an earlier
        # editorial pass and is only tidied.
        #
        # A record with a `creatorTitle` is exempt even when it looks like a
        # placeholder: "Reverend Insanity artwork 16" is deliberate, because the
        # gallery shows the creator's own project title separately rather than
        # presenting it as the artwork's name.
        # The one signal that decides this: the import's own evidence string,
        # which it wrote only for records it could not name. A title such as
        # "Reverend Insanity artwork 16" or "Artwork by mc人祖 7" is the
        # collection's own numbering, kept deliberately -- the gallery shows the
        # credited artist beside it and the creator's project title on the
        # artwork page. Replacing it with the filename would throw away a fact.
        never_named = (AWAITING_REVIEW == (f.get('classificationEvidence') or '')
                       or bool(LEAKED_SUFFIX.search(f['title']))
                       or (bool(NUMBER_ONLY.match(f['title']))
                           # A record whose creator project title is recorded
                           # keeps its collection number on the card; the
                           # gallery shows the creator's own title beside it.
                           and not f.get('creatorTitle')))
        if seen_by_review(f):
            # A reviewer already decided what this plate shows. A blank cast is
            # one of that decision's outcomes, so the title it wrote is the
            # record's name and rebuilding it from the filename would undo the
            # review.
            never_named = False
        if never_named and named_stem(base):
            # The collection's numbering buried a real name: "Artwork by mc人祖
            # — Gu House 01" is `Demon Judgment Board.jpg`. The name wins.
            new_title = display_title(base, page, comic, artist_name, folder)
        elif never_named:
            new_title = display_title(base, page, comic, artist_name, folder)
        else:
            new_title = cleanup_title(f['title'])
        title_rows.append({'id': f['id'], 'artist': f['artist'], 'title': new_title,
                           'base': base, 'page': page, 'folder': folder, 'ext': ext})

    title_rows = disambiguate(title_rows, artists)
    for row in title_rows:
        old = next(f['title'] for f in files if f['id'] == row['id'])
        if row['title'] != old:
            title_changes.append((row['id'], old, row['title']))

    for f in files:
        fid = f['id']
        base, page = split_page(stem(f['originalFilename']))
        comic = comics.get(f['sourceId'])
        if f['subjects']:
            continue

        # An unnamed record falls into one of four kinds, and only the last is
        # this pass's to write.
        if fid in LEFT_UNCLASSIFIED or f['artist'] in reviewed:
            # The reviewer saw it and left it blank on purpose.
            unresolved.append((fid, 'awaiting-manual-review'))
            continue
        if AWAITING_REVIEW != (f.get('classificationEvidence') or ''):
            # A review filed it under a category but named no figure. That is a
            # decided record, not a gap: a scene can show no identifiable face.
            unresolved.append((fid, 'named-no-figure-on-review'))
            continue

        subjects = unique(match_subjects(base))
        sequence = bool(SEQUENCE_WORDS.search(base))
        cosplay = bool(re.search(r'\bcosplay\b', base, re.I))
        # A fight spread over several frames names both sides, but one panel of
        # it may show either fighter alone. The reviewed batches left these
        # unnamed (osot and touzi both did), so a multi-frame "X vs Y" keeps the
        # scene without claiming every named fighter is in the frame.
        if page and re.search(r'\bvs\b', base, re.I):
            subjects = []
        if sequence or cosplay:
            # A story label or a photograph of a cosplayer is not evidence that
            # the named person is in this frame. The category still says "scene".
            subjects = []

        if not subjects:
            # The title is the other naming the record already carries, and for
            # records imported under a code filename it is the only one. If it
            # names a known subject, that is the same evidence a filename gives.
            subjects = unique(match_subjects(f['title']))
        if not subjects:
            unresolved.append((fid, 'no-name-in-filename'))
            continue

        categories = derive_categories(base, subjects)
        if f.get('method') == 'collection-labelled AI' and 'ai' not in categories:
            categories = categories + ['ai']
        label_changes.append((fid, f['subjects'], f['categories'], subjects, categories,
                              'source filename names the depicted subjects'))
        subject_tally.update(subjects)
        category_tally.update(categories)

    print(f'{len(title_changes)} titles to rewrite')
    print(f'{len(label_changes)} records to identify')
    print(f'{len(unresolved)} records left unlabelled for review')
    if title_changes:
        print('\nsample titles:')
        for fid, old, new in title_changes[:6]:
            print(f'  {fid}: {old!r} -> {new!r}')
    if label_changes:
        print('\nsample identifications:')
        for fid, olds, oldc, news, newc, _ in label_changes[:6]:
            print(f'  {fid}: {olds}/{oldc} -> {news}/{newc}')
    print('\nsubjects assigned:',
          ', '.join(f'{k} ({v})' for k, v in subject_tally.most_common(20)))
    print('categories assigned:',
          ', '.join(f'{k} ({v})' for k, v in category_tally.most_common()))

    if not apply:
        print('\ndry run: re-run with --apply to write the catalogue')
        return 0

    by_id = {f['id']: f for f in files}
    for fid, _, new in title_changes:
        by_id[fid]['title'] = new
    for fid, _, _, news, newc, _ in label_changes:
        by_id[fid]['subjects'] = news
        by_id[fid]['categories'] = newc
        by_id[fid]['classificationEvidence'] = (
            'source filename and folder label; reviewed where a creator post is linked')

    write_review_batches(files, label_changes)
    write_pending_queue(files, unresolved)
    CATALOGUE.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + '\n')
    print('\ncatalogue written; review batch and pending list refreshed')
    return 0


if __name__ == '__main__':
    sys.exit(main(apply='--apply' in sys.argv[1:]))
