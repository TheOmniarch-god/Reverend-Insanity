'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
for(const route of ['reader/','reader/preface/','reader/chapter-1/','reader/chapter-13/']){
  assert(sitemap.includes('<loc>https://reverendinsanity.com.ng/'+route+'</loc>'),route);
  const html=fs.readFileSync('dist/'+route+'index.html','utf8');
  const dom=new JSDOM(html,{url:'https://reverendinsanity.com.ng/'+route,runScripts:'outside-only'}),w=dom.window,doc=w.document;
  assert(!doc.querySelector('meta[name="robots"][content*="noindex"]'),route);
  assert.equal(doc.querySelector('link[rel="canonical"]').href,'https://reverendinsanity.com.ng/'+route);
  if(route==='reader/')assert.equal(doc.querySelectorAll('#library-chapter-list a').length,13);
  else{assert(doc.querySelectorAll('#chapter-prose p').length>10,route);assert(!doc.querySelector('#chapter-layout').hidden,route);}
  const count=doc.querySelectorAll('#chapter-prose p').length;
  for(const f of ['reader/chapters.js','reader/preface.js','reader/author-notes.js','reader/reader.js'])w.eval(fs.readFileSync(f,'utf8'));
  if(route==='reader/')assert.equal(doc.querySelectorAll('#library-chapter-list a').length,13,'library hydration does not duplicate links');
  else assert.equal(doc.querySelectorAll('#chapter-prose p').length,count,'hydration does not duplicate paragraphs');
  dom.window.close();
}
assert(sitemap.includes('/wiki/account/</loc>')); console.log('PASS: indexable reader routes, static prose and safe hydration');
