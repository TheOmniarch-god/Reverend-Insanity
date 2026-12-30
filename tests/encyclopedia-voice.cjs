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
assert.match(text('qing-mao-mountain'),/home to Gu Yue Village and two other villages, Bai and Xiong/i);
assert.match(text('bai-village'),/one of the two villages besides Gu Yue on Green Thatch Mountain/i);
assert.doesNotMatch(a['bai-village'].b[0],/elders discuss Bai Ning Bing/i);
assert.match(a['bai-ning-bing'].b[0],/^Bai Ning Bing is a Gu Master of the Bai Clan/);
assert.match(text('xiong-village'),/one of the two villages besides Gu Yue on (?:\[\[qing-mao-mountain\|)?Green Thatch Mountain/i);
assert.match(a['xiong-village'].b[0],/^Xiong Village is one of the two villages besides Gu Yue on \[\[qing-mao-mountain\|Green Thatch Mountain\]\]/);
assert.equal((a['xiong-village'].sections||[]).length,0,'Xiong Village article avoids a dialogue recap');
for(const [key,lead] of Object.entries({
  'flower-wine-monk':/^Flower-Wine Monk was a demonic-path Gu Master/,
  'flower-wine-monk-treasure':/^Flower-Wine Monk’s inheritance is a trove/,
  'ten-great-mystical-gu':/^The Ten Great Mystical Gu are a group of Gu/,
  'righteous-path':/^The Righteous Path is represented by sects/,
  'demonic-path':/^The Demonic Path is followed by Fang Yuan/
})) assert.match(a[key].b[0],lead,`${key} opens with subject facts`);
assert.match(text('gu-yue-village'),/one of three villages on Green Thatch Mountain/i);
assert.match(text('fang-yuan'),/Fang Yuan calls Gu Yue Village.*“more like a cage” and says he will leave once he reaches Third Revolution/i);
assert.doesNotMatch(text('fang-yuan'),/not an objective description|not a physical feature/i);
assert.doesNotMatch(text('spear-bamboo'),/Liquor Worm|Dragon Pill Crickets|waterfall/i);
assert.match(text('spear-bamboo'),/straight.*sharp points/i);
assert.match(text('liquor-worm'),/pearly-white First Revolution Gu/i);
assert.doesNotMatch(text('liquor-worm'),/Chapter 13.*Chapter 14.*follows it upstream/i);
assert.match(text('mountain-waterfall'),/three days of rain/i);
assert.match(text('mountain-waterfall'),/dim red light fills the space.*fissures carry the sound/i);
assert.match(text('flower-wine-monk'),/In Chapter 16, Fang Yuan concludes/i);
assert.match(text('flower-wine-monk'),/later dies from Moon Shadow Gu’s effects/i);
assert.doesNotMatch(text('flower-wine-monk'),/do not confirm that any inheritance remains/i);
assert.match(text('flower-wine-monk-treasure'),/fifteen primeval stones.*dead plant Gu.*Liquor Worm/i);
assert.match(text('primeval-stones'),/bringing his total to seventeen/i);
assert.match(text('audiovisual-recording-gu'),/could record only once and was consumable/i);
assert.doesNotMatch(text('hidden-inheritances'),/does not prove|do not confirm/i);
assert.doesNotMatch(text('fang-zheng'),/not a measured refinement result/i);
assert.doesNotMatch(text('shen-cui'),/not an independently established motive/i);
assert.doesNotMatch(text('jiang-ya'),/not confirmed biographical facts/i);
assert.doesNotMatch(text('primeval-stones'),/not a universal fixed exchange rate/i);
assert.doesNotMatch(text('flower-wine-monk-treasure'),/not confirmation|has not yet established/i);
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
