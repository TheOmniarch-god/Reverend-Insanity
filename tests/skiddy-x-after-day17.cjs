'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const catalogue=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
const publicData=JSON.parse(fs.readFileSync('js/gallery-data.js','utf8').match(/window\.GZR_GALLERY = (\{.*\});/)[1]);
const expected={
  20:{id:'art-2947c7af679b2f6e',url:'2132128022367281163/photo/1',title:'Fang Yuan — A Demon’s Heart Remains Unrepentant Even in Death',categories:['characters','scenes'],subjects:['Fang Yuan']},
  21:{id:'art-91394cf55a791811',url:'2132533995997159857/photo/1',title:'Reckless Savage',categories:['characters'],subjects:['Reckless Savage']},
  23:{id:'art-9a58d8b1a6e81fac',url:'2133138355932352866/photo/1',title:'Nirvana Fire Blazing Heaven Demoness',categories:['characters'],subjects:['Blazing Heaven Demoness']},
  24:{id:'art-6433666e8d2ee81e',url:'2133632759633772829/photo/1',title:'Red Lotus and Liu Shu Xian',categories:['characters'],subjects:['Red Lotus','Liu Shu Xian']},
  25:{id:'art-c49dc68a2def4543',url:'2133991108195897373/photo/2',title:'Footless Bird',categories:['beasts'],subjects:['Footless Bird']},
  26:{id:'art-a04bdd3d8892afe0',url:'2134342316681003141/photo/1',title:'Fang Yuan Refines Divine Travel Gu',categories:['characters','gu','cultivation','scenes'],subjects:['Fang Yuan','Divine Travel Gu']},
  27:{id:'art-a20db35c318f9ed9',url:'2134703970476335581/photo/1',title:'Star Constellation Immortal Venerable',categories:['characters'],subjects:['Star Constellation']},
  29:{id:'art-77c938e62c77ab76',url:'2135429581347893556/photo/1',title:'Duke Long',categories:['characters'],subjects:['Duke Long']},
  30:{id:'art-115f90aec782ff3a',url:'2135804763795226800',title:'Fang Yuan and Fang Zheng',categories:['characters'],subjects:['Fang Yuan','Fang Zheng']}
};
const day25photo1={id:'art-a356d722a282b801',url:'2133991108195897373/photo/1',title:'Fang Yuan and Bai Ning Bing — I Like the Footless Bird',categories:['characters','scenes','beasts'],subjects:['Fang Yuan','Bai Ning Bing','Footless Bird']};
function check(record,want,label){
  assert(record,`catalogue includes ${label}`);assert.equal(record.id,want.id);assert.equal(record.artist,'artist-149');
  assert.equal(record.title,want.title);assert.deepEqual(record.categories,want.categories);assert.deepEqual(record.subjects,want.subjects);
  assert(fs.existsSync(`.${record.image}`));assert(fs.existsSync(`.${record.thumbnail}`));
  const live=publicData.files.find(f=>f.id===record.id);assert(live,`public gallery includes ${label}`);
  assert(!('creatorCreditBasis' in live));assert(!('originalFilename' in live));
  return record;
}
for(const [day,want] of Object.entries(expected)){
  const source=`https://x.com/artSkiddy69/status/${want.url}`;
  check(catalogue.files.find(f=>f.sourceId===source),want,`Day ${day}`);
}
check(catalogue.files.find(f=>f.sourceId===`https://x.com/artSkiddy69/status/${day25photo1.url}`),day25photo1,'Day 25 photo 1');
const day30=expected[30],parts=catalogue.files.filter(f=>f.sourceId?.startsWith('https://x.com/artSkiddy69/status/2135804763795226800'));
assert.equal(parts.length,1,'Day 30 carousel is one gallery artwork, not four cards');
assert.deepEqual(parts[0].dimensions,[2400,1920],'Day 30 four-image composite dimensions');
const manifest=fs.readFileSync('research/art/manifest/skiddy-x-days-18-30.jsonl','utf8').trim().split('\n').map(JSON.parse);
const day30Parts=manifest.filter(x=>x.day===30&&x.composite==='day-30-composite-photos-1-4.jpg');
assert.equal(day30Parts.length,4,'manifest preserves the four source photo positions');
assert.deepEqual(day30Parts.map(x=>x.photoPosition),['1 of 4','2 of 4','3 of 4','4 of 4']);
assert(day30Parts.every(x=>x.artworkId===day30.id),'all Day 30 source photos point to the single composite record');
const skiddyBatch=[...Object.values(expected).filter(x=>x!==day30).map(x=>x.id),day25photo1.id,day30.id];
const batchStart=publicData.files.findIndex(f=>f.id===skiddyBatch[0]);
assert(batchStart>=0,'Skiddy batch starts in the public gallery');
assert.deepEqual(publicData.files.slice(batchStart,batchStart+skiddyBatch.length).map(f=>f.id),skiddyBatch,'the Skiddy posts remain contiguous in their chronological import order');
assert.equal(catalogue.files.filter(f=>f.title==='Bai Ning Bing'&&f.artist==='artist-149').length,1,'Day 18 remains a single record after duplicate review');
for(const id of ['2132053724520436134','2132820312635183555','2135077927868104845'])assert(!catalogue.files.some(f=>f.sourceId?.includes(id)),'non-Reverend-Insanity posts stay out of this batch');
console.log('PASS: character categories, Day 30 one-piece four-photo composite, exact source-photo mapping, recent ordering, and duplicate/exclusion decisions');
