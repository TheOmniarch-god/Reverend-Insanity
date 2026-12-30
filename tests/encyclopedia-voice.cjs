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

const text=key=>[...(a[key].b||[]),...(a[key].ib||[]).map(row=>row.join(' ')),...(a[key].sections||[]).flatMap(s=>s.paragraphs||[])].join(' ');
assert.doesNotMatch(text('qing-mao-mountain'),/cage/i);
assert.match(text('fang-yuan'),/Fang Yuan calls Gu Yue Village.*“more like a cage” and says he will leave once he reaches Third Revolution/i);
assert.doesNotMatch(text('fang-yuan'),/not an objective description|not a physical feature/i);
assert.doesNotMatch(text('spear-bamboo'),/Liquor Worm|Dragon Pill Crickets|waterfall/i);
assert.match(text('spear-bamboo'),/straight.*sharp points/i);
assert.match(text('liquor-worm'),/pearly-white First Revolution Gu/i);
assert.doesNotMatch(text('liquor-worm'),/Chapter 13.*Chapter 14.*follows it upstream/i);
assert.match(text('mountain-waterfall'),/three days of rain/i);
assert.match(text('mountain-waterfall'),/Fang Yuan cannot identify its source/i);
assert.match(text('flower-wine-monk'),/In Chapter 16, Fang Yuan concludes/i);
assert.doesNotMatch(text('flower-wine-monk'),/The chapters do not reconcile/i);
assert.doesNotMatch(text('fang-yuan'),/History through Chapter|six-hour standoff/i);
assert.match(text('fang-yuan'),/Fang Yuan calls Gu Yue Village.*“more like a cage” and says he will leave once he reaches Third Revolution/i);
assert.doesNotMatch(text('fang-yuan'),/History through Chapter|six-hour standoff|History in chronological order/i);
assert.doesNotMatch(text('green-bamboo-wine'),/Jiang Ya smashes|hunters hesitate/i);
assert.doesNotMatch(text('gu-yue-village-inn'),/Fang Yuan gives the innkeeper|Jiang Ya confronts/i);
assert.doesNotMatch(text('dragon-pill-crickets'),/Fang Yuan runs through/i);
assert.doesNotMatch(text('primeval-stones'),/after buying.*last attempt.*only two primeval stones/i);
assert(a['audiovisual-recording-gu'],'Chapter 16 Gu has a dedicated article');
assert.match(text('audiovisual-recording-gu'),/records images and projects them with sound/i);
assert.match(text('audiovisual-recording-gu'),/light and sound/i);
for(const key of ['qing-mao-mountain','spear-bamboo','liquor-worm','mountain-waterfall','flower-wine-monk','fang-yuan','audiovisual-recording-gu']){
  for(const related of a[key].see||[]) assert(a[related],`${key} links to existing article ${related}`);
  assert.match(text(key),/Ch\. \d/ ,`${key} gives chapter evidence`);
}
for(const [key,page] of Object.entries(a)){
  const paragraphs=[...(page.b||[]),...(page.sections||[]).flatMap(section=>section.paragraphs||[])];
  for(const paragraph of paragraphs){
    for(const match of paragraph.matchAll(/\[\[([^|\]]+)(?:\|[^\]]*)?\]\]/g)) assert(a[match[1]],`${key} has valid wikilink ${match[1]}`);
  }
}
console.log('PASS: subject-led entries, attributed viewpoint, chapter evidence, Chapter 16 Gu article, and valid wikilinks');
