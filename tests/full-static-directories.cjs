'use strict';
// Run after export. Compare crawlable HTML with the same content after hydration.
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
function exported(slug){return new JSDOM(fs.readFileSync('dist/wiki/'+slug+'/index.html','utf8')).window.document;}
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/about/',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
for(const slug of ['about','privacy','terms-of-service']){
  w.history.replaceState(null,'','/wiki/'+slug+'/');w.dispatchEvent(new w.Event('route'));
  const stat=exported(slug).querySelector('#wiki-article'), live=w.document.querySelector('#wiki-article');
  assert.equal(stat.textContent,live.textContent,slug+' static information matches browser');
  assert.deepEqual([...stat.querySelectorAll('a')].map(a=>a.getAttribute('href')),[...live.querySelectorAll('a')].map(a=>a.getAttribute('href')),slug+' links match');
}
const about=exported('about').querySelector('#wiki-article');
for(const text of ['Tolkien Gateway','A Wiki of Ice and Fire','Bulbapedia','Skyfarrow and ChibiGeneral','The Omniarch Translations'])assert(about.textContent.includes(text),text);
for(const slug of ['contents','chapters','characters','gu','cultivation','locations','clans','timeline','glossary','community','adaptations','gallery']){
  w.history.replaceState(null,'','/wiki/'+slug+'/');w.dispatchEvent(new w.Event('route'));
  const live=w.document.querySelector('#wiki-article'), stat=exported(slug).querySelector('#wiki-article');
  const links=el=>new Set([...el.querySelectorAll('a[href^="/wiki/"], a[href^="/reader/"]')].map(a=>a.getAttribute('href')));
  const source=links(live), actual=links(stat);for(const href of source)assert(actual.has(href),slug+' missing '+href);
  assert(actual.size>=3,slug+' has navigable public links');
}
for(const slug of ['quotes','quotes-volume-1','quotes-volume-1-fang-yuan','author-writing-1753','authors-archive','community-kodoku','discussion-center']){
  w.history.replaceState(null,'','/wiki/'+slug+'/');w.dispatchEvent(new w.Event('route'));
  const stat=exported(slug).querySelector('#wiki-article'),live=w.document.querySelector('#wiki-article');
  assert.equal(stat.textContent,live.textContent,slug+' static text matches browser');
}
assert(exported('articles').querySelector('#wiki-article').textContent.includes('The Eight Honours and Eight Disgraces'));
assert(exported('videos').querySelector('#wiki-article .donghua-card'), 'videos are present without JavaScript');
assert(exported('menu').querySelector('#wiki-article a[href="/wiki/contents/"]'), 'menu has crawlable navigation');
assert(exported('gallery-artist-kodoku-studio').querySelector('#wiki-article a[href^="/wiki/gallery-file-"]'), 'artist gallery links are crawlable');
for(const slug of ['quotes-volume-1','quotes-volume-1-fang-yuan']){
 const doc=exported(slug);assert(doc.querySelector('#wiki-article').textContent.includes('I shall yet remain a demon in the life to come!'));assert(!doc.querySelector('meta[name=robots][content*=noindex]'));
}
assert(fs.readFileSync('dist/reader/chapter-1/index.html','utf8').includes('I shall yet remain a demon in the life to come!'));
assert(fs.readFileSync('dist/sitemap.xml','utf8').includes('/wiki/quotes-volume-1-fang-yuan/'));
const cat=exported('category-characters').querySelector('#wiki-article');assert(cat.textContent.includes('Pages in this category')||cat.textContent.includes('Subcategories'));assert(cat.querySelectorAll('a').length>2);
const volume=exported('category-volume-1').querySelector('#wiki-article');assert(volume.textContent.includes('Chapters in reading order'));assert(volume.querySelector('a[href="/reader/chapter-1/"]'));
dom.window.close();console.log('PASS: full static information, directories and category links match browser content');

const oldHelp=exported('how-to-use');assert.equal(oldHelp.querySelector('link[rel=canonical]').href,'https://reverendinsanity.com.ng/wiki/articles-using-the-encyclopaedia/');assert(oldHelp.querySelector('meta[http-equiv=refresh]').content.includes('/wiki/articles-using-the-encyclopaedia/'));assert(!fs.readFileSync('dist/sitemap.xml','utf8').includes('/wiki/how-to-use/'));
