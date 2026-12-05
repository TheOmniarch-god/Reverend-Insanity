'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),ctx={window:{}};vm.createContext(ctx);
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc\s*=/.test(m[1])&&m[2].includes('window.OMNIARCH_'))vm.runInContext(m[2],ctx);
const a=ctx.window.OMNIARCH_ARTICLES;
for(const id of ['jiang-ya','green-bamboo-wine','gu-yue-village-inn','strength-gu','wisdom-gu','predicaments','river-of-time','vital-gu']){assert(a[id],id+' exists');assert(a[id].cat.length&&a[id].b.every(p=>/Ch\. \d+/.test(p)),id+' has categories and cited paragraphs');assert(a[id].see.every(s=>a[s]),id+' related pages exist');}
assert(a['aptitude-grades'].ib.some(r=>r[1].includes('20–39%')&&r[1].includes('80–99%')),'revised chapter 7 numbers');assert.equal(a['gu-yue-clan-leader'].t,'Gu Yue Bo');assert.equal(a['gu-yue-clan-leader'].artRoute,'art-bd8d94f72bccceeb');
assert(ctx.window.OMNIARCH_STATE.chapters[6].title.includes('Leaves His Treasure Behind'));
console.log('PASS: sourced new articles, related pages, chapter correction and credited artwork');
