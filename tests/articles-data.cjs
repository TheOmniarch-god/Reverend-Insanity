const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{OMNIARCH_ARTICLES:{}}};vm.runInNewContext(fs.readFileSync('js/news-data.js','utf8'),c);
const all=c.window.OMNIARCH_NEWS;assert.equal(all.length,34);assert.equal(new Set(all.map(n=>n.slug)).size,34);assert.equal(new Set(all.map(n=>n.title)).size,34);
for(const n of all){assert(c.window.OMNIARCH_ARTICLES[n.slug],n.slug);assert(n.title && n.excerpt && n.body.length>=3,n.slug);assert(n.sources.length,n.slug+' has sources');assert(fs.existsSync('.'+n.cover),n.slug+' cover exists');if(n.author==='AI-assisted editorial draft'){assert(n.spoiler,n.slug+' has content notice');assert(n.body.filter(s=>s.startsWith('<p>')).length>=3,n.slug+' has multiple paragraphs');assert(n.date==='2026-11-15','publication date is not fictionalized');}}
console.log('PASS: 34 unique, routed articles with sources, images and notices');
