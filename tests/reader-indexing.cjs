'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const routes=['reader/','reader/preface/',...Array.from({length:13},(_,i)=>`reader/chapter-${i+1}/`)];
for(const route of routes){
  assert(sitemap.includes('<loc>https://reverendinsanity.com.ng/'+route+'</loc>'),route);
  const html=fs.readFileSync('dist/'+route+'index.html','utf8');
  const dom=new JSDOM(html,{url:'https://reverendinsanity.com.ng/'+route,runScripts:'outside-only'}),w=dom.window,doc=w.document;
  assert(!doc.querySelector('meta[name="robots"][content*="noindex"]'),route);
  assert.equal(doc.querySelector('link[rel="canonical"]').href,'https://reverendinsanity.com.ng/'+route);
  if(route==='reader/')assert.equal(doc.querySelectorAll('#library-chapter-list a').length,13);
  else {assert(doc.querySelectorAll('#chapter-prose p').length>10,route);assert(!doc.querySelector('#chapter-layout').hidden,route);}
  const before=[...doc.querySelectorAll('#chapter-prose p')].map(p=>[p.id,p.textContent,p.className]);
  for(const f of ['reader/chapters.js','reader/preface.js','reader/author-notes.js','reader/reader.js'])w.eval(fs.readFileSync(f,'utf8'));
  if(route==='reader/')assert.equal(doc.querySelectorAll('#library-chapter-list a').length,13,'library hydration does not duplicate links');
  else assert.deepEqual([...doc.querySelectorAll('#chapter-prose p')].map(p=>[p.id,p.textContent,p.className]),before,route+' hydration must preserve prose, paragraph anchors and formatting');
  dom.window.close();
}
assert(sitemap.includes('/wiki/account/</loc>')); console.log('PASS: all 13 chapters, the preface and library remain indexable, hydrate without changing prose, and retain paragraph anchors');
