'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{url:'https://example.test/wiki/fang-yuan/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const A=w.OMNIARCH_ARTICLES;
const fresh=['gu-yue-aunt','brother-feng','younger-brother-zhang','xiong-village','bai-village','gu-yue-academy','gu-chamber','gu-yue-clan-leaders-pavilion','spirit-spring','moon-orchid','spear-bamboo','black-wild-boar','fang-lineage-inheritance','gu-refinement','first-gu-yue-clan-leader','fourth-gu-yue-clan-leader','ten-great-mystical-gu'];
for(const id of fresh){assert(A[id],id);assert(A[id].cat.length,id+' category');assert(A[id].b.every(p=>/Ch\. \d+/.test(p)),id+' citations');assert(A[id].see.every(k=>A[k]),id+' cross-links');}
for(const [id,a] of Object.entries(A)){if(!a.sections)continue;assert(a.sections.every(s=>s.title&&s.paragraphs.every(p=>/Ch\. \d+/.test(p))),id+' section citations');}
assert(A['spring-autumn-cicada'].sections[0].paragraphs.join(' ').includes('speculates'));
assert.equal(A['granny-shen'].t,'Matron Shen');
assert(w.document.querySelector('.wiki-article-section h2').textContent==='Before rebirth');
assert(w.document.querySelector('.wiki-article-section .chapter-reference[href="/reader/chapter-1/"]'));
for(const [slug,label] of [['liquor-worm','Liquor Worm'],['flower-wine-monk','Flower-Wine Monk'],['qing-mao-mountain','Qing Mao Mountain'],['gu-yue-village','Gu Yue Village'],['fang-lineage-inheritance','the property left by his parents']]){
 const a=w.document.querySelector('.lead a.wiki-prose-link[href="/wiki/'+slug+'/"] , .wiki-article-section a.wiki-prose-link[href="/wiki/'+slug+'/"]');
 assert(a,slug+' inline link');assert.equal(a.textContent,label);assert.equal(w.document.querySelectorAll('.lead a.wiki-prose-link[href="/wiki/'+slug+'/"], .wiki-article-section a.wiki-prose-link[href="/wiki/'+slug+'/"]').length,1);
}
assert(!w.document.querySelector('.lead a.wiki-prose-link[href="/wiki/fang-yuan/"]'),'no self-link');
assert(!w.document.querySelector('.wiki-article-section').textContent.includes('[['),'no markup leaked');
assert(w.document.querySelector('.wiki-article-section').textContent.includes('Qing Mao Mountain'));
assert(w.document.querySelectorAll('.wiki-article-section')[1].textContent.includes('demonstrating Grade A aptitude'));

assert(w.document.querySelector('#wiki-side a[href="#section-before-rebirth"]'),'section appears in the actual contents');
w.history.replaceState(null,'','/wiki/gu-master/');w.dispatchEvent(new w.Event('route'));
const masterLead=w.document.querySelector('.lead').textContent;
assert(masterLead.includes('Fang Yuan’s primeval sea has not yet opened'),'identify the subject in Gu Master');
assert(!masterLead.includes('In Chapter 2 his primeval sea'),'no unexplained pronoun');
assert(w.document.querySelector('.lead a[href="/wiki/fang-yuan/"]'),'subject links to his article');
assert(A['gu-yue-dong-tu'].b[0].includes('Fang Yuan and Fang Zheng'),'uncle article identifies brothers');
assert(A['granny-shen'].b[0].includes('Fang Yuan and Fang Zheng’s aunt'),'Matron Shen article identifies household');
w.history.replaceState(null,'','/wiki/characters/');w.dispatchEvent(new w.Event('route'));assert(w.document.querySelector('a[href="/wiki/brother-feng"]'),'characters portal lists minor characters');
w.history.replaceState(null,'','/wiki/shen-cui/');w.dispatchEvent(new w.Event('route'));assert(w.document.querySelector('.infobox .ib-cap a[href="/wiki/gallery-file-art-61977d691e839e4f/"]'),'Shen Cui gallery attribution');
dom.window.close();console.log('PASS: chapter audit articles, citations, contents, character index and gallery credit');
