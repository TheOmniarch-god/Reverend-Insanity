'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const manifestPath = 'research/art/manifest/aljabali-days01-50-gallery-import-2026-12.jsonl';
const manifest = fs.readFileSync(manifestPath, 'utf8').trim().split('\n').map(JSON.parse);
const counts = Object.fromEntries(['published-new', 'duplicate-existing', 'duplicate-in-upload', 'already-imported']
  .map(status => [status, manifest.filter(x => x.status === status).length]));
assert.equal(manifest.length, 221, 'all photos in both supplied archives are accounted for');
assert.deepEqual(counts, {
  'published-new': 173,
  'duplicate-existing': 47,
  'duplicate-in-upload': 1,
  'already-imported': 0,
});

const catalogue = JSON.parse(fs.readFileSync('research/art/catalogue.json', 'utf8'));
const originalSourceIds = new Set(manifest.filter(x => x.status === 'published-new').map(x => x.sourceId));
const newRecords = catalogue.files.filter(file => originalSourceIds.has(file.sourceId));
assert.equal(newRecords.length, 173);
assert(catalogue.artists.some(a => a.id === 'artist-294' && /Unknown artist.*aljabali388/.test(a.name)),
  'poster account is shown only as uncredited-source provenance');
assert(newRecords.every(file => file.categories.includes('fan-takes')));
assert(newRecords.every(file => file.subjects.length > 0), 'the revised artwork labels identify the characters or named subjects');
assert(newRecords.every(file => !/\bday\s*\d+\b|\bimage\s+\d+\b/i.test(file.title)), 'archive day/image numbers are not gallery titles');
assert.equal(catalogue.files.find(file => file.id === 'art-56bc386381075ed8').subjects[0], 'Fang Yuan');
assert.equal(catalogue.files.find(file => file.id === 'art-14c24d86d8a89ea4').title, 'Fang Yuan');
assert(newRecords.every(file => /^https:\/\/x\.com\/aljabali388\/status\/\d+\/photo\/\d+$/.test(file.sourceId)));

const sandbox = {window: {GZR_GALLERY: null, OMNIARCH_ARTICLES: {}}};
vm.runInNewContext(fs.readFileSync('dist/js/gallery-data.js', 'utf8'), sandbox);
const publicRecords = sandbox.window.GZR_GALLERY.files;
const publicArtist = sandbox.window.GZR_GALLERY.artists.find(a => a.id === 'artist-294');
assert(publicArtist);
const publicIds = new Set(publicRecords.filter(file => originalSourceIds.has(file.sourceId)).map(file => file.id));
assert.equal(publicIds.size, 173);

const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
const artistRoute = 'gallery-artist-unknown-artist-x-post-by-aljabali388';
assert(sitemap.includes(`<loc>https://reverendinsanity.com.ng/wiki/${artistRoute}/</loc>`),
  'uncredited-source artist page is listed in sitemap');
const artistPage = fs.readFileSync(path.join('dist/wiki', artistRoute, 'index.html'), 'utf8');
const categoryPage = fs.readFileSync('dist/wiki/gallery-fan-takes/index.html', 'utf8');
assert(artistPage.includes('Unknown artist (X post by @aljabali388)'));
assert(newRecords.every(record => artistPage.includes(`/wiki/gallery-file-${record.id}/`)),
  'the source-artist page links every new artwork');
assert(newRecords.every(record => categoryPage.includes(`/wiki/gallery-file-${record.id}/`)),
  'the Fan takes category page links every new artwork');
assert(!/<meta\s+name=["']robots["'][^>]*noindex/i.test(artistPage));

for (const record of newRecords) {
  const route = `gallery-file-${record.id}`;
  const url = `https://reverendinsanity.com.ng/wiki/${route}/`;
  assert(sitemap.includes(`<loc>${url}</loc>`), `${record.id} appears in sitemap`);
  const html = fs.readFileSync(path.join('dist/wiki', route, 'index.html'), 'utf8');
  assert(html.includes(`<link rel="canonical" href="${url}">`), `${record.id} has its self-canonical`);
  const htmlTitle = record.title.replace(/&/g, '&amp;').replace(/'/g, '&#39;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  assert(html.includes(htmlTitle), `${record.id} has its source-based title`);
  assert(!/<meta\s+name=["']robots["'][^>]*noindex/i.test(html), `${record.id} must not be noindex`);
  assert(fs.existsSync(path.join('dist', record.image.slice(1))), `${record.id} full image is exported`);
  assert(fs.existsSync(path.join('dist', record.thumbnail.slice(1))), `${record.id} thumbnail is exported`);
}

const sourceSitemap = fs.readFileSync('sitemap.xml', 'utf8');
assert.equal(sourceSitemap, sitemap, 'source sitemap matches the generated sitemap');
console.log('PASS: 173 new archive artworks, duplicate ledger, source-only attribution, gallery pages, canonicals, images and sitemap');
