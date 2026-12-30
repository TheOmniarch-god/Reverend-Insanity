'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const catalogue=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
const published=JSON.parse(fs.readFileSync('js/gallery-data.js','utf8').match(/window\.GZR_GALLERY = (\{.*\});/)[1]);
const manifest=fs.readFileSync('research/art/manifest/rednote-fang-yuan-batch-2026-11.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(manifest.length,20,'all user-supplied images are accounted for');
assert.equal(new Set(catalogue.artists.map(a=>a.id)).size,catalogue.artists.length,'artist IDs are unique');
const artistIds=new Set(manifest.map(x=>x.artistRecord));
assert.equal(artistIds.size,13,'repeated Rednote handles share one conservative provenance entry');
for(const entry of manifest){
  const file=catalogue.files.find(f=>f.id===entry.artworkId);
  assert(file,`catalogue contains ${entry.sourceFilename}`);
  assert.equal(file.artist,entry.artistRecord);
  assert.equal(file.sourceId,entry.sourceId);
  assert.equal(file.sourceId.startsWith('user-submitted:rednote:'),true);
  assert.deepEqual(file.categories,['characters']);
  assert.deepEqual(file.subjects,entry.subjects);
  assert.equal(file.work,'reverend-insanity');
  assert(file.creatorCreditBasis.includes('Unverified Rednote account handle'));
  assert(file.originalFilename===entry.sourceFilename);
  assert(/^[0-9a-f]{64}$/.test(entry.sourceSha256));
  for(const asset of [file.image,file.thumbnail])assert(fs.existsSync('.'+asset),`${asset} exists`);
  const publicFile=published.files.find(f=>f.id===file.id);
  assert(publicFile,`${file.title} is in Recent uploads`);
  assert(!('originalFilename' in publicFile));
  assert(!('creatorCreditBasis' in publicFile));
  assert(!/^https?:/.test(publicFile.sourceId),'no original post URL is invented');
}
assert.deepEqual(published.files.slice(-20).map(f=>f.id),manifest.map(x=>x.artworkId),'batch is appended in the supplied order');
const bai=manifest.find(x=>x.originalPostTitle==='白凝冰·阴阳转生');
assert(bai);assert.deepEqual(bai.subjects,['Fang Yuan','Bai Ning Bing']);
assert.equal(manifest.filter(x=>x.subjects.includes('Bai Ning Bing')).length,1,'Bai Ning Bing is only additionally tagged on the named image');
for(const title of ['不过是色诱罢了','方源啊，方源','早岁已知世事艰']){
  const group=manifest.filter(x=>x.originalPostTitle===title);
  assert(group.length>1);
  const records=group.map(x=>catalogue.files.find(f=>f.id===x.artworkId));
  for(const record of records)assert(record.related.some(id=>records.some(other=>other.id===id)),'carousel parts remain related');
}
assert(fs.readFileSync('js/gallery.js','utf8').includes('The original post URL was not included with the supplied image.'));
console.log('PASS: 20 Rednote images, cautious source attribution, character tags, optimized assets, and Recent uploads order');
