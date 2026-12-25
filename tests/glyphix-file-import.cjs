'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const catalogue=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
const publicData=JSON.parse(fs.readFileSync('js/gallery-data.js','utf8').match(/window\.GZR_GALLERY = (\{.*\});/)[1]);
const manifest=fs.readFileSync('research/art/manifest/glyphix-file-import.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(manifest.length,13,'all thirteen source images are accounted for');
assert(!fs.existsSync('manual-download/glyphix-file/test.jpg'),'temporary duplicate is removed');
const version=crypto.createHash('sha256').update(fs.readFileSync('js/gallery-data.js')).digest('hex').slice(0,16);
const galleryHtml=fs.readFileSync('wiki/gallery/index.html','utf8');
assert(galleryHtml.includes(`/js/gallery-data.js?v=${version}`),'gallery page cache-busts the current data bundle');
assert(fs.readFileSync('js/gallery-loader.js','utf8').includes(`/js/gallery-data.js?v=${version}`),'dynamic gallery loader uses the same cache-busted bundle');
const ids=[];
for(const item of manifest){
  const record=catalogue.files.find(f=>f.id===item.artworkId);
  assert(record,`catalogue has ${item.filename}`);
  assert.equal(record.originalFilename,item.filename);
  assert.equal(record.sourceId,item.sourceId);
  assert(record.sourceId.startsWith('https://github.com/TheOmniarch-god/Glyphix/blob/main/file/'));
  assert.deepEqual(record.subjects,item.subjects,`reviewed subjects for ${item.filename}`);
  assert(record.creatorCreditBasis.includes('verified creator attribution'));
  assert(record.creatorCreditBasis.includes('No license'));
  const artist=catalogue.artists.find(a=>a.id===record.artist);
  assert(artist.name.includes(item.account),`Gallery artist/account label preserves ${item.account}`);
  assert(fs.existsSync(`.${record.image}`),`full-size derivative exists for ${item.filename}`);
  assert(fs.existsSync(`.${record.thumbnail}`),`thumbnail exists for ${item.filename}`);
  const published=publicData.files.find(f=>f.id===record.id);
  assert(published,`public gallery includes ${item.filename}`);
  assert(!('creatorCreditBasis' in published),'provenance note stays in source catalogue, not public data');
  ids.push(record.id);
}
assert.deepEqual(publicData.files.slice(-13).map(f=>f.id),ids,'all thirteen Glyphix artworks are at the Recent uploads end in source order');
const newestSix=['art-541dd93d51847b99','art-f3bee2fc69d09a3e','art-879821eed6707b95','art-2bc06fa11c508596','art-f9b7c721be0dbbe5','art-3acf7d67d02383b8'];
for(const id of newestSix){
  const record=catalogue.files.find(f=>f.id===id);
  assert.deepEqual(record.categories,['characters'],`${record.title} is filed under Characters`);
  assert.deepEqual(record.subjects,['Fang Yuan'],`${record.title} is indexed under Fang Yuan`);
}
const suppliedArtists={
  'art-a05c507d3841d92a':'artist-130',
  'art-ba2ba0c70bc784b8':'artist-131',
  'art-541dd93d51847b99':'artist-131',
  'art-f9b7c721be0dbbe5':'artist-123',
  'art-879821eed6707b95':'artist-020'
};
for(const [id,artistId] of Object.entries(suppliedArtists)){
  const record=catalogue.files.find(f=>f.id===id);
  assert.equal(record.artist,artistId,`${record.title} reuses the matching supplied-inventory artist`);
  assert(catalogue.artists.some(a=>a.id===artistId),'artist profile exists');
}
assert.equal(catalogue.files.filter(f=>f.originalFilename==='test.jpg').length,0);
console.log('PASS: 13 Glyphix imports, source provenance, conservative identities, optimized assets, and Recent uploads');
