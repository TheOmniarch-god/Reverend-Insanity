'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const audit = fs.readFileSync('research/art/manifest/aljabali-after-day50-gallery-import-2026-12.jsonl', 'utf8')
  .trim().split('\n').map(JSON.parse);
assert.equal(audit.length, 22, 'all supplied photos are accounted for');
const counts = Object.fromEntries(['published-new', 'duplicate-existing', 'duplicate-in-upload', 'already-imported']
  .map(status => [status, audit.filter(x => x.status === status).length]));
assert.deepEqual(counts, {
  'published-new': 21,
  'duplicate-existing': 1,
  'duplicate-in-upload': 0,
  'already-imported': 0,
});
assert.equal(audit.filter(x => x.matchVerdict === 'HIGH').length, 1);
assert.equal(audit.filter(x => x.matchVerdict === 'LOOK').length, 0,
  'no unresolved visual-match candidates were imported');

const catalogue = JSON.parse(fs.readFileSync('research/art/catalogue.json', 'utf8'));
const byId = new Map(catalogue.files.map(file => [file.id, file]));
const sourceIds = new Set(audit.filter(x => x.status === 'published-new').map(x => x.sourceId));
const newRecords = catalogue.files.filter(file => sourceIds.has(file.sourceId));
assert.equal(newRecords.length, 21);
const unknownArtistRecords = newRecords.filter(file => file.artist === 'artist-294');
const osotRecords = newRecords.filter(file => file.artist === 'artist-101');
assert.equal(unknownArtistRecords.length, 19);
assert.equal(osotRecords.length, 2);
assert(catalogue.artists.some(a => a.id === 'artist-294' && /Unknown artist.*aljabali388/.test(a.name)),
  'the poster account remains provenance, not an asserted artist');
assert(catalogue.artists.some(a => a.id === 'artist-101' && a.name === 'OSOT'));

const uncredited = unknownArtistRecords.filter(file => !file.sourceId.includes('/2134059048987197649/'));
assert(uncredited.every(file => file.categories.includes('fan-takes')));
assert(uncredited.filter(file => !file.sourceId.includes('/2136563491456598460/')).every(file => file.subjects.length === 0));
const bai = unknownArtistRecords.find(file => file.sourceId === 'https://x.com/aljabali388/status/2134059048987197649/photo/1');
assert(bai);
assert.deepEqual(bai.subjects, ['Bai Ning Bing'], 'only the explicitly named subject is assigned');
assert(bai.categories.includes('characters') && bai.categories.includes('fan-takes'));
assert(osotRecords.every(file => file.creatorCreditBasis.includes('caption says')),
  'OSOT credit is explicitly bounded to the supplied post-caption evidence');
assert(osotRecords.every(file => file.subjects.length === 0));
assert(osotRecords.every(file => file.categories.includes('fan-takes')));

const dupe = audit.find(x => x.status === 'duplicate-existing');
const dupeRecord = byId.get(dupe.artworkId);
assert(dupeRecord);
assert(dupeRecord.aliasSourceIds.includes(dupe.sourceId), 'the duplicate source URL remains discoverable as an alias');
assert.equal(dupeRecord.id, dupe.matchedArtworkId, 'keep the existing canonical artwork and its attribution');

const sandbox = {window: {GZR_GALLERY: null, OMNIARCH_ARTICLES: {}}};
vm.runInNewContext(fs.readFileSync('dist/js/gallery-data.js', 'utf8'), sandbox);
const publicRecords = sandbox.window.GZR_GALLERY.files;
const publicIds = new Set(publicRecords.filter(file => sourceIds.has(file.sourceId)).map(file => file.id));
assert.equal(publicIds.size, 21, 'all new artworks are included in the public gallery data');

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const unknownArtistPage = fs.readFileSync('dist/wiki/gallery-artist-unknown-artist-x-post-by-aljabali388/index.html', 'utf8');
const osotPage = fs.readFileSync('dist/wiki/gallery-artist-osot/index.html', 'utf8');
const fanPage = fs.readFileSync('dist/wiki/gallery-fan-takes/index.html', 'utf8');
const characterPage = fs.readFileSync('dist/wiki/gallery-characters/index.html', 'utf8');
assert(unknownArtistRecords.every(record => unknownArtistPage.includes(`/wiki/gallery-file-${record.id}/`)));
assert(osotRecords.every(record => osotPage.includes(`/wiki/gallery-file-${record.id}/`)));
assert(newRecords.every(record => fanPage.includes(`/wiki/gallery-file-${record.id}/`)));
assert(characterPage.includes(`/wiki/gallery-file-${bai.id}/`));

for (const record of newRecords) {
  const route = `gallery-file-${record.id}`;
  const url = `https://reverendinsanity.com.ng/wiki/${route}/`;
  assert(sitemap.includes(`<loc>${url}</loc>`), `${record.id} appears in sitemap`);
  const html = fs.readFileSync(path.join('dist/wiki', route, 'index.html'), 'utf8');
  assert(html.includes(`<link rel="canonical" href="${url}">`));
  assert(html.includes(record.title));
  assert(!/<meta\s+name=["']robots["'][^>]*noindex/i.test(html));
  assert(fs.existsSync(path.join('dist', record.image.slice(1))));
  assert(fs.existsSync(path.join('dist', record.thumbnail.slice(1))));
}
assert.equal(fs.readFileSync('sitemap.xml', 'utf8'), sitemap);
console.log('PASS: 22-photo post-Day-50 audit, 21 new records, one duplicate alias, evidence-bounded creator and subject credits, profile/category pages and sitemap');
