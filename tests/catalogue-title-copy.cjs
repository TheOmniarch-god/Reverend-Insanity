'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const catalogue=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
const context={window:{OMNIARCH_ARTICLES:{}}};
vm.createContext(context);
vm.runInContext(fs.readFileSync('js/gallery-data.js','utf8'),context);
const published=context.window.GZR_GALLERY;
const sourceById=new Map(catalogue.files.map(f=>[f.id,f]));
const publicById=new Map(published.files.map(f=>[f.id,f]));
assert.equal(publicById.size,sourceById.size,'all catalogue records publish');
for(const [id,source] of sourceById){
  assert.equal(publicById.get(id).title,source.title,'published title matches reviewed catalogue for '+id);
}
const expected={
  'art-1048b6a78fc0ee52':'Female Hairyman Who Raped Fang Zheng',
  'art-ed0a366e47a45cb9':'Female Hairyman Who Raped Fang Zheng, part 1',
  'art-a2d273b55ff53d65':'Female Hairyman Who Raped Fang Zheng, part 2',
  'art-25c5ab07c83feb9f':'Spectral Soul in Female Form',
  'art-5a1466e903ae105c':'Mao Li Qiu as a Human',
  'art-cc529c8c95b644b7':'Female Beastman, part 1',
  'art-fd5e90d4573bed46':'Bai Ning Bing in Dragonman Form, version 2',
  'art-0b4b84d77b83b668':'Fang Yuan as an Office Worker',
  'art-c3192c53b8f27506':'Fang Yuan’s A-Rank Advancement, part 1',
  'art-6b2fe53eee6029fb':'Fang Yuan Refines the Fixed Immortal Travel Gu',
  'art-0521f10ea046aec9':'Fang Yuan Refines a Fixed Immortal Gu'
};
for(const [id,title] of Object.entries(expected))assert.equal(publicById.get(id).title,title,'corrected display title '+id);
const bad=/(?:Fang Zheng['’]s Hairy Man woman|Hairyman \(female\) the one who raped|Spectral Soul woman|Mao Li Qiu if it was a human|\bGenderbend\b|\bOffice man\b|\(female\)|\[female\]|\[human\]|Desolate Ancien Moon|Fang Yuan A rank advancement|Fang Yuan Refine (?:Fixed Immortal|Travel) Gu)/i;
const remaining=published.files.filter(f=>bad.test(f.title)).map(f=>`${f.id}: ${f.title}`);
assert.equal(remaining.length,0,'legacy ungrammatical filename-style titles are not shown to readers: '+remaining.join('; '));
assert(!published.files.some(f=>/\bBai Ning Bing (?:dragonman|dragonmen|male)\b/i.test(f.title)),'Bai Ning Bing form titles use readable wording');
console.log(`PASS: ${Object.keys(expected).length} representative display-title corrections; ${published.files.length} public titles checked`);
