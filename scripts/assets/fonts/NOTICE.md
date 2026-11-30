# Fonts used by scripts/build-share-cards.py

These font files are used only at build time, to render Open Graph share-card
images (`scripts/build-share-cards.py`). They are never served to browsers and
are not part of the public site export (`export-pages.cjs` does not copy this
directory). The site itself continues to load its on-page fonts from Google
Fonts, as already disclosed in the site's privacy policy.

All three families are released under the SIL Open Font License 1.1 and were
vendored from their `@fontsource` npm packages (self-hosted static builds of
the same Google Fonts releases), trimmed to one or two weights each:

- `cormorant-garamond-latin-*.woff2` — Cormorant Garamond, from
  `@fontsource/cormorant-garamond`.
- `poppins-latin-*.woff2` — Poppins, from `@fontsource/poppins`.
- `noto-sans-sc-chinese-simplified-*.woff2` — Noto Sans SC, from
  `@fontsource/noto-sans-sc`, used for CJK artist names and titles.

See each package's own `LICENSE` on npm for the full OFL-1.1 text.
