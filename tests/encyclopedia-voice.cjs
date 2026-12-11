'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const articleScript=html.match(/<script id="omniarch-articles">([\s\S]*?)<\/script>/)[1];
const context={window:{}};vm.runInNewContext(articleScript,context);
const a=context.window.OMNIARCH_ARTICLES;
assert.match(a['five-regions'].b[0],/^The Central Continent and the Southern Border are regions/);
assert.match(a['five-regions'].b[0],/migrated from the Central Continent to the Southern Border \(Ch\. 4\)/);
for(const key of ['five-regions','locations','clans','characters','contents']){
  const text=[...(a[key].b||[]),...(a[key].ib||[]).flat()].join(' ');
  assert(!/the translation (names|has drawn|introduces)/i.test(text),key);
}
assert(a['liquor-worm'].b.join(' ').includes('Ch.'));
console.log('PASS: neutral subject-led encyclopedia wording and chapter citations');
