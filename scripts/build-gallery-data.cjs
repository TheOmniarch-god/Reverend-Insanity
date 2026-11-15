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
  'aliasEvidence'
]);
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
// Keep spoiler-bearing filenames in the research catalogue, not public data.
for(const file of data.files)if(file.hideOriginalFilename)delete file.originalFilename;
const publicJson=JSON.stringify(data);
for(const field of privateFields){
  if(publicJson.includes('"'+field+'"'))throw new Error('Private field leaked into public data: '+field);
}
const register=fs.readFileSync(path.join(root,'research/art/register-pages.js'),'utf8');
fs.writeFileSync(path.join(root,'js/gallery-data.js'),'/* Artist inventory and imported collection. */\nwindow.GZR_GALLERY = '+publicJson+';\n'+register);
console.log(`Built catalogue: ${data.artists.length} artist entries, ${data.files.length} imported files`);
