'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
function mount(url){const dom=new JSDOM(html,{url:'https://example.test'+url,runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));return dom;}
const archive=mount('/wiki/authors-archive/'),d=archive.window.document;
assert(!d.querySelector('.rail-band'));assert(d.querySelector('.rail'));
assert(d.querySelector('.wiki-view.is-author-archive'));
assert.equal(d.querySelectorAll('.archive-essay-link').length,9);
assert.equal(d.querySelectorAll('.archive-essay-card').length,0);
assert(d.querySelector('.archive-essay-link[href="/wiki/author-writing-326/"]'));
assert.equal(d.querySelectorAll('.archive-postscript-card').length,14);assert(!d.querySelector('#chapter-67 .archive-read'));assert(d.querySelector('#chapter-67 details a[href*="6420614"]'));assert.equal((d.querySelector('#chapter-35 blockquote').textContent.match(/PS:/g)||[]).length,2);
assert(d.querySelector('#chapter-postscripts').hidden);
d.querySelector('.archive-sections a[href="#chapter-postscripts"]').click();
assert(!d.querySelector('#chapter-postscripts').hidden);
let copied='';Object.defineProperty(archive.window.navigator,'clipboard',{value:{writeText(text){copied=text;return Promise.resolve();}}});
const note=d.querySelector('.archive-postscript-card');note.querySelector('[data-archive-copy]').click();assert.equal(copied,note.querySelector('blockquote').textContent.trim());archive.window.close();
for(const id of ['326','1318','1403','1753','1998','2060','2218','2250','2272']){
 const page=mount('/wiki/author-writing-'+id+'/'),doc=page.window.document,card=doc.querySelector('.archive-essay-card');
 assert(card && card.tagName==='ARTICLE',id);assert.equal(doc.querySelectorAll('.archive-essay-card').length,1);
 assert(card.querySelector('[data-archive-copy]').compareDocumentPosition(card.querySelector('.archive-writing-heading')) & page.window.Node.DOCUMENT_POSITION_FOLLOWING);
 assert(card.querySelector('.archive-writing-heading .archive-essay-type'));assert(card.querySelector('.archive-writing-heading strong'));
 assert(card.querySelector('.archive-author').textContent.includes('Author: Gu Zhen Ren'));
 assert(card.querySelector('.archive-source-details summary'),id+' source details');
 assert(card.querySelector('.archive-back')===null);
 let text='';Object.defineProperty(page.window.navigator,'clipboard',{value:{writeText(t){text=t;return Promise.resolve();}}});
 const en=card.querySelector('[data-writing-text=en]'),zh=card.querySelector('[data-writing-text=zh]'),toggle=card.querySelector('[data-writing-language]');
 assert(en.textContent.length>100&&zh.textContent.length>100);assert(!en.hidden&&zh.hidden);
 card.querySelector('[data-archive-copy]').click();assert(text.includes(en.querySelector('p').textContent));
 toggle.click();assert(en.hidden&&!zh.hidden);card.querySelector('[data-archive-copy]').click();assert(text.includes(zh.querySelector('p').textContent));
 if(id==='326'){assert(card.querySelector('a[href="https://cn.wa01.com/novel/pagea/guzhenren-guzhenren_3.html"]'));assert(card.querySelector('.archive-compiler-note').textContent.includes('Eight Honours and Eight Disgraces'));assert(!card.querySelector('.archive-commentary-jump'));assert(en.compareDocumentPosition(card.querySelector('.archive-compiler-note')) & page.window.Node.DOCUMENT_POSITION_FOLLOWING);assert(!text.includes('Compiler’s commentary'));}
 if(id==='1318'){const note=card.querySelector('.archive-compiler-note').textContent;assert(note.includes('original publication date has not been independently verified'));assert(!note.includes('archival claims'));assert(en.textContent.includes('《Gu Zhen Ren》 will simply be there'));assert(!en.textContent.includes('[Gu Zhen Ren]'));const detail=card.querySelector('.archive-source-details').textContent;assert(detail.includes('2016-07-02 03:51:00'));assert(detail.includes('第五卷：宿命大戰前奏（魔王縱橫）'));}
 if(id==='1403')assert(en.textContent.includes('character verses'));
 if(id==='1998'){
  for(const bad of ['06180409737','160520214313504','20180326214126112150','20180326214126112 150','car100 888','Ge Minqiang 28, 222 Zhui 50','Shenmi De Shouhu 94 100'])assert(!card.textContent.includes(bad),bad+' not published as fact');
  for(const phrase of ['car100888','戈敏強28222墜50','神秘的守護94100','numeric portion omitted'])assert(en.textContent.includes(phrase),phrase);
  assert.equal((zh.textContent.match(/ps：打問號的是錢查不到啦/g)||[]).length,1,'postscript appears once');
  assert(zh.textContent.includes('寒川遠［數字省略］幸運數字九77'));assert.equal((zh.textContent.match(/［數字省略］/g)||[]).length,3);
  const note=card.querySelector('.archive-compiler-note').textContent;for(const phrase of ['魔尊永生','第六卷：魔尊永恒','The Demon Venerable Lives Eternal','not independently verified'])assert(note.includes(phrase),phrase);
 }
 if(id==='2272'){
  assert(en.textContent.includes('around 13 chapters'));assert(!en.textContent.includes('10 to 30 chapters'));assert(en.textContent.includes('earlier chapters'));assert(en.textContent.includes('《Gu Zhen Ren》'));assert(en.textContent.includes('860,000 characters'));assert(en.textContent.includes('pictures'));assert(!zh.textContent.includes('166網'));const details=card.querySelector('.archive-source-details');assert(!details.open);for(const phrase of ['25 March 2019','13章左右','not establish the date or attribution','魔尊永恒','魔尊永生','166網'])assert(details.textContent.includes(phrase),phrase);
 }
 if(id==='2250'){
  assert(en.textContent.includes('full-platform recommendation'));assert(en.textContent.includes('《Gu Zhen Ren》'));assert.equal((en.textContent.match(/\[term missing from source\]/g)||[]).length,2);assert(en.textContent.includes('dismembers someone'));assert(en.textContent.includes('upload pictures'));assert(!en.textContent.includes('dismembers the guards'));assert(!en.textContent.includes('Master of Gu'));const details=card.querySelector('.archive-source-details');assert(!details.open);for(const phrase of ['5 March 2019','not independently verified','魔尊永恒','魔尊永生','吞噬tsxsw','河蟹'])assert(details.textContent.includes(phrase),phrase);
 }
 if(id==='2218'){
  assert(en.textContent.includes('Logo Sheji Dasai Di Yi Ming'));assert(en.textContent.includes('Shuyou [number omitted]'));assert(zh.textContent.includes('書友［數字省略］'));assert(!card.textContent.includes('20181210224945184'));assert(en.textContent.includes('[policy wording missing from the source]'));assert(!en.textContent.includes('monthly ticket threshold'));assert(en.textContent.includes('three major benefits'));
  const note=card.querySelector('.archive-source-details').textContent;for(const phrase of ['29 October 2024','early 2019','魔尊永恒','魔尊永生','descriptive label','privacy precaution'])assert(note.includes(phrase),phrase);
 }
 if(id==='2060'){
  assert(en.textContent.includes('Da Li Zhen Wu (True Warrior of Great Strength) is born'));assert(!en.textContent.includes('Great Strength True Martial'));assert(!en.textContent.includes('[《Gu Zhen Ren》]'));assert(en.textContent.includes('《Gu Zhen Ren》'));assert(card.querySelector('.archive-source-details').textContent.includes('大力真武體'));
  assert(en.textContent.includes('Myriad Year Battle Flying Car'));assert(en.textContent.includes("'dark novel' (黑暗文)"));assert(!en.textContent.includes('grimdark novel'));assert(en.textContent.includes('Qi Jue'));
  assert(!zh.textContent.includes('您已閱讀完'));const note=card.querySelector('.archive-source-details').textContent;assert(card.querySelector('.archive-compiler-note').textContent.includes('not been independently verified'));assert(!card.querySelector('.archive-source-details').open);
  for(const phrase of ['1 September 2018','not an independently verified','第六卷：魔尊永恒','魔尊永生','tentative','attribution and chronology'])assert(note.includes(phrase),phrase);
  assert(en.compareDocumentPosition(card.querySelector('.archive-compiler-note')) & page.window.Node.DOCUMENT_POSITION_FOLLOWING);
 }
 if(id==='1753'){
  assert(card.querySelector('a[href="https://www.69shuba.com/txt/1364/4698078"]'));assert(card.textContent.includes('redirect to the book landing page'));assert(en.textContent.includes('2. First-day and full subscriptions.'));assert(en.textContent.includes('3. Updates.'));assert(zh.textContent.includes('2求首订、全订。'));assert(!en.textContent.includes('first-day subscriptions; if results are strong'));
  for(const phrase of ['pronounced personal style','fellow traveller on the same path','my previous book.','left a novel unfinished','demon lord','《Gu Zhen Ren》'])assert(en.textContent.includes(phrase),phrase);
  const details=card.querySelector('.archive-source-details').textContent;
  for(const phrase of ['supplies items 2 and 3','Volume 1','Volume 5','has not been verified','第五卷：宿命大戰前奏（魔王縱橫）'])assert(details.includes(phrase),phrase);
  assert(zh.textContent.includes('带着强烈的个人风格'));
 }

 page.window.close();
}
const legacy=mount('/wiki/authors-archive/#writing-326');assert(legacy.window.document.querySelector('.archive-essay-card'));assert.equal(legacy.window.location.pathname,'/wiki/author-writing-326/');legacy.window.close();
const posts=mount('/wiki/articles/');assert(posts.window.document.querySelector('a.archive-portal-link[href="/wiki/authors-archive/"]'));posts.window.close();console.log('PASS: separate archive pages, bilingual copy, metadata, legacy links and postscripts');
