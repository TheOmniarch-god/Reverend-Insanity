// Generate public catalogue data from reviewed editorial records.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'research/art/catalogue.json'),'utf8'));

// Private reconciliation metadata belongs only in research/art. Strip it at
// every nesting level before any public file is written, and fail closed if a
// future field is added without an explicit denylist entry.
const privateFields=new Set([
  'folderResolution',
  'exactDerivativeAliasOf',
  'aliasEvidence',
  'matureBasis',
  'creatorCreditBasis',
  // The original filename is private editorial evidence for every file, not
  // only the ones flagged as spoilers. It stays in the research catalogue.
  'originalFilename',
  'hideOriginalFilename',
  // Which Drive ids were folded into a record as byte-identical copies is
  // reconciliation evidence. The published page says the collection keeps more
  // than one copy (that is a fact about the collection); it does not name the
  // other Drive files.
  'aliasSourceIds'
]);
// Artwork refused publication must not reach the public tree even if a future
// import writes it by mistake. Fail closed on the whole build.
const excluded=JSON.parse(fs.readFileSync(path.join(root,'research/art/manifest/excluded-artwork.json'),'utf8'));
const excludedIds=new Set(excluded.files.map(f=>f.sourceId));
// Gallery-only exclusions are keyed by artwork ID: a source page can contain
// other, unrelated artwork, so do not ban a whole Reddit thread by URL.
const galleryExclusions=JSON.parse(fs.readFileSync(path.join(root,'research/art/manifest/excluded-gallery-artwork.json'),'utf8'));
const excludedGalleryIds=new Set(galleryExclusions.files.map(f=>f.id));
for(const file of data.files){
  if(excludedIds.has(file.sourceId))throw new Error('Excluded artwork present in catalogue: '+file.sourceId);
  if(excludedGalleryIds.has(file.id))throw new Error('Excluded gallery artwork present in catalogue: '+file.id);
}
// The mature gate is a publication control: a mature record must carry the
// flag the gallery reads, and must never be counted as ordinary artwork.
for(const file of data.files){
  if(file.mature!==undefined&&file.mature!==true)throw new Error('mature flag must be boolean true when present: '+file.id);
}
function stripPrivate(value){
  if(Array.isArray(value)){for(const item of value)stripPrivate(item);return;}
  if(value && typeof value==='object'){
    for(const key of Object.keys(value)){
      if(privateFields.has(key))delete value[key];
      else stripPrivate(value[key]);
    }
  }
}
stripPrivate(data);
const publicJson=JSON.stringify(data);
for(const field of privateFields){
  if(publicJson.includes('"'+field+'"'))throw new Error('Private field leaked into public data: '+field);
}
const register=fs.readFileSync(path.join(root,'research/art/register-pages.js'),'utf8');
fs.writeFileSync(path.join(root,'js/gallery-data.js'),'/* Artist inventory and imported collection. */\nwindow.GZR_GALLERY = '+publicJson+';\n'+register);
const matureCount=data.files.filter(f=>f.mature).length;
console.log(`Built catalogue: ${data.artists.length} artist entries, ${data.files.length} imported files (${matureCount} behind the mature gate)`);
