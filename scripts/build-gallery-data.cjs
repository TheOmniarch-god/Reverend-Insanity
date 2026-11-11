// Generate public catalogue data from reviewed editorial records.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'research/art/catalogue.json'),'utf8'));
// Keep spoiler-bearing filenames in the research catalogue, not public data.
for (const file of data.files) if (file.hideOriginalFilename) delete file.originalFilename;
const register=fs.readFileSync(path.join(root,'research/art/register-pages.js'),'utf8');
fs.writeFileSync(path.join(root,'js/gallery-data.js'),'/* Artist inventory and imported collection. */\nwindow.GZR_GALLERY = '+JSON.stringify(data)+';\n'+register);
console.log(`Built catalogue: ${data.artists.length} artist entries, ${data.files.length} imported files`);
