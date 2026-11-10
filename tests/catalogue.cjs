const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
assert.equal(data.artists.length,228);
assert.equal(new Set(data.artists.map(a=>a.id)).size,228);
assert.equal(new Set(data.files.map(f=>f.id)).size,data.files.length);
const ctx={window:{OMNIARCH_ARTICLES:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/gallery-data.js','utf8'),ctx);
assert.equal(ctx.window.GZR_GALLERY.artists.length,228);
for(const a of data.artists){assert(ctx.window.OMNIARCH_ARTICLES['images-'+a.id]);assert(a.folderName);assert(a.tierFolderId);assert(['High','Mid','Low'].includes(a.tier));}
for(const f of data.files){
 assert(data.artists.some(a=>a.id===f.artist));
 assert(f.categories.every(c=>data.categories.some(x=>x.id===c)));
 assert(f.related.every(id=>data.files.some(x=>x.id===id)));
 assert(f.work==='reverend-insanity');assert(f.sourceId);assert(f.dimensions.every(n=>n>0));
 for(const key of ['image','thumbnail']){assert(f[key].startsWith('/assets/collection/'));assert(fs.existsSync('.'+f[key]));}
 assert(fs.existsSync('dist/wiki/images-file-'+f.id+'/index.html'));
}
const ai=data.files.filter(f=>f.method==='collection-labelled AI');assert(ai.length);assert(ai.every(f=>f.categories.includes('ai')&&f.categories.includes('others')&&f.categories.includes('gu')));
assert(data.files.some(f=>f.volume==='volume-1'&&f.placementEvidence==='source filename'));
for(const name of ['research','google_drive','tests','scripts'])assert(!fs.existsSync('dist/'+name));
console.log(`PASS: 228 artist records, ${data.artists.filter(a=>a.folderId).length} reconciled folder links, ${data.files.length} image records, categories, variants, source evidence and private-export isolation`);
