# On-image artist credit audit

This pass is separate from the paused title-name review. It checked existing manual signature notes and source-post duplicate reviews, and used local OCR to sample the lower watermark area of one high-resolution artwork for each of 294 artists represented in the catalogue. A mark is displayed as an **on-image credit**, distinct from the collection-folder or posting-account attribution; it does not independently verify identity, authorship, licence, or permission.

## Separate on-image credits now surfaced

| Visible name on art | Catalogue records | Existing archive/source credit | Evidence |
| --- | --- | --- | --- |
| 怜缚雪 | `art-bcc5575c73bdafe9`, `art-53d7b0cff2b8536b`, `art-e6a165a76e25dd31`, `art-2b20bae274461036`, `art-7a2567b7586f776f`, `art-6415352359db5150` | Mostly folder/post account 為何薄情待我; for the last item the Rednote posting account is credited as source | On-image signature recorded in the checked Rednote post titles and duplicate-audit evidence. The account remains separate. |
| ullaseu | `ordinary-abyss`, `snowy-encounter`, `winter-gathering` | Collection folder label `Ullasseu` | Previous direct visual review recorded the visible signatures and the spelling discrepancy. Both spellings are retained rather than silently changing the folder attribution. |
| BUXIU | `fang-yuan-bai-ning-bing-1` | Collection/studio credit `轮回画室丶不修` | Visible watermark in the artwork. Stored as the exact on-image mark, not asserted as an independently verified alias. |
| 长青 | `art-378754741ab6387d` | Collection-folder credit `长青无为` | Visible red seal reads 长青. Stored separately from the folder label. |

## Already surfaced separately

- `玖醨` on `art-1cdb5539ec3ae807` was already stored as `creatorCredit`, separately from posting account 别再sj我了.
- Existing `燃海`, `琼楼魔尊`, and `瑞光Pro` on-image credits were already represented in `creatorCredit` records.
- Visible TOUZI and OSOT marks in reviewed examples match their current artist credits; no mismatch was found in those samples.

## Scope and cautions

This is a targeted evidence-led pass, not a claim that every image in the 4,920-item catalogue has been OCR- or manually inspected. OCR is only a discovery aid; small, stylized, non-Latin, or off-edge signatures can be missed or misread. No collection artist attribution was replaced by a source uploader or by an unverified signature. New fields preserve the exact mark and its evidence separately.
