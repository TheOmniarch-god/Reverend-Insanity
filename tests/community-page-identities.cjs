'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {buildIndex, resolvePage, pages} = require('../scripts/community-page-identities.cjs');
assert(pages.some(page=>page.id==='wiki-chapter-14'&&page.canonicalPath==='/wiki/chapter-14/'),'Chapter 14 has a registered discussion identity');
assert(pages.some(page=>page.id==='wiki-chapter-15'&&page.canonicalPath==='/wiki/chapter-15/'),'Chapter 15 has a registered discussion identity');
assert(pages.some(page=>page.id==='wiki-moon-shadow-gu'&&page.canonicalPath==='/wiki/moon-shadow-gu/'),'Moon Shadow Gu has a registered discussion identity');
const commentBundle=fs.readFileSync('js/community-comments.js','utf8');
assert(commentBundle.includes('wiki-chapter-14')&&commentBundle.includes('/wiki/chapter-14/'),'production comments bundle includes Chapter 14');
assert.match(fs.readFileSync('community/migrations/034_register_chapter_14.sql','utf8'),/wiki-chapter-14.*\/wiki\/chapter-14\//s,'Chapter 14 has an idempotent backend registration migration');
assert.match(fs.readFileSync('community/migrations/035_register_chapter_15.sql','utf8'),/wiki-chapter-15.*\/wiki\/chapter-15\//s,'Chapter 15 has an idempotent backend registration migration');
assert.match(fs.readFileSync('community/migrations/036_register_moon_shadow_gu.sql','utf8'),/wiki-moon-shadow-gu.*\/wiki\/moon-shadow-gu\//s,'Moon Shadow Gu has an idempotent backend registration migration');
for (const page of pages) {
  const {id, canonicalPath} = page;
  assert.deepEqual(resolvePage(canonicalPath), {id, canonicalPath});
  assert.deepEqual(resolvePage(canonicalPath.slice(0, -1) + '?utm=test#comments'), {id, canonicalPath});
  assert.deepEqual(resolvePage('https://www.reverendinsanity.com.ng' + canonicalPath), {id, canonicalPath});
  assert.deepEqual(resolvePage('https://reverendinsanity.com.ng' + canonicalPath), {id, canonicalPath});
  assert(fs.existsSync('dist' + canonicalPath + 'index.html'), 'pilot path must exist in the static export: ' + canonicalPath);
}
for (const path of ['/wiki/fang-yuan/../qing-mao-mountain/', '/wiki/%66ang-yuan/', '//evil.example/wiki/fang-yuan/', 'https://evil.example/wiki/fang-yuan/', 'https://www.reverendinsanity.com.ng.evil.example/wiki/fang-yuan/', 'http://www.reverendinsanity.com.ng/wiki/fang-yuan/', '/reader/chapter-1/', '/wiki/not-in-pilot/', '/wiki/Fang-Yuan/', '/wiki/fang-yuan//', '/wiki\\fang-yuan/', ' /wiki/fang-yuan/']) assert.equal(resolvePage(path), null, path);
assert.throws(() => buildIndex([{id:'wiki-one', canonicalPath:'/wiki/a/', aliases:[]},{id:'wiki-two', canonicalPath:'/wiki/a/', aliases:[]}]), /duplicate/);
assert.throws(() => buildIndex([{id:'wiki-one', canonicalPath:'/wiki/a/', aliases:[]},{id:'wiki-one', canonicalPath:'/wiki/b/', aliases:[]}]), /duplicate/);
assert.throws(() => buildIndex([{id:'wiki-one', canonicalPath:'/wiki/a/', aliases:['/wiki/../b/']}]), /Invalid/);
assert.deepEqual(buildIndex([{id:'wiki-one', canonicalPath:'/wiki/a/', aliases:['/wiki/old-a/']}]).get('/wiki/old-a/'), {id:'wiki-one', canonicalPath:'/wiki/a/'});
console.log('PASS: pilot identities, canonical resolution, aliases and rejected paths');
