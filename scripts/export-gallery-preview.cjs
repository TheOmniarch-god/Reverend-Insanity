#!/usr/bin/env node
// Build the site normally first. Then isolate a noindex copy under a fixed prefix.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'dist');
const output = path.join(root, 'preview-dist');
const prefix = '/previews/gallery';
if (!fs.existsSync(path.join(input, 'index.html'))) throw new Error('Export dist first');
fs.rmSync(output, {recursive:true, force:true});
fs.cpSync(input, output, {recursive:true});
for (const name of ['CNAME','sitemap.xml','robots.txt','404.html']) fs.rmSync(path.join(output,name),{force:true});
function walk(dir) {
  for (const item of fs.readdirSync(dir,{withFileTypes:true})) {
    const file=path.join(dir,item.name);
    if (item.isDirectory()) {walk(file);continue;}
    if (!/\.(html|js|css)$/.test(item.name)) continue;
    let text=fs.readFileSync(file,'utf8');
    // Local assets and subject links must never escape to production.
    text=text.replace(/\/((?:assets|css|js|wiki)\/)/g,prefix+'/$1');
    if (item.name.endsWith('.html')) {
      text=text.replace(/<head\b[^>]*>/i,'$&\n<meta name="robots" content="noindex, nofollow, noarchive">');
      text=text.replace(/<link\b[^>]*rel="canonical"[^>]*>/gi,'');
    }
    if (file===path.join(output,'js','app.js')) {
      text=text.replaceAll('#'+prefix+'/wiki/', '#/wiki/');
      text=text.replace('var p = location.pathname;',`var p = location.pathname.replace('${prefix}', '') || '/';`);
      text=text.replace('if(path !== location.pathname)',`if(path.indexOf('${prefix}') !== 0) path = '${prefix}' + path;\n  if(path !== location.pathname)`);
      text=text.replaceAll("location.hash.slice(1)","'"+prefix+"' + location.hash.slice(1)");
    }
    fs.writeFileSync(file,text);
  }
}
walk(output);
const cname=path.join(output,'CNAME');
if (fs.existsSync(cname)) throw new Error('Preview must not contain a domain file');
console.log('Noindex preview ready for '+prefix+'/wiki/images/');
