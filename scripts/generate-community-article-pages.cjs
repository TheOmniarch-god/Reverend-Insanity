'use strict';
// Derive commentable wiki content from the same route data used by the exporter.
// Gallery/artist pages, portals and policy pages are deliberately not discussions.
const fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'), app=fs.readFileSync('js/app.js','utf8');
const ctx={window:{addEventListener(){}},document:{addEventListener(){}},location:{pathname:'/',hash:''},history:{}};
vm.createContext(ctx);
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) if(!/\bsrc\s*=/.test(m[1])&&m[2].includes('window.OMNIARCH_')) vm.runInContext(m[2],ctx,{timeout:1000});
for(const file of ['js/gallery-data.js','js/news-data.js']) vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{timeout:1000});
const boundary='  /* ---- growth counters on the main page ---- */';
if(!app.includes(boundary))throw Error('Route generation boundary changed');
vm.runInContext(app.split(boundary)[0]+'\n})();',ctx,{timeout:1000});
const excluded=new Set(['about','privacy','terms-of-service']);
const pages=Object.entries(ctx.window.OMNIARCH_ARTICLES).filter(([slug,a])=>!a.index&&!excluded.has(slug)&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)).map(([slug])=>({id:'wiki-'+slug,canonicalPath:'/wiki/'+slug+'/',aliases:[]})).sort((a,b)=>a.id.localeCompare(b.id));
if(!pages.length||!pages.some(p=>p.id==='wiki-fang-yuan')||!pages.some(p=>p.id==='wiki-spring-autumn-cicada')||!pages.some(p=>p.id==='wiki-qing-mao-mountain'))throw Error('Missing expected articles');
const output=JSON.stringify({version:1,status:'generated-content',pages},null,2)+'\n';
if(process.argv.includes('--check')){if(fs.readFileSync('community/page-identities.json','utf8')!==output)throw Error('Article registry is out of date');}
else fs.writeFileSync('community/page-identities.json',output);
console.log(`${pages.length} article and post identities`);
