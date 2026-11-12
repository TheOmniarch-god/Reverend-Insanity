# Started-artist import audit — work in progress

Snapshot: 2026-11-09. This is an **unfinished audit**, not a claim of exhaustive source or editorial verification. Before this release the live catalogue contained 865 artworks; this release contains 1,327 after the 毛民0906 and mc人祖 imports below. The user authorized publishing the current state despite remaining audit work. Drive listings are snapshots and can change.

## Artists with imported records

| Artist ID | Artist | Catalogue records | Prior inventory status / outstanding audit |
| --- | --- | ---: | --- |
| artist-097 | 轮回画室丶不修 | 67 | The earlier `collection-full.jsonl` lists 36 root images and 31 under 1080p. Its 67 image IDs exactly match the current 67 records. Fresh root and 1080p listings returned 36 and 31 image IDs respectively; all 67 match the catalogue and earlier recorded parents exactly, see `manifest/buxiu-current-ids.json`. The root also has a text file and the 1080p folder; 1080p returned no additional folders. Distinct IDs were retained. |
| artist-099 | mc人祖 | 415; 3 before this release | Fresh recursive listings match all 415 catalogue IDs and the 412 imported parents; see `manifest/mcrenzu-current-partial-ids.json` (the filename predates completion). Editorial review remains incomplete. The root image and every enumerated image under Other, idk, Gu House, Killer Moves, Domains and Beasts have been added or were already present. New sources are in `mcrenzu-{gu-houses,gu-domains,beasts,other,killer-moves,gu-a,gu-b,gu-c,gu-d,gu-e,gu-f}.jsonl` and were checksum verified. All 116 Gu folder sources are represented, including the existing Hope Gu record. All 206 Characters folder sources are imported, reconciled against the catalogue by source ID, checksum-verified and provisionally reviewed. Folder credit and subject labels are provisional. The root image is a screenshot-like portrait and its identity and creator are unverified; it has no subject assigned. |
| artist-101 | OSOT | 172 | Fresh root and eight child listings match all 172 catalogue source IDs and their previously recorded parents. See `manifest/osot-current-ids.json`; no nested folders were returned in the eight children. |
| artist-102 | pakawad | 124 | Fresh root and seven child listings matched all 124 catalogue IDs and 123 import-manifest parents; see `manifest/pakawad-current-ids.json`. The featured record is located in the fresh root listing. Credit and categories still need review. |
| artist-103 | TOUZI | 63 | Fresh root and child listings matched all 63 catalogue IDs and both prior inventory parent sets; see `manifest/touzi-current-ids.json`. Credit and categories still need review. |
| artist-104 | Ullasseu | 109 | Fresh root and two child listings match all 109 catalogue IDs and the earlier per-parent inventory; see `manifest/ullaseu-current-ids.json`. Creator-post attribution remains unverified. |
| artist-108 | 春天 | 79 | Fresh root listing returned exactly 79 images and no folders; image IDs match the catalogue, see `chuntian-current-ids.json`. Thumbnail review added provisional subjects to 51 named images; see `chuntian-editorial-review.jsonl`. |
| artist-112 | 瑞光Pro | 155 | Fresh recursive listings match all 155 catalogue IDs and the earlier per-parent inventory; see `manifest/ruiguang-current-ids.json`. Categories and credit remain provisional. |
| artist-116 | diouer | 92 | Fresh root and three child listings match all 92 catalogue IDs and the earlier per-parent inventory; see `manifest/diouer-current-ids.json`. Categories and credit remain provisional. |
| artist-139 | 毛民0906 (AI) | 51; 1 before this release | Fresh root listing returned 48 WebP images and one Chibi folder; Chibi returned three images and no further folders. All 51 IDs match the catalogue and the 50 import-manifest parents match the new listing; see `manifest/maomin-current-ids.json` and `manifest/maomin-completion.jsonl`. Classification is provisional and folder credit is not independently verified. |

## mc人祖 source hierarchy

Root `129FH0TSf2T1qEYhLTAOFjoNxzvsQvyNh` returned one JPEG and the following eight folders. The earlier draft of this note omitted `vs` from the root ID; the corrected ID was confirmed by enumerating the High tier and then the root. Direct image counts were verified with complete listings; the Gu and Characters folders were additionally checked using image-only ID listings and folder-only queries. They have no child folders. The other six listings contained only the images shown here.

| Source folder | Drive folder ID | Direct images |
| --- | --- | ---: |
| Other | `1eZD8-FJmKWOF_lo5hkORNXaGaRf3itQ5` | 16 |
| idk | `1ziIb0heTFzrcliUMNFISFM2iOVoX3efB` | 5 |
| Gu House | `1l0E4tUD1HqCfeJBcxwr9n1f6cZgHuaL8` | 15 |
| Gu | `1POsymq2H8NoRbX1uS6IHv61OawmxmR1Q` | 116 |
| Killer Moves | `1H2UcwiMhtSU9fNVjPyvo96nVsRvxZiFM` | 25 |
| Characters | `1uNBoXbdKzdERii8ZF9dSAFCYCW7j2Lcx` | 206 |
| Domains | `1dOeeA2_bUd8m07gooYG8amhyGOspYsOp` | 9 |
| Beasts | `1vuHs-uAFTR0JwSltTLXRo6PioIYJoOuV` | 22 |

Total: 414 child images plus one root image. The three original artist records correspond to Hope Gu, Divine Bean Palace and Treasure Yellow Heaven. Another 412 sources have been added on the working branch with checksums and provisional categories. The working artist records now cover all 415 images listed in this mc人祖 snapshot. A fresh recursive comparison now matches all 415 IDs and all 412 recorded import parents; the three pre-existing featured records have their parents established by the fresh listing. Large listings must be paginated with full metadata (ID, name, MIME, size, parent and checksum); ID-only counts do not preserve a complete import manifest.

## Existing-snapshot ID reconciliation

The working catalogue's source IDs were compared to the recorded inventories: TOUZI 63/63, Ullasseu 109/109, 瑞光Pro 155/155 and diouer 92/92, with no missing or extra IDs relative to those stored snapshots. The pakawad root/completion manifests plus its featured sample match all 124 IDs; the 春天 completion manifest plus its featured sample match all 79 IDs. The first six comparisons were against prior snapshots; a subsequent fresh 春天 root listing returned no subfolders and matched all 79 IDs. A fresh recursive OSOT listing matched all 172 catalogue IDs and their earlier recorded parents; the individual IDs are retained in `osot-current-ids.json`.

## Remaining audit work after the authorized release

1. Review mc人祖 and 毛民0906 classifications and creator credits. The 50 new 毛民0906 sources and 412 mc人祖 sources were processed with checksums and provisional classifications; their fresh ID/parent reconciliations do not independently establish creator attribution.
2. Repeat ID-level reconciliation when source folders change; all ten started artists have now been compared with fresh listings, which remain snapshots rather than guarantees of future completeness.
3. Review categories and subject assignments across all started artists, including previously neutral/provisional entries. Use folder names, filenames and visual evidence as leads, not as independent proof of attribution or story placement. Leave unsupported subjects, chapters and volumes unassigned. Preserve folder-credit caveats and the AI tag where applicable.
4. Keep the source and editorial caveats visible when describing the release; do not describe the outstanding audit as complete.

### Latest working-session notes

The next 25 Gu files after Hope Gu, through Perseverance Gu, are imported as `mcrenzu-gu-d.jsonl`; `mcrenzu-gu-next.tsv` retains their source listing. Two files named as Immortal Killer Moves are provisionally categorized as cultivation rather than Gu despite their parent folder. The subsequent 25 entries, Plunder Gu through Success Gu, are imported as `mcrenzu-gu-e.jsonl`, with full listing in `mcrenzu-gu-e-inventory.tsv`; all were matched by size and checksum and checked against the entire catalogue before import. The two transfer errors encountered while downloading the preceding Gu batch nevertheless left complete staged files whose MD5 and size matched Drive; both were processed successfully.

All 16 remaining Gu files, Summer Immortal Gu through Wood Charm Gu, are checksum-verified and imported in `mcrenzu-gu-f.jsonl`; their full metadata listing is `mcrenzu-gu-f-inventory.tsv`.

The first 20 Characters folder files, Ba Gui Land Spirit through Bu Tian Kong, were reconciled globally, checksum-verified, visually reviewed and imported in `mcrenzu-characters-a.jsonl`; metadata is retained in `mcrenzu-characters-a-inventory.tsv`. Identity assignments are provisional; the two physique images have no individual character assigned.

The next 20 Characters sources, Chang Ji You through Fang Yuan [Wu Yi Hai], are in `mcrenzu-characters-b.jsonl` with retained metadata, checksum verification and provisional visual classification.

The next 20 Characters sources, Fang Yuan Little Beast King through Four Great Obscenities, are in `mcrenzu-characters-c.jsonl` with retained metadata, checksum verification and provisional visual classification. Group and unnamed subjects remain unassigned.

The next 20 Characters sources, Ge Yao through Hei Tu, are in `mcrenzu-characters-d.jsonl` with retained metadata, checksum verification and provisional visual classification.

The next 20 Characters sources, Hei Tu through Ma Hong Yun, are in `mcrenzu-characters-e.jsonl` with retained metadata, checksum verification and provisional visual classification.

The next 20 Characters sources, Ma Zun through Qi Jue, are in `mcrenzu-characters-f.jsonl` with retained metadata, checksum verification and provisional visual classification. The physique image has no individual subject assigned.

The next 20 Characters sources, Qi Sea Ancestor through Shang Xin Ci 2, are in `mcrenzu-characters-g.jsonl` with retained metadata and provisional classification. Two same-name Qin Bai Sheng sources have distinct IDs but identical MD5 and bytes; both were downloaded sequentially, compared and retained as in prior inventory policy.

The next 20 Characters sources, Shang Xin Ci through Tai Bai Yun Sheng, are in `mcrenzu-characters-h.jsonl` with retained metadata, checksum verification and provisional visual classification. Two distinct characters named Shi Lei retain their qualifiers.

The next 20 Characters sources, Tai Bai Yun Sheng Imperial Court through Wei Yang, are in `mcrenzu-characters-i.jsonl` with retained metadata, checksum verification and provisional classification. An unnamed son remains unassigned.

The next 20 Characters sources, Wu Du Xiu through Zhan Bu Du, are in `mcrenzu-characters-j.jsonl` with retained metadata, checksum verification and provisional classification.

The final six Characters sources, Zhang Li through Zi Wei, are in `mcrenzu-characters-k.jsonl` with retained metadata and checksum verification. All 206 Characters entries are represented in the working catalogue; this does not complete the other artists or the wider category review.

Pakawad's 17 character-only images and 106 scene-only images were reviewed as thumbnail contact sheets. Fifteen clear named portraits now have provisional subjects recorded in `pakawad-portrait-review.jsonl`, including Fang Yuan under the source aliases Chang Shan Yin and Hei Tu. Verdant Great Sun was left unassigned pending clearer identity evidence; scene/comic pages require individual review rather than assigning every character in a sequence title to every panel. This is not a complete editorial review. The OSOT listing's audit date was not independently recorded; its previously stamped date was removed rather than presenting it as verified.

春天: all 79 thumbnails were inspected. `chuntian-editorial-review.jsonl` records 51 provisional subject assignments and character-category additions where a figure is visibly present. Nonfigurative frames and ambiguous group or cropped panels remain unassigned; categories, creator credit and story placement still require care. The fresh root listing contained only the 79 images and its ID set matched the catalogue; no child folders were returned. A fresh mc人祖 root listing again returned the same eight folders and the same root JPEG, but children have not yet all been freshly reconciled.

Fresh mc人祖 root and six smaller child listings were examined again. Other (16), idk (5), Gu House (15), Killer Moves (25), Domains (9), and Beasts (22) contained only image files and their 92 distinct IDs match the prior per-parent manifests and catalogue, allowing for two earlier featured records whose parent was not stored in those import manifests. The fresh IDs and parents are retained in `mcrenzu-current-partial-ids.json`. Fresh image-only listing for Gu returned 116 IDs, matching all 115 Gu batch imports plus the existing Hope Gu record; the Gu ID set has been added to the partial snapshot. The fresh Characters listing returned 206 image IDs and no folders. All 206 IDs match their import records and recorded parent. Together with the root and other seven children, all 415 IDs match the catalogue and all 412 import-record parents match the current listing. The retained full inventory and import manifests remain the checksum evidence for their original snapshot.

Fresh pakawad root and all seven child listings contain 124 images and no nested folders; each ID matches the catalogue and each of the 123 import-record parents matches the corresponding listing. A featured image is independently located at root. Fresh TOUZI root and its sole child contain 41 and 22 images respectively, no deeper folders; each parent ID set matches the earlier inventory and the combined 63 IDs match the catalogue. These checks establish source membership at the snapshot date, not independent authorship or subject verification.

Fresh Ullasseu (62 + 22 + 25), diouer (15 + 26 + 29 + 22), and 瑞光Pro (100 + 40 + 6 + 9) listings each match their catalogue source IDs and prior per-parent inventories. Ullasseu and diouer have no deeper child folders; 瑞光Pro has one grandchild folder and no deeper children. See the corresponding `*-current-ids.json` snapshots. No fresh source membership check proves creator credit.

Artist-category navigation comparison: Tolkien Gateway's [Ted Nasmith category](https://tolkiengateway.net/wiki/Category:Images_by_Ted_Nasmith) shows actual subcategories ahead of its media list, rather than treating every subject as a subcategory of an artist. The gallery now provides artist-local category filters with counts and a bottom navigation to the full Gallery, artist directory and represented global categories. Counts reflect imported files and classifications are provisional; global links do not pretend the artist category is itself a child of those categories.
