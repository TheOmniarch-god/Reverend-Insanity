# Search and HTML audit

## Scope

This audit covers the generated custom-domain export, not Google's private index or ranking systems. It checks the generated pages and representative hydrated pages, not a manual reading of every artwork or a visual inspection in every browser. The live site must be published separately after these changes merge.

## Export checks

- 5,593 URLs in the generated sitemap; every URL resolves to a generated local file after URL decoding.
- No sitemap URL has a `noindex` directive in its generated head, and all have a non-empty title and description.
- The site checker validated 1,507,403 HTML references, 5,592 unique non-root canonical URLs, canonical/sitemap coverage, no duplicate canonical destinations, private-file isolation, named controls and local fragments.
- Six groups of artwork records retain identical titles because the source collection uses the same titles for separate files. They remain distinct URLs rather than receiving invented titles. Seven description groups are duplicated: those six artwork groups and one pair of category descriptions.
- Reader library, preface and published chapter pages have static prose/navigation and canonical URLs; hydration tests check that prose is not duplicated. No future chapter placeholders were added.
- Public gallery artwork pages include their actual details and image in initial HTML. Subject, artist and other gallery directories expose artwork links without JavaScript. The mature-labelled published catalogue is openly accessible; the existing publication exclusions still apply. It may be subject to SafeSearch classification.
- Quotes, the author archive, information pages, main directories, videos, and other selected portals have page-specific content in initial HTML. The video renderer now loads its actual data during export, and the site menu includes crawlable links.
- Author-writing descriptions are now specific to each piece. Gallery category titles are differentiated from similarly named wiki articles. Browser navigation restores homepage metadata after a visitor leaves an article.
- The site keeps legacy Gallery/Images redirect pages and their canonical targets; the sitemap lists canonical destinations, not thousands of duplicate redirect addresses.
- The homepage advertises the Gu icon as favicon, organization logo and social image. Google can still choose a different image, title, description or sitelink. An Insights thumbnail is not proof of the image in every search result.

## Tests

The cached full custom-domain export, `scripts/check-pages.py`, and targeted tests for indexing, Reader, gallery static pages, open mature artwork, full static directories, archive, titles, catalogue, artist routes, quotes and information pages passed. The full historical `tests/gallery.cjs` suite was updated for the changed mature policy but was not run in this audit because its large jsdom run previously exhausted the available heap; targeted gallery tests were run instead.

## Limits and follow-up

Search Console may show prior crawl states, old addresses and validation in progress after deployment. Inspect individual URLs to compare the last crawl, selected canonical and live test; sitemap inclusion and valid HTML do not guarantee a crawl, indexing, ranking or search appearance. Explicit content and thin utility/account shells may be treated differently by search engines. `noindex` is not an access control: signed-in data must be protected by authentication and server-side authorization, independently of search metadata. This audit does not verify all backend authorization rules or independently verify image rights and attribution.
