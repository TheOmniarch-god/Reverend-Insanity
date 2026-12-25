'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const routes=['reader/','reader/preface/',...Array.from({length:14},(_,i)=>`reader/chapter-${i+1}/`)];
for(const route of routes){
  assert(sitemap.includes('<loc>https://reverendinsanity.com.ng/'+route+'</loc>'),route);
  const html=fs.readFileSync('dist/'+route+'index.html','utf8');
  const dom=new JSDOM(html,{url:'https://reverendinsanity.com.ng/'+route,runScripts:'outside-only'}),w=dom.window,doc=w.document;
  assert(!doc.querySelector('meta[name="robots"][content*="noindex"]'),route);
  assert.equal(doc.querySelector('link[rel="canonical"]').href,'https://reverendinsanity.com.ng/'+route);
  const readerSlug=route==='reader/'?'index':route==='reader/preface/'?'preface':route.match(/chapter-\d+/)[0];
  const image=doc.querySelector('meta[property="og:image"]');
  assert(image.content.includes('/assets/share/reader-'+readerSlug+'.jpg?v='),route+' has its own share image');
  assert.equal(doc.querySelector('meta[name="twitter:image"]').content,image.content,route+' keeps OG and Twitter images in sync');
  assert.equal(doc.querySelector('meta[name="twitter:card"]').content,'summary_large_image');
  assert.equal(doc.querySelector('meta[property="og:image:width"]').content,'1200');
  assert.equal(doc.querySelector('meta[property="og:image:height"]').content,'1200');
  assert.equal(doc.querySelector('meta[property="og:url"]').content,'https://reverendinsanity.com.ng/'+route);
  if(route==='reader/')assert.match(doc.querySelector('meta[property="og:image:alt"]').content,/Gu Zhen Ren cover artwork/);
  assert(fs.existsSync('dist/assets/share/reader-'+readerSlug+'.jpg'));
  assert(doc.querySelector('#reader-share'),route+' has an in-reader share control');
  if(route==='reader/')assert.equal(doc.querySelectorAll('#library-chapter-list a').length,14);
  else {assert(doc.querySelectorAll('#chapter-prose p').length>10,route);assert(!doc.querySelector('#chapter-layout').hidden,route);}
  const before=[...doc.querySelectorAll('#chapter-prose p')].map(p=>[p.id,p.textContent,p.className]);
  for(const f of ['reader/chapters.js','reader/preface.js','reader/author-notes.js','reader/reader.js'])w.eval(fs.readFileSync(f,'utf8'));
  if(route==='reader/')assert.equal(doc.querySelectorAll('#library-chapter-list a').length,14,'library hydration does not duplicate links');
  else assert.deepEqual([...doc.querySelectorAll('#chapter-prose p')].map(p=>[p.id,p.textContent,p.className]),before,route+' hydration must preserve prose, paragraph anchors and formatting');
  dom.window.close();
}
assert(sitemap.includes('/wiki/account/</loc>')); console.log('PASS: all 14 chapters, the preface and library remain indexable, hydrate without changing prose, and retain paragraph anchors');
