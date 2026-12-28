#!/usr/bin/env node
// Export only public website assets. No network access required. The one
// external dependency is Pillow, used by scripts/build-share-cards.py to
// render artwork, encyclopedia, editorial and Reader share cards; see DEPLOY.md.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
require('./build-gallery-data.cjs');
const out = path.join(root, 'dist');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const context = {
  window: {addEventListener() {}},
  document: {addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }},
  location: {pathname: '/', hash: ''}, history: {}
};
vm.createContext(context);
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  if (!/\bsrc\s*=/.test(match[1]) && match[2].includes('window.OMNIARCH_')) {
    vm.runInContext(match[2], context, {timeout: 1000});
  }
}
vm.runInContext(fs.readFileSync(path.join(root, 'js/gallery-data.js'), 'utf8'), context, {timeout: 1000});
vm.runInContext(fs.readFileSync(path.join(root, 'js/news-data.js'), 'utf8'), context, {timeout: 1000});
vm.runInContext(fs.readFileSync(path.join(root, 'js/donghua-data.js'), 'utf8'), context, {timeout: 1000});
vm.runInContext(fs.readFileSync(path.join(root, 'reader/chapters.js'), 'utf8'), context, {timeout: 1000});
vm.runInContext(fs.readFileSync(path.join(root, 'reader/preface.js'), 'utf8'), context, {timeout: 1000});
// Reuse the exact browser renderers for public information and directory pages.
// Stop before DOM-dependent route mounting; failures are fatal rather than
// silently publishing abbreviated or stale search content.
const marker = '  function render(slug){';
if (!app.includes(marker)) throw new Error('Static rendering boundary changed; review exporter.');
vm.runInContext(fs.readFileSync(path.join(root, 'js/gallery.js'), 'utf8'), context, {timeout: 5000});
vm.runInContext(app.split(marker)[0] + '\nwindow.EXPORT_RENDERERS = {informationHTML, portalHTML, encyclopediaIndex, chaptersHTML, letterList, chapterSequence, renderCommunityPortal, adaptationsPortal, quotesPortal, authorArchiveHTML, renderCommunityProfile, renderNewsPortal, renderDonghuaVideosPortal, discussionCenterHTML, prefaceEditorialHTML};\n})();', context, {timeout: 5000});
const renderers = context.window.EXPORT_RENDERERS;
const articles = context.window.OMNIARCH_ARTICLES;
if (!articles || !Object.keys(articles).length) throw new Error('No article routes found');
const SITE = 'https://reverendinsanity.com.ng';
const BASE_TITLE = 'Gu Zhen Ren Encyclopaedia | Reverend Insanity';
const fileVersion = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
function jpegDimensions(file) {
  const data = fs.readFileSync(file);
  const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset < data.length) {
    if (data[offset++] !== 0xff) throw new Error(`Invalid JPEG marker in ${file}`);
    while (data[offset] === 0xff) offset++;
    const marker = data[offset++];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const length = data.readUInt16BE(offset);
    if (frameMarkers.has(marker)) {
      return {height: data.readUInt16BE(offset + 3), width: data.readUInt16BE(offset + 5)};
    }
    if (length < 2) throw new Error(`Invalid JPEG segment in ${file}`);
    offset += length;
  }
  throw new Error(`Could not read JPEG dimensions from ${file}`);
}
const defaultOgImagePath = '/assets/og-image-grand-design.jpg';
const defaultOgImageUrl = SITE + defaultOgImagePath + '?v=' + fileVersion(path.join(root, defaultOgImagePath));
function versionDefaultOgImage(shell) {
  return shell.replaceAll(SITE + defaultOgImagePath, defaultOgImageUrl);
}
const esc = s => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// Give crawlers and visitors without JavaScript the same article content, not
// the unrelated home-page shell. The browser hydrates the normal interactive UI.
function plainText(text) {
  return String(text || '').replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, '$2');
}
function staticArticle(a, override, slug) {
  if (override) return '<p>' + esc(override.d || '') + '</p>' + (override.content || '');
  if (slug === 'authors-preface') return renderers.prefaceEditorialHTML();
  if (['about', 'privacy', 'terms-of-service'].includes(slug)) return renderers.informationHTML(slug);
  if (slug.startsWith('gallery-file-')) return context.window.renderImagesGallery(slug);
  if (slug.startsWith('gallery-subject-')) {
    const subjectSlug = name => 'gallery-subject-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const files = context.window.GZR_GALLERY.files.filter(file => file.subjects.some(name => subjectSlug(name) === slug));
    const links = files.map(file => '<li><a href="/wiki/gallery-file-' + esc(file.id) + '/">' + esc(file.title) + '</a></li>').join('');
    return '<section><p>Artwork related to ' + esc(a.t.replace(/^Images of /, '')) + '. Subject labels are provisional and do not establish a specific scene.</p>' + (links ? '<ul>' + links + '</ul>' : '<p>No public artwork is currently listed for this subject.</p>') + '</section>';
  }
  if (a.index === 'art-library') {
    const rendered = context.window.renderImagesGallery(slug);
    // The interactive grid is populated after hydration; include ordinary links
    // in the initial document so crawlers and no-JS visitors can explore it.
    const match = rendered.match(/data-files="([^"]*)"/);
    if (!match) return rendered;
    const ids = new Set(match[1].split(','));
    const files = context.window.GZR_GALLERY.files.filter(file => ids.has(file.id));
    const links = files.map(file => '<li><a href="/wiki/gallery-file-' + esc(file.id) + '/">' + esc(file.title) + '</a></li>').join('');
    return rendered + (links ? '<section><h2>Artwork in this collection</h2><ul>' + links + '</ul></section>' : '');
  }
  if (slug === 'quotes' || a.index === 'quote-volume') return renderers.quotesPortal(slug);
  if (a.index === 'author-archive') return renderers.authorArchiveHTML();
  if (a.index === 'author-writing') return renderers.authorArchiveHTML(a.writingId);
  if (a.index === 'community-profile') return renderers.renderCommunityProfile(slug);
  if (a.index === 'site-menu') return '<section><p>Explore the encyclopaedia, the reader and the community.</p><ul>' + [['Home','/'],['Encyclopaedia','/wiki/contents/'],['Reader','/reader/'],['Posts','/wiki/articles/'],['Gallery','/wiki/gallery/'],['Community','/wiki/community/'],['Discussion Center','/wiki/discussion-center/'],['Characters','/wiki/characters/'],['Gu Worms','/wiki/gu/'],['Cultivation System','/wiki/cultivation/'],['Locations & World','/wiki/locations/'],['Clans & Sects','/wiki/clans/'],['Chapters','/wiki/chapters/'],['Timeline & History','/wiki/timeline/'],['Glossary','/wiki/glossary/']].map(item => '<li><a href="' + item[1] + '">' + esc(item[0]) + '</a></li>').join('') + '</ul></section>';
  if (a.index === 'news-portal') return renderers.renderNewsPortal();
  if (a.index === 'donghua-videos') return renderers.renderDonghuaVideosPortal();
  if (a.index === 'discussion-center') return renderers.discussionCenterHTML();
  if (slug === 'contents') return renderers.encyclopediaIndex();
  if (slug === 'chapters') return renderers.chaptersHTML();
  if (slug === 'community') return renderers.renderCommunityPortal(slug, a);
  if (slug === 'adaptations') return renderers.adaptationsPortal();
  if (['characters', 'gu', 'cultivation', 'locations', 'clans', 'timeline', 'glossary', 'the-legends-of-ren-zu', 'gallery'].includes(slug)) return renderers.portalHTML(slug, a);
  if (a.k === 'Category') {
    const prose = (a.b || []).map(p => '<p>' + esc(plainText(p)) + '</p>').join('');
    const subcategories = a.subcategories && a.subcategories.length ? '<h2>Subcategories</h2>' + renderers.letterList(a.subcategories) : '';
    const sequence = /^category-(?:chapters|volume-\d+)$/.test(slug);
    const members = a.members && a.members.length ? '<h2>' + (sequence ? 'Chapters in reading order' : 'Pages in this category') + '</h2>' + (sequence ? renderers.chapterSequence(a.members) + renderers.letterList(a.members.filter(k => !/^chapter-\d+$/.test(k))) : renderers.letterList(a.members)) : '';
    return prose + subcategories + members;
  }
  if (a.news && Array.isArray(a.news.body)) {
    const body = a.news.body.join('');
    const sources = Array.isArray(a.news.sources) && a.news.sources.length
      ? '<section class="news-sources"><h2>Sources &amp; further reading</h2><ul>' + a.news.sources.map(source =>
        '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.label) + ' ↗</a></li>'
      ).join('') + '</ul></section>' : '';
    return body + sources;
  }
  const chapterRefs = text => esc(plainText(text || '')).replace(/\bCh\.\s*(\d+)\b/g, (match, number) =>
    articles['chapter-' + number] ? '<a class="chapter-reference" href="/wiki/chapter-' + number + '/">Ch. ' + number + '</a>' : match
  ).replace(/\bChapter\s+(\d+)\b/g, (match, number) =>
    articles['chapter-' + number] ? '<a class="chapter-reference" href="/wiki/chapter-' + number + '/">Chapter ' + number + '</a>' : match
  );
  const image = a.img ? '<div class="ib-img"><img src="' + esc(a.img) + '" alt="' + esc(a.imageAlt || a.t) + '">' +
    '<div class="ib-cap">' + (a.artRoute
      ? '<a href="/wiki/gallery-file-' + esc(a.artRoute) + '/">Fan artwork · ' + esc(a.art || 'Gallery') + ' ↗</a>'
      : esc(a.imageCaption || ('Art: ' + (a.art || 'community artist') + ', ' + a.t + '.'))) + '</div></div>' : '';
  const rows = (a.ib || []).map(row => '<tr><th scope="row">' + esc(row[0]) + '</th><td>' + chapterRefs(row[1]) + '</td></tr>').join('');
  const infobox = '<aside class="infobox" aria-label="' + esc(a.t) + ' facts"><div class="ib-name">' + esc(a.t) +
    '</div><div class="ib-kind">' + esc(a.k || '') + '</div>' + image + (rows
      ? '<div class="ib-gen">General information</div><table class="ib-table"><tbody>' + rows + '</tbody></table>' : '') + '</aside>';
  const paragraphs = (a.b || []).map(p => '<p>' + chapterRefs(p) + '</p>').join('');
  const sections = (a.sections || []).map(section => '<section class="wiki-article-section"><h2>' + esc(section.title) + '</h2>' +
    (section.paragraphs || []).map(p => '<p>' + chapterRefs(p) + '</p>').join('') + '</section>').join('');
  const links = (a.see || []).filter(relatedSlug => articles[relatedSlug]).map(relatedSlug =>
    '<li><a href="/wiki/' + esc(relatedSlug) + '/">' + esc(relatedSlug === 'reverend-insanity' ? '《Gu Zhen Ren》' : (articles[relatedSlug].t || relatedSlug)) + '</a></li>').join('');
  const related = links ? '<section class="static-related"><h2>See also</h2><ul class="index-list">' + links + '</ul></section>' : '';
  const chapterMatch = /^chapter-(\d+)$/.exec(slug);
  const readerAction = chapterMatch && context.window.READER_DATA.chapters.some(chapter => chapter.number === Number(chapterMatch[1]))
    ? '<p class="read-cta"><a href="/reader/chapter-' + chapterMatch[1] + '/">Read Chapter ' + chapterMatch[1] + ' in the Reader →</a></p>' : '';
  return infobox + readerAction + '<div class="lead">' + paragraphs + '</div>' + sections + related;
}
function routeContent(shell, a, override, slug) {
  const start = '<div class="page" id="main-view" data-nosnippet>';
  const end = '<!-- ================================================= ARTICLE VIEW ================================================= -->';
  if (!shell.includes(start) || !shell.includes(end)) throw new Error('Home shell boundaries changed');
  // Templates are inert to crawlers and no-JS visitors; restore the real home
  // view synchronously before the app initializes so client navigation works.
  shell = shell.replace(start, '<template id="home-template">' + start)
    .replace(end, '</template><script>(function(){var t=document.getElementById("home-template");t.before(t.content);t.remove();})();</script>\n' + end);
  const wikiClasses = ['wiki-view'];
  if (slug === 'authors-preface') wikiClasses.push('is-preface');
  if (a.k === 'Index') wikiClasses.push('is-index');
  if (a.k === 'Index' || a.k === 'Category') wikiClasses.push('wide');
  if (a.k !== 'Index' && a.k !== 'Category') wikiClasses.push('is-article');
  if (a.news) wikiClasses.push('is-news');
  if (a.index === 'news-portal') wikiClasses.push('is-news-portal');
  if (slug === 'authors-archive' || a.index === 'author-writing') wikiClasses.push('is-author-archive');
  if (slug === 'quotes' || a.index === 'quote-volume') wikiClasses.push('is-quote-house');
  if (['about', 'privacy', 'terms-of-service'].includes(slug)) wikiClasses.push('is-information');
  shell = shell.replace('<div class="wiki-view" id="wiki-view" hidden>', '<div class="' + wikiClasses.join(' ') + '" id="wiki-view">')
    .replace('<h1 id="wiki-title">Article</h1>', '<h1 id="wiki-title">' + esc(override ? override.t : slug === 'reverend-insanity' ? '《Gu Zhen Ren》' : a.t) + '</h1>')
    .replace('<article class="wiki-article" id="wiki-article"></article>', '<article class="wiki-article" id="wiki-article">' + staticArticle(a, override, slug) + '</article>');
  return shell;
}
// Every route must answer for itself without JavaScript: its own <title>,
// description and canonical in the served HTML. Until this existed, all 2,276
// generated pages shipped the hub's title and no canonical at all, so search
// engines saw thousands of identical documents and shared pages unfurled with
// the wrong name. The client router still overwrites these on navigation.
function cleanMetaText(value) {
  return String(value || '').replace(/<[^>]*>/g, ' ')
    .replace(/\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([a-z0-9-]+)\]\]/g, '$1')
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&nbsp;/gi, ' ')
    .replace(/#{2,}/g, ' ').replace(/\s+/g, ' ').trim();
}
function searchDescription(value) {
  const text = cleanMetaText(value);
  if (text.length <= 155) return text;
  const sentence = text.lastIndexOf('. ', 155);
  if (sentence >= 70) return text.slice(0, sentence + 1);
  const cut = text.lastIndexOf(' ', 152);
  return text.slice(0, cut > 0 ? cut : 152).trimEnd() + '…';
}
function privateUtility(slug) { return slug === 'signup' || slug === 'account' || /^account-(notifications|sandbox|watchlist|contributions|edit)$/.test(slug); }
// These two catalogue records are different source files of the same picture.
// Keep both in the visible archive, but let Google consolidate their duplicate
// page content onto the page it already selected as canonical.
const canonicalPageAliases = new Map([
  ['gallery-file-art-618b21bc5527a893', 'gallery-file-art-e75556185314bd32']
]);
function canonicalPageSlug(slug) { return canonicalPageAliases.get(slug) || slug; }
function metaShell(slug, override, ogImage) {
  const a = articles[slug] || {};
  const title = esc(cleanMetaText(override ? override.t + ' | ' + BASE_TITLE : (slug === 'reverend-insanity' ? '《Gu Zhen Ren》' : (a.t || slug) + (a.index === 'art-library' && !slug.startsWith('gallery-file-') ? ' · Gallery' : '')) + ' | ' + BASE_TITLE));
  const shareTitle = a.news ? esc(cleanMetaText(a.news.title)) : title;
  const desc = esc(searchDescription((override && override.d) || (a.news && (a.news.dek || a.news.excerpt)) || (a.index === 'author-writing' ? a.t + ': an author writing attributed to Gu Zhen Ren, with Chinese text and English translation.' : privateUtility(slug) ? a.t + ' on the Gu Zhen Ren Encyclopaedia.' : (a.b && a.b[0])) || (a.t || slug)));
  const url = SITE + '/wiki/' + canonicalPageSlug(override ? override.slug : slug) + '/';
  let shell = versionDefaultOgImage(versionedShell(html))
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>' + title + '</title>')
    .replace(/(<meta name="description" content=")[^"]*(")/i, (m, p, s) => p + desc + s)
    .replace(/(<meta property="og:title" content=")[^"]*(")/i, (m, p, s) => p + shareTitle + s)
    .replace(/(<meta property="og:description" content=")[^"]*(")/i, (m, p, s) => p + desc + s)
    .replace(/(<meta property="og:url" content=")[^"]*(")/i, (m, p, s) => p + url + s)
    .replace(/<\/head>/i, '<link rel="canonical" href="' + url + '"></head>');
  shell = shell.replace(/<\/head>/i, '<meta name="twitter:title" content="' + shareTitle + '"><meta name="twitter:description" content="' + desc + '"></head>');
  shell = routeContent(shell, a, override, slug);
  // Artwork pages retain their existing image previews. Editorial posts and
  // every public encyclopedia route receive their own composed page card;
  // mature artwork remains on its existing safe fallback.
  if (ogImage) {
    shell = shell
      .replace(/(<meta property="og:image" content=")[^"]*(")/i, (m, p, s) => p + ogImage.url + s)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/i, (m, p, s) => p + ogImage.url + s)
      .replace(/(<meta property="og:image:width" content=")[^"]*(")/i, (m, p, s) => p + ogImage.width + s)
      .replace(/(<meta property="og:image:height" content=")[^"]*(")/i, (m, p, s) => p + ogImage.height + s)
      .replace('<meta name="twitter:card" content="summary">', '<meta name="twitter:card" content="summary_large_image">')
      .replace(/<\/head>/i, '<meta property="og:image:alt" content="' + esc(ogImage.alt || ((a.t || slug) + ' share image')) + '"></head>');
  }
  return shell;
}
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
// Every published, non-mature artwork gets its own image-led share image (an
// Open Graph / twitter:image), built by a small Python+Pillow tool. This is
// the one real external dependency in an otherwise dependency-free export:
// `pip install Pillow` once, see DEPLOY.md. Mature artwork is deliberately
// skipped by that script; see its own header comment for why, and the
// og:image fallback for those routes below.
const shareCardDir = path.join(out, 'assets', 'share');
const shareCache = path.join(root, '.pages-share-cache');
const useShareCache = process.env.PAGES_SHARE_CACHE === '1';
const cacheHelpers = require('./share-card-cache.cjs');
const cacheCatalogue = JSON.parse(fs.readFileSync(path.join(root, 'research/art/catalogue.json'), 'utf8'));
if (useShareCache && cacheHelpers.validCache(root, shareCache, cacheCatalogue)) {
  fs.mkdirSync(path.dirname(shareCardDir), {recursive: true});
  fs.cpSync(shareCache, shareCardDir, {recursive: true});
  console.log('Reused validated artwork share cards from the exact-key CI cache.');
} else {
  try {
    execFileSync('python3', [
      path.join(root, 'scripts', 'build-share-cards.py'),
      '--catalogue', path.join(root, 'research/art/catalogue.json'),
      '--out', shareCardDir
    ], {stdio: 'inherit'});
  } catch (e) {
    throw new Error('Share-card generation failed. Is Pillow installed? Run: pip install Pillow\n' + e.message);
  }
  if (useShareCache && cacheHelpers.validCache(root, shareCardDir, cacheCatalogue)) {
    fs.rmSync(shareCache, {recursive: true, force: true});
    fs.cpSync(shareCardDir, shareCache, {recursive: true});
  }
}
const cleanCardText = value => String(value || '').replace(/<[^>]*>/g, ' ')
  .replace(/&(?:amp|quot|#39|lt|gt);/gi, ' ').replace(/\s+/g, ' ').trim();
const newsShareManifest = (context.window.OMNIARCH_NEWS || [])
  .filter(article => (article.cover || article.coverThumb)
    && (article.cover || article.coverThumb).startsWith('/assets/'))
  .map(article => ({
    kind: 'article',
    slug: article.slug,
    image: article.shareImage || (article.slug === 'articles-using-the-encyclopaedia'
      ? '/assets/inline/site-guide-homepage.webp' : (article.cover || article.coverThumb)),
    title: cleanCardText(article.title),
    summary: cleanCardText(article.dek || article.excerpt),
    category: cleanCardText(article.category || (article.tags || [])[0] || 'Article'),
    byline: cleanCardText('BY ' + (article.author || 'The Omniarch'))
  }));
// Every public encyclopedia route gets its own composed card. Prefer the
// page's actual artwork; when none exists, use a curated section image, then
// put that page's own title and summary into the design rather than sharing the
// same generic site card for unrelated entries.
const wikiFallbackByKind = {
  Work: '/assets/inline/ri-cover.jpg',
  Volume: '/assets/inline/tile-volume-1.webp',
  Author: '/assets/inline/gu-zhen-ren-portrait-4k.webp',
  'Front matter': '/assets/inline/tile-authors-preface.webp',
  Information: '/assets/inline/site-guide-homepage.webp'
};
const wikiFallbackByIndex = {
  'art-library': '/assets/inline/tile-gu.webp',
  'author-archive': '/assets/inline/tile-authors-preface.webp',
  'author-writing': '/assets/inline/tile-authors-preface.webp',
  'community-profile': '/assets/inline/tile-community.webp',
  'discussion-center': '/assets/inline/tile-community.webp',
  'donghua-videos': '/assets/inline/tile-adaptations.webp',
  'news-portal': '/assets/inline/omniarch-article.webp',
  'quote-volume': '/assets/inline/art-ren-zu.webp',
  'site-menu': '/assets/inline/site-guide-homepage.webp'
};
function wikiCardImage(slug, article) {
  const localImage = image => image && image.startsWith('/assets/')
    && fs.existsSync(path.join(root, image.slice(1))) ? image : null;
  const existing = localImage(article.img);
  if (existing) return existing;
  const byKind = localImage(wikiFallbackByKind[article.k]);
  if (byKind) return byKind;
  const indexed = localImage(wikiFallbackByIndex[article.index]);
  if (indexed) return indexed;
  const topic = (slug + ' ' + (article.t || '') + ' ' + (article.k || '')).toLowerCase();
  const rules = [
    [/author|preface/, '/assets/inline/tile-authors-preface.webp'],
    [/character|fang-yuan|fang-zheng|person/, '/assets/inline/tile-characters.webp'],
    [/location|village|mountain|region|place/, '/assets/inline/qing-mao-mountain.webp'],
    [/ren-zu|myth|legend|poem|quote/, '/assets/inline/art-ren-zu.webp'],
    [/clan|faction|sect|righteous-path|demonic-path/, '/assets/inline/tile-clans.webp'],
    [/chapter|volume|preface|story/, '/assets/inline/tile-volume-1.webp'],
    [/cultivation|aperture|primeval|aptitude/, '/assets/inline/tile-cultivation.webp'],
    [/\bgu\b|worm|refinement/, '/assets/inline/tile-gu.webp'],
    [/community|discussion|reddit|video|adaptation/, '/assets/inline/tile-community.webp'],
    [/glossary|concept|creature|beast|plant|wine|material|treasure|property|category|index/, '/assets/inline/tile-glossary.webp']
  ];
  for (const [pattern, image] of rules) {
    if (pattern.test(topic) && localImage(image)) return image;
  }
  return '/assets/og-image-grand-design.jpg';
}
const wikiShareManifest = Object.entries(articles)
  .filter(([slug, article]) => !privateUtility(slug) && !/^gallery(?:-|$)/.test(slug)
    && !article.news && article.k !== 'Post' && article.index !== 'art-library')
  .map(([slug, article]) => ({
    kind: 'wiki',
    slug,
    image: wikiCardImage(slug, article),
    title: cleanCardText(article.t || slug),
    summary: cleanCardText((article.b || [])[0] || article.d || article.t || slug),
    category: cleanCardText(article.k || article.index || 'Encyclopedia'),
    byline: 'GU ZHEN REN ENCYCLOPAEDIA'
  }));
function readerExcerpt(entry) {
  return cleanCardText((entry.paragraphs || []).slice(0, 2).map(p => p.html).join(' '));
}
const readerData = context.window.READER_DATA;
const readerPreface = context.window.READER_PREFACE;
if (!readerData || !Array.isArray(readerData.chapters) || !readerPreface) {
  throw new Error('Reader data did not load; share cards cannot be complete.');
}
const readerShareManifest = [
  {
    kind: 'reader', slug: 'index', image: '/assets/inline/ri-cover.jpg',
    title: 'Read Gu Zhen Ren',
    summary: 'Enter the Reader for the author’s preface and the available chapters of Gu Zhen Ren, translated by The Omniarch.',
    category: 'THE READER', byline: 'THE OMNIARCH TRANSLATION'
  },
  {
    kind: 'reader', slug: 'preface', image: '/assets/inline/ri-cover.jpg',
    title: 'Author’s Preface: ' + cleanCardText(readerPreface.title),
    summary: readerExcerpt(readerPreface),
    category: 'THE PREFACE', byline: 'GU ZHEN REN · TRANSLATED BY THE OMNIARCH'
  },
  ...readerData.chapters.map(chapter => ({
    kind: 'reader',
    slug: 'chapter-' + chapter.number,
    image: '/assets/inline/ri-cover.jpg',
    title: cleanCardText(chapter.title),
    summary: readerExcerpt(chapter),
    category: 'THE READER · VOLUME ONE',
    byline: 'GU ZHEN REN · TRANSLATED BY THE OMNIARCH'
  }))
];
for (const page of readerShareManifest.filter(entry => /^chapter-/.test(entry.slug))) {
  if (/\bchapter\s*\d+\b/i.test(page.title + ' ' + page.category)) {
    throw new Error('Reader share card typography must omit chapter numbers: ' + page.slug);
  }
}
const pageShareManifest = newsShareManifest.concat(wikiShareManifest, readerShareManifest);
if (pageShareManifest.length) {
  const manifestPath = path.join(out, '.page-share-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(pageShareManifest));
  try {
    execFileSync('python3', [
      path.join(root, 'scripts', 'build-share-cards.py'),
      '--page-manifest', manifestPath,
      '--page-out', shareCardDir
    ], {stdio: 'inherit'});
  } finally {
    fs.rmSync(manifestPath, {force: true});
  }
}
const galleryFileById = {};
for (const file of context.window.GZR_GALLERY.files) galleryFileById[file.id] = file;
const artworkShareInfo = new Map();
function artworkOgImage(slug) {
  if (!slug.startsWith('gallery-file-')) return null;
  const id = slug.slice('gallery-file-'.length);
  const file = galleryFileById[id];
  if (!file || file.mature) return null;
  const cardPath = path.join(shareCardDir, id + '.jpg');
  if (!fs.existsSync(cardPath)) return null;
  if (!artworkShareInfo.has(id)) {
    const size = jpegDimensions(cardPath);
    artworkShareInfo.set(id, {
      url: SITE + '/assets/share/' + id + '.jpg?v=' + fileVersion(cardPath),
      width: size.width,
      height: size.height
    });
  }
  return artworkShareInfo.get(id);
}
const newsShareInfo = new Map();
function newsOgImage(slug) {
  const article = (context.window.OMNIARCH_NEWS || []).find(item => item.slug === slug);
  const cover = article && (article.cover || article.coverThumb);
  if (!article || !cover || !cover.startsWith('/assets/')) return null;
  const cardPath = path.join(shareCardDir, 'article-' + slug + '.jpg');
  if (!fs.existsSync(cardPath)) return null;
  if (!newsShareInfo.has(slug)) {
    const size = jpegDimensions(cardPath);
    newsShareInfo.set(slug, {
      url: SITE + '/assets/share/article-' + slug + '.jpg?v=' + fileVersion(cardPath),
      width: size.width,
      height: size.height,
      alt: article.title + ': article artwork, headline, summary and site credit.'
    });
  }
  return newsShareInfo.get(slug);
}
const wikiShareInfo = new Map();
const wikiShareSlugs = new Set(wikiShareManifest.map(page => page.slug));
function wikiOgImage(slug) {
  const article = articles[slug];
  if (!article || !wikiShareSlugs.has(slug)) return null;
  const cardPath = path.join(shareCardDir, 'wiki-' + slug + '.jpg');
  if (!fs.existsSync(cardPath)) return null;
  if (!wikiShareInfo.has(slug)) {
    const size = jpegDimensions(cardPath);
    wikiShareInfo.set(slug, {
      url: SITE + '/assets/share/wiki-' + slug + '.jpg?v=' + fileVersion(cardPath),
      width: size.width,
      height: size.height,
      alt: (article.t || slug) + ': encyclopedia page card with its section, summary and site credit.'
    });
  }
  return wikiShareInfo.get(slug);
}
const readerShareInfo = new Map();
const readerShareBySlug = new Map(readerShareManifest.map(page => [page.slug, page]));
function readerOgImage(slug) {
  const page = readerShareBySlug.get(slug);
  if (!page) return null;
  const cardPath = path.join(shareCardDir, 'reader-' + slug + '.jpg');
  if (!fs.existsSync(cardPath)) return null;
  if (!readerShareInfo.has(slug)) {
    const size = jpegDimensions(cardPath);
    readerShareInfo.set(slug, {
      url: SITE + '/assets/share/reader-' + slug + '.jpg?v=' + fileVersion(cardPath),
      width: size.width,
      height: size.height,
      alt: slug === 'index'
        ? 'Gu Zhen Ren cover artwork on the Reader share card.'
        : page.title + ': Gu Zhen Ren cover artwork with Reader details and translation credit.'
    });
  }
  return readerShareInfo.get(slug);
}
// Counts for the pages that explain why a collection is not on the site yet.
const queue = JSON.parse(fs.readFileSync(path.join(root,
  'research/art/manifest/queue-folder-resolution-2026-11-15.json'), 'utf8'));
// A collection that has since been imported is no longer waiting, and a
// collection that is half-imported is waiting for the remainder only: the
// counts here are what is still unpublished, never the original queue size.
const publishedPerArtist = {};
for (const file of context.window.GZR_GALLERY.files) {
  publishedPerArtist[file.artist] = (publishedPerArtist[file.artist] || 0) + 1;
}
// A file can also leave the queue without a record of its own: a byte-identical
// copy is published once and recorded as an alias, and a file refused at
// content review is not publishable at all. Neither is still waiting, so
// neither may be counted as waiting.
const settledPerArtist = {};
const catalogueNow = JSON.parse(fs.readFileSync(
  path.join(root, 'research/art/catalogue.json'), 'utf8'));
for (const record of catalogueNow.files) {
  const aliases = record.aliasSourceIds ? record.aliasSourceIds.length : 0;
  if (aliases) settledPerArtist[record.artist] = (settledPerArtist[record.artist] || 0) + aliases;
}
const excludedArtwork = JSON.parse(fs.readFileSync(
  path.join(root, 'research/art/manifest/excluded-artwork.json'), 'utf8'));
const refusedPerArtist = {};
for (const entry of (Array.isArray(excludedArtwork) ? excludedArtwork : excludedArtwork.files || [])) {
  if (entry.artist) refusedPerArtist[entry.artist] = (refusedPerArtist[entry.artist] || 0) + 1;
}
const pending = {};
for (const artist of queue.artists) {
  const left = artist.eligibleImageFiles
    - (publishedPerArtist[artist.artistId] || 0)
    - (settledPerArtist[artist.artistId] || 0)
    - (refusedPerArtist[artist.artistId] || 0);
  if (left <= 0) continue;
  pending[artist.artistId] = {
    files: left,
    folders: 1 + (artist.children ? artist.children.length : 0)
  };
}
if (Object.keys(pending).length) console.log('Still queued: ' + JSON.stringify(pending));
// Pictures the collection holds more than once, so the artwork page can say so.
const identityPath = path.join(root,
  'research/art/manifest/image-identity-groups-2026-11-16.json');
const identity = fs.existsSync(identityPath)
  ? JSON.parse(fs.readFileSync(identityPath, 'utf8')).imageIdentityGroups : [];
const identityMap = {};
for (const group of identity) {
  for (const id of group) identityMap[id] = group.filter(x => x !== id);
}
// Different renderings of the same picture: a second encoding, a crop, a copy
// at another scale. The private review states the verdict per pair; the site
// only points from one record to the other and never merges them.
const samePicture = {};
const reviewPath = path.join(root, 'research/art/manifest/duplicate-review-2026-11-16.jsonl');
if (fs.existsSync(reviewPath)) {
  for (const line of fs.readFileSync(reviewPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const row = JSON.parse(line);
    if (row.verdict !== 'same picture, different rendering' &&
        row.verdict !== 'same artwork, visible variant') continue;
    for (const [a, b] of [[row.artworkA, row.artworkB], [row.artworkB, row.artworkA]]) {
      samePicture[a] = samePicture[a] || [];
      if (!samePicture[a].includes(b)) samePicture[a].push(b);
    }
  }
}
fs.writeFileSync(path.join(root, 'js/gallery-variants.js'),
  '/* Files that show the same picture as another file. Generated. */\n' +
  'window.GZR_SAME_PICTURE = ' + JSON.stringify(samePicture) + ';\n');
fs.writeFileSync(path.join(root, 'js/gallery-identity.js'),
  '/* Pictures the collection holds more than once. Generated. */\n' +
  'window.GZR_IDENTICAL = ' + JSON.stringify(identityMap) + ';\n');
// The browser needs the same numbers on client-side navigation.
fs.writeFileSync(path.join(root, 'js/pending-queue.js'),
  '/* Files still waiting in the private archive, per artist. Generated. */\n' +
  'window.GZR_PENDING = ' + JSON.stringify(pending) + ';\n');
const importedCount = publishedPerArtist;
// Cache busting that cannot drift. The shell is cached by the browser and the
// artwork data behind it is 1.6 MB, so a stale ?v= literal means a returning
// visitor keeps an old gallery for as long as their cache lives: the deploy is
// green and the change is invisible. Derive the tag from the bytes actually
// being served, so editing a file always changes its own URL.
//
// The version is a hash of the file's content, not of a commit, and it is
// written for every file that the shell loads. Anything the shell does not
// load needs no tag.
const VERSIONED = /^\/(js|css)\/[^?]+\.(js|css)$/;
const versionCache = new Map();
function contentVersion(relPath) {
  if (versionCache.has(relPath)) return versionCache.get(relPath);
  const bytes = fs.readFileSync(path.join(root, relPath));
  const version = crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 10);
  versionCache.set(relPath, version);
  return version;
}
function versionedShell(source) {
  return source.replace(/\b(src|href)="(\/(?:js|css)\/[^"?]+\.(?:js|css))(\?v=[^"]*)?"/g,
    (whole, attr, url) => VERSIONED.test(url)
      ? `${attr}="${url}?v=${contentVersion(url.slice(1))}"`
      : whole);
}
const shellHtml = versionDefaultOgImage(versionedShell(html)).replace('</head>', '<link rel="canonical" href="https://reverendinsanity.com.ng/"></head>');
fs.writeFileSync(path.join(out, 'index.html'), shellHtml);
// A shareable Main Page URL; the root remains available for existing links.
fs.mkdirSync(path.join(out, 'mainpage'), {recursive:true});
fs.writeFileSync(path.join(out, 'mainpage', 'index.html'), shellHtml);
// High/Small reconciliation index contains raw Drive IDs, source filenames and
// checksums. It is editorial evidence, not a public catalogue asset.
const privateAssetFiles = new Set([
  path.join(root, 'assets/collection/high-small-index.json')
]);
for (const name of ['chooser.html', 'assets', 'css', 'js', 'wiki', 'reader', 'robots.txt', 'sitemap.xml', 'favicon.ico']) {
  fs.cpSync(path.join(root, name), path.join(out, name), {
    recursive: true,
    filter: source => !privateAssetFiles.has(source)
  });
}
// Version reader assets independently so updates are not hidden by browser caches.
const readerIndex = path.join(out, 'reader', 'index.html');
fs.writeFileSync(readerIndex, versionedShell(fs.readFileSync(readerIndex, 'utf8')).replace(
  /\/(reader\/(?:reader\.css|reader\.js|chapters\.js|preface\.js|author-notes\.js))\?v=[^"']+/g,
  (_, rel) => '/' + rel + '?v=' + contentVersion(rel)));
// Static hosts need a real document for every shareable, clean reader URL.
// Keep the query-string entry point working for existing links.
const readerLinks = context.window.READER_DATA.chapters.map(c => '<a class="library-chapter" href="/reader/chapter-' + c.number + '/"><span>' + String(c.number).padStart(2, '0') + '</span><strong>' + esc(c.title) + '</strong><span aria-hidden="true">↗</span></a>').join('');
function readerMetaShell(shell, title, url, description, ogImage, type) {
  if (!ogImage) throw new Error('Missing generated Reader share image for ' + url);
  const replacements = [
    [/<title>[\s\S]*?<\/title>/i, '<title>' + esc(title) + '</title>'],
    [/(<link rel="canonical" href=")[^"]*(")/i, (m, a, b) => a + esc(url) + b],
    [/(<meta name="description" content=")[^"]*(")/i, (m, a, b) => a + esc(description) + b],
    [/(<meta property="og:type" content=")[^"]*(")/i, (m, a, b) => a + (type || 'article') + b],
    [/(<meta property="og:title" content=")[^"]*(")/i, (m, a, b) => a + esc(title) + b],
    [/(<meta property="og:description" content=")[^"]*(")/i, (m, a, b) => a + esc(description) + b],
    [/(<meta property="og:url" content=")[^"]*(")/i, (m, a, b) => a + esc(url) + b],
    [/(<meta property="og:image" content=")[^"]*(")/i, (m, a, b) => a + esc(ogImage.url) + b],
    [/(<meta property="og:image:width" content=")[^"]*(")/i, (m, a, b) => a + ogImage.width + b],
    [/(<meta property="og:image:height" content=")[^"]*(")/i, (m, a, b) => a + ogImage.height + b],
    [/(<meta property="og:image:alt" content=")[^"]*(")/i, (m, a, b) => a + esc(ogImage.alt) + b],
    [/(<meta name="twitter:card" content=")[^"]*(")/i, (m, a, b) => a + 'summary_large_image' + b],
    [/(<meta name="twitter:title" content=")[^"]*(")/i, (m, a, b) => a + esc(title) + b],
    [/(<meta name="twitter:description" content=")[^"]*(")/i, (m, a, b) => a + esc(description) + b],
    [/(<meta name="twitter:image" content=")[^"]*(")/i, (m, a, b) => a + esc(ogImage.url) + b]
  ];
  for (const [pattern, replacement] of replacements) {
    if (!pattern.test(shell)) throw new Error('Reader metadata shell missing ' + pattern);
    shell = shell.replace(pattern, replacement);
  }
  return shell;
}
let readerBase = fs.readFileSync(readerIndex, 'utf8').replace('<div class="library-chapter-list" id="library-chapter-list"></div>', '<div class="library-chapter-list" id="library-chapter-list">' + readerLinks + '</div>');
const readerIndexPage = readerShareBySlug.get('index');
readerBase = readerMetaShell(readerBase, 'Reader · Gu Zhen Ren Encyclopaedia', SITE + '/reader/',
  searchDescription(readerIndexPage.summary), readerOgImage('index'), 'website');
fs.writeFileSync(readerIndex, readerBase);
function readerTextShell(entry, title, url, description, preface) {
  const chapters = context.window.READER_DATA.chapters;
  const index = preface ? -1 : chapters.findIndex(c => c.number === entry.number);
  const previous = preface ? '/reader/' : index === 0 ? '/reader/preface/' : '/reader/chapter-' + chapters[index - 1].number + '/';
  const next = preface ? '/reader/chapter-' + chapters[0].number + '/' : chapters[index + 1] ? '/reader/chapter-' + chapters[index + 1].number + '/' : '/reader/';
  const paragraphs = entry.paragraphs.map((p, i) => '<p id="passage-' + (i+1) + '"' + (p.scene || p.poem ? ' class="' + [p.scene ? 'scene-break' : '', p.poem ? 'prose-poem' : ''].filter(Boolean).join(' ') + '"' : '') + '>' + p.html + '</p>').join('');
  let shell = readerBase
    .replace('<div class="library" id="reader-library">', '<div class="library" id="reader-library" hidden>')
    .replace('<div class="reader-layout" id="chapter-layout" hidden>', '<div class="reader-layout" id="chapter-layout">')
    .replace('<h1 id="chapter-title">Though the Flesh Perish, the Demonic Heart Knows No Regret</h1>', '<h1 id="chapter-title">' + esc(entry.title) + '</h1>')
    .replace('<div class="chapter-number" id="chapter-number">01</div>', '<div class="chapter-number" id="chapter-number"' + (preface ? ' hidden' : '') + '>' + (preface ? '' : String(entry.number).padStart(2, '0')) + '</div>')
    .replace('<div class="chapter-label" id="chapter-label">CHAPTER <span id="hero-chapter">ONE</span></div>', '<div class="chapter-label" id="chapter-label">' + (preface ? 'AUTHOR’S PREFACE' : 'CHAPTER <span id="hero-chapter">' + entry.number + '</span>') + '</div>')
    .replace('<strong id="bar-chapter">CHAPTER 01</strong>', '<strong id="bar-chapter">' + (preface ? 'AUTHOR’S PREFACE' : 'CHAPTER ' + String(entry.number).padStart(2, '0')) + '</strong>')
    .replace('<span id="chapter-count">01 / 11</span>', '<span id="chapter-count">' + (preface ? 'BEFORE CHAPTER 01' : String(entry.number).padStart(2, '0') + ' / ' + String(chapters.length).padStart(2, '0')) + '</span>')
    .replace('id="previous-chapter" href="/reader/chapter-1/"', 'id="previous-chapter" href="' + previous + '"')
    .replace('id="next-chapter" href="/reader/chapter-2/"', 'id="next-chapter" href="' + next + '"')
    .replace('id="wiki-guide" href="/wiki/chapter-1/"', 'id="wiki-guide" href="/wiki/' + (preface ? 'authors-preface' : 'chapter-' + entry.number) + '/"')
    .replaceAll('https://ri.theomniarch.com.ng/chapter-1"', 'https://ri.theomniarch.com.ng/' + (preface ? 'preface' : 'chapter-' + entry.number) + '"')
    .replace('<article id="chapter-prose" class="chapter-prose" aria-live="polite"></article>', '<article id="chapter-prose" class="chapter-prose" aria-live="polite">' + paragraphs + '</article>');
  const readerSlug = preface ? 'preface' : 'chapter-' + entry.number;
  const readerRecord = readerShareBySlug.get(readerSlug);
  const shareDescription = searchDescription(readerRecord.summary || description);
  return readerMetaShell(shell, title, url, shareDescription, readerOgImage(readerSlug), 'article');
}
for (const chapter of context.window.READER_DATA.chapters) {
  if (!Number.isSafeInteger(chapter.number) || chapter.number < 1) throw new Error('Invalid reader chapter number');
  const target = path.join(out, 'reader', `chapter-${chapter.number}`, 'index.html');
  fs.mkdirSync(path.dirname(target), {recursive: true});
  const chapterShell = readerTextShell(chapter, 'Chapter ' + chapter.number + ': ' + chapter.title + ' · Reader', SITE + '/reader/chapter-' + chapter.number + '/', 'Read chapter ' + chapter.number + ' of Gu Zhen Ren, written by Gu Zhen Ren and translated by The Omniarch.', false);
  fs.writeFileSync(target, chapterShell);
}
const prefaceDir = path.join(out, 'reader', 'preface');
fs.mkdirSync(prefaceDir, {recursive:true});
const prefaceShell=readerTextShell(context.window.READER_PREFACE, 'Author’s Preface: ' + context.window.READER_PREFACE.title + ' · Reader', SITE + '/reader/preface/', 'Read Gu Zhen Ren’s author’s preface, translated by The Omniarch.', true);
fs.writeFileSync(path.join(prefaceDir,'index.html'),prefaceShell);
let generated = 0;
const written = new Set();
const pendingPages = [];
for (const slug of Object.keys(articles)) {
  const diskSlug = decodeURIComponent(slug);
  if (!/^[\p{L}\p{N}-]+$/u.test(diskSlug)) throw new Error(`Unsafe route: ${slug}`);
  const target = path.join(out, 'wiki', diskSlug, 'index.html');
  const ogImage = artworkOgImage(slug) || newsOgImage(slug) || wikiOgImage(slug);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, metaShell(slug, undefined, ogImage));
    generated++;
  } else {
    // Routes that ship a prebuilt article in the repository keep their authored
    // body, but still need a canonical and route-specific metadata.
    fs.writeFileSync(target, metaShell(slug, undefined, ogImage));
    generated++;
  }
  // An artist page with nothing imported must say why, with the real count
  // still waiting in Drive. A visitor should not read an empty collection as
  // an artist who made no art.
  const artistId = context.window.GZR_ARTIST_ROUTES[slug] || slug.replace(/^gallery-/, '');
  if (pending[artistId] && !importedCount[artistId]) {
    const p = pending[artistId];
    const note = '<section class="collection-pending"><h3>Not imported yet</h3>' +
      '<p>This collection holds ' + p.files + ' image ' + (p.files === 1 ? 'file' : 'files') +
      ' across ' + p.folders + ' source ' + (p.folders === 1 ? 'folder' : 'folders') +
      ' in the private Drive archive. None of them has been published yet.</p>' +
      '<p>They are queued behind checksum verification, content review and rights review, ' +
      'so they appear here one at a time as each file is accounted for. An artist with no ' +
      'images below has not been assessed as having no work; the import has not reached them yet.</p>' +
      '</section>';
    const file = target;
    let text = fs.readFileSync(file, 'utf8');
    if (text.includes('</body>')) text = text.replace('</body>', note + '</body>');
    else text += note;
    fs.writeFileSync(file, text);
    pendingPages.push(slug);
  }
  if (canonicalPageSlug(slug) === slug) written.add(slug);
}
// The former help page is a compatibility redirect, not a second indexed guide.
{
  const target = '/wiki/articles-using-the-encyclopaedia/';
  const alias = path.join(out, 'wiki', 'how-to-use', 'index.html');
  fs.mkdirSync(path.dirname(alias), {recursive: true});
  fs.writeFileSync(alias, '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<link rel="canonical" href="' + SITE + target + '">' +
    '<meta http-equiv="refresh" content="0; url=' + target + '">' +
    '<title>Site help</title><script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash.replace(/^#(start|explore|quotes-gallery|community|tag-pages|contribute)$/,"#help-$1"));</script>' +
    '</head><body><p>Help has moved to <a href="' + target + '">the encyclopaedia guide</a>.</p></body></html>\n');
}
// GitHub Pages has no server-side redirect rules. Give every former Images
// address a small redirect page, so existing deep links work on direct loads
// without duplicating the full app shell. JavaScript retains query and hash;
// the meta refresh and ordinary link also work when JavaScript is disabled.
let aliases = 0;
for (const slug of Object.keys(articles)) {
  if (slug !== 'gallery' && !slug.startsWith('gallery-')) continue;
  const oldSlug = slug.replace(/^gallery/, 'images');
  const target = '/wiki/' + canonicalPageSlug(slug) + '/';
  const alias = path.join(out, 'wiki', decodeURIComponent(oldSlug), 'index.html');
  fs.mkdirSync(path.dirname(alias), {recursive: true});
  fs.writeFileSync(alias, '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<link rel="canonical" href="https://reverendinsanity.com.ng' + target + '">' +
    '<meta http-equiv="refresh" content="0; url=' + target + '">' +
    '<title>Gallery</title><script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash);</script>' +
    '</head><body><p>This page has moved to <a href="' + target + '">Gallery</a>.</p></body></html>\n');
  aliases++;
}
// Old numbered artist URLs redirect to the canonical name-based routes.
for (const [oldSlug, newSlug] of Object.entries(context.window.GZR_ARTIST_LEGACY_ROUTES)) {
  for (const aliasSlug of [oldSlug, oldSlug.replace(/^gallery/, 'images')]) {
    const target = '/wiki/' + newSlug + '/';
    const alias = path.join(out, 'wiki', aliasSlug, 'index.html');
    fs.mkdirSync(path.dirname(alias), {recursive: true});
    fs.writeFileSync(alias, '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<link rel="canonical" href="' + SITE + target + '">' +
      '<meta http-equiv="refresh" content="0; url=' + target + '">' +
      '<title>Artist gallery</title>' +
      '<script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash);</script>' +
      '</head><body><a href="' + target + '">Artist gallery</a></body></html>\n');
    aliases++;
  }
}
for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  const directory = path.join(out, 'wiki', 'atoz', letter);
  fs.mkdirSync(directory, {recursive: true});
  written.add('atoz/' + letter);
  const matchingArticles = Object.keys(articles).filter(slug => !privateUtility(slug) && String(articles[slug].t || '').toUpperCase().startsWith(letter))
    .sort((a, b) => articles[a].t.localeCompare(articles[b].t));
  const content = matchingArticles.length ? '<ul class="index-list">' + matchingArticles.map(slug =>
    '<li><a href="/wiki/' + esc(slug) + '/">' + esc(slug === 'reverend-insanity' ? '《Gu Zhen Ren》' : articles[slug].t) + '</a></li>').join('') + '</ul>' : '<p>No articles under this letter yet.</p>';
  fs.writeFileSync(path.join(directory, 'index.html'), metaShell(null, {
    slug: 'atoz/' + letter, content,
    t: 'Articles beginning with ' + letter,
    d: 'Browse Gu Zhen Ren Encyclopaedia articles beginning with ' + letter + ', covering Reverend Insanity and its community.'
  }));
}
// Unknown routes still load the client router; GitHub returns HTTP 404 for these.
// Use the same versioned assets as every other exported shell.
fs.writeFileSync(path.join(out, '404.html'), shellHtml);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
// Enable only at custom-domain cutover, not for the github.io smoke test.
if (process.argv.includes('--custom-domain')) {
  fs.writeFileSync(path.join(out, 'CNAME'), 'reverendinsanity.com.ng\n');
}
// The sitemap had drifted to 55 hand-written routes while the site served over
// two thousand. Regenerate it from the routes that were actually written so a
// page can never exist without being listed.
const priority = slug => slug === 'reverend-insanity' ? '1.0'
  : /^(chapter|volume)-/.test(slug) ? '0.7'
  : /^gallery/.test(slug) ? '0.5' : '0.8';
const readerUrls = ['/reader/', '/reader/preface/', ...context.window.READER_DATA.chapters.map(chapter => '/reader/chapter-' + chapter.number + '/')];
const publicImagePages = new Map();
for (const file of context.window.GZR_GALLERY.files) {
  const slug = 'gallery-file-' + file.id;
  // Mature and collection-AI-labelled artwork stays out of Google Images,
  // and alternate source records that canonicalize to the same artwork must
  // not create duplicate entries.
  if (!file.mature && file.method !== 'collection-labelled AI' && file.image && written.has(slug) && canonicalPageSlug(slug) === slug &&
      fs.existsSync(path.join(out, file.image.replace(/^\//, '')))) {
    publicImagePages.set(slug, file);
  }
}
const imageXml = file => {
  const caption = [file.title, ...(file.subjects || [])].filter(Boolean).join(' · ');
  return '<image:image><image:loc>' + SITE + esc(file.image) + '</image:loc>' +
    '<image:title>' + esc(file.title) + '</image:title>' +
    (caption ? '<image:caption>' + esc(caption) + '</image:caption>' : '') +
    '</image:image>';
};
const urls = [...written].sort().map(slug =>
  '  <url><loc>' + SITE + '/wiki/' + slug + '/</loc>' +
  '<priority>' + priority(slug) + '</priority>' +
  (publicImagePages.has(slug) ? imageXml(publicImagePages.get(slug)) : '') + '</url>').join('\n');
fs.writeFileSync(path.join(out, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
  '  <url><loc>' + SITE + '/</loc><priority>1.0</priority></url>\n' +
  urls + '\n' + readerUrls.map(route => '  <url><loc>' + SITE + route + '</loc></url>').join('\n') + '\n</urlset>\n');
console.log(`Exported ${Object.keys(articles).length} article routes (${generated} shells) and ${aliases} legacy Gallery redirects to dist/`);
console.log(`Each route carries its own title, description and canonical; sitemap lists ${written.size + readerUrls.length + 1} URLs and ${publicImagePages.size} safe image entries.`);
console.log(`${pendingPages.length} artist pages state that their collection is still queued, not empty.`);
