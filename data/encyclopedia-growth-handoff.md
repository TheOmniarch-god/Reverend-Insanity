# Encyclopedia growth: editorial requirements and open work

The owner expects the encyclopedia to grow with the translation, not merely add chapter pages. Every published or corrected chapter must be reviewed for information about characters, Gu, places, objects, cultivation, factions, concepts, legends and other relevant subjects. Even small sourced details matter. Extend existing articles and categories; create and connect missing entries when appropriate. Write in a neutral, professional, detailed encyclopedia style, inspired by Wikipedia, Tolkien Gateway and fandom reference wikis. Cite the translation precisely and avoid invented facts or spoilers beyond the available translation.

When translation text is revised, compare it with the last reviewed version and correct dependent article claims, titles, infoboxes, categories and links. Retain a prior reading only if it is genuinely useful as a clearly attributed historical or contradictory statement, not as a stale fact. The chapter importer currently imports reader prose; it does **not** build or update subject articles. No automated chapter-to-article update or comprehensive coverage is established by this document.

For articles with identifiable matching gallery artwork, add the existing image with accurate artist credit and a gallery link; do not fabricate a match. The owner may later want chapter-by-chapter illustrations from the Kodoku Studios comic, as seen on the translation site. Identify the scene and confirm rights, permission and attribution before reuse. Do not treat the future proposal as permission or as already completed.

## Starting audit and next steps

- Chapters 1–12 exist in `reader/chapters.js`. The owner reports missing details and characters across those chapters. **A full chapter-by-chapter coverage audit and corrections remain outstanding**; do not claim completeness until checked against the current translation.
- Chapter 12 was present as reader text and in brief chapter/volume summaries, but `data/chapter-notes.md` had no Chapter 12 section. Initial notes have now been added there; they are not a complete coverage audit.
- Jiang Ya, Green Bamboo Wine, the village inn, Strength Gu, Wisdom Gu, the Predicaments, the River of Time and vital Gu now have sourced articles. Gu Yue Bo is identified in the existing clan-leader entry, with matching credited gallery artwork. Chapter 12’s hunters addressed as Feng and Zhang and the unnamed companion still merit coverage review; do not assume identities or create unsupported names.
- Audit every chapter, recording source revision, reviewed span, missing subjects and affected entries. Verify names and quotations against the current translation, distinguish claims from a character’s assessment or memory, and account for any later translation corrections.
- Reconcile subject articles, navigation/categories, search, images, citations, chapter guides and discussion registration. Test links and rendering, and publish the verified changes. Existing comments and account data must be preserved.
- The daily translation-check workflow compares current prose and titles with the reader snapshot and flags changes for editorial review; it does not automatically update articles or the reader. Verify the scheduled workflow runs and maintain the review process. Broader chapter-to-article mapping and correction propagation remain unfinished; do not silently publish unverified machine-extracted claims.

## Source revision checked

Translation commit `fc6ade542a00a4c89616dbbd40e1ac4386a55662` contains chapters 1–12. The reader was refreshed from that revision, stripping translator note-reference markers rather than joining their numbers into prose. Chapter 7’s title and aptitude percentages changed in the source; the Growth Ledger, aptitude article and chapter notes were corrected. This comparison is not a full subject-coverage audit.
