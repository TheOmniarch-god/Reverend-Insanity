#!/usr/bin/env python3
"""Keep artwork share-card labels separate from unverified source accounts."""
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location(
    'build_share_cards', ROOT / 'scripts' / 'build-share-cards.py')
share_cards = importlib.util.module_from_spec(spec)
spec.loader.exec_module(share_cards)

cases = [
    ({'id': 'drive-file'}, {'name': 'Collection account', 'folderId': 'folder-1'},
     ('SOURCE FOLDER', 'Collection account')),
    ({'id': 'rednote-file'}, {'name': 'Unknown artist (Rednote post by posting account)'},
     ('POSTING ACCOUNT', 'posting account')),
    ({'id': 'rednote-known-name'}, {'name': '荔枝西瓜蛋',
     'evidence': 'Rednote post account 荔枝西瓜蛋',
     'socials': [{'name': 'Rednote', 'url': 'https://www.rednote.com/user/profile/example'}]},
     ('POSTING ACCOUNT', '荔枝西瓜蛋')),
    ({'id': 'rednote-no-account', 'sourceId': 'https://www.rednote.com/discovery/item/example'},
     {'name': 'Unknown artist'}, ('POSTING ACCOUNT', 'Unidentified Rednote account')),
    ({'id': 'matched-file', 'creatorSource': 'https://creator.example/work'},
     {'name': 'Verified creator'}, ('MATCHED CREATOR SOURCE', 'Verified creator')),
    ({'id': 'signed-file', 'creatorCredit': 'On-image signature'},
     {'name': 'Collection account', 'folderId': 'folder-1'},
     ('ON-IMAGE ARTIST CREDIT', 'On-image signature')),
    # A tier alone is not evidence that an entry came from a Drive folder.
    ({'id': 'other-file'}, {'name': 'Supplied source label', 'tier': 'High'},
     ('SOURCE LABEL', 'Supplied source label')),
    ({'id': 'unknown-file'}, {'name': 'Unknown artist'},
     ('ARTIST NOT IDENTIFIED', 'Unidentified')),
]

for record, artist, expected in cases:
    actual = share_cards.share_card_credit(record, artist)
    assert actual == expected, (record, artist, actual, expected)

print('PASS: share cards separate creator credits from source folders and posting accounts')
