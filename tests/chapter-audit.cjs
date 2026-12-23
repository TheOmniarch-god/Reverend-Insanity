'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{url:'https://example.test/wiki/fang-yuan/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const A=w.OMNIARCH_ARTICLES;
assert.equal(A['fang-yuan'].t,'Gu Yue Fang Yuan');assert.equal(A['fang-zheng'].t,'Gu Yue Fang Zheng');
assert.equal(w.document.querySelector('#wiki-title').textContent,'Gu Yue Fang Yuan');
assert(w.document.querySelector('.lead').textContent.includes('protagonist of Gu Zhen Ren'),'rendered Fang Yuan introduction identifies the protagonist');
assert(!w.document.querySelector('.lead').textContent.includes('popularly known as Reverend Insanity'),'Fang Yuan lead does not include the novel title note');
assert(A['reverend-insanity'].b[0].includes('popularly known as Reverend Insanity'),'novel introduction names its popular title');
const fresh=['gu-yue-aunt','brother-feng','younger-brother-zhang','xiong-village','bai-village','gu-yue-academy','gu-chamber','gu-yue-clan-leaders-pavilion','spirit-spring','moon-orchid','spear-bamboo','black-wild-boar','fang-lineage-inheritance','gu-refinement','first-gu-yue-clan-leader','fourth-gu-yue-clan-leader','ten-great-mystical-gu'];
for(const id of fresh){assert(A[id],id);assert(A[id].cat.length,id+' category');assert(A[id].b.every(p=>/Ch\. \d+/.test(p)),id+' citations');assert(A[id].see.every(k=>A[k]),id+' cross-links');}
for(const [id,a] of Object.entries(A)){if(!a.sections)continue;assert(a.sections.every(s=>s.title&&s.paragraphs.every(p=>/Ch\. \d+/.test(p))),id+' section citations');}
assert(A['spring-autumn-cicada'].sections[0].paragraphs.join(' ').includes('speculates'));
assert.equal(A['granny-shen'].t,'Matron Shen');
assert.deepEqual(Array.from(A['fang-yuan'].sections,section=>section.title),['Personality','Cultivation and Gu','Knowledge and memory','Relationships','History through Chapter 13','Appearance'],'Fang Yuan is organized as a character entry followed by a bounded recap');
assert.deepEqual(Array.from(A['fang-zheng'].sections,section=>section.title),['Relationships and development','Aptitude and cultivation'],'Fang Zheng gets only the topics supported by his entry, not Fang Yuan’s outline');
assert(!A['fang-yuan'].ib.some(row=>row[0]==='Rank'),'omit a rank not established in the reviewed chapters');
assert(w.document.querySelector('.lead').textContent.includes('aims to reach Third Revolution'),'lead foregrounds identity and goal, not a scene-by-scene recap');
assert(w.document.querySelector('#section-history-through-chapter-13').parentElement.querySelector('.chapter-reference[href="/reader/chapter-1/"]'));
for(const [slug,label] of [['liquor-worm','Liquor Worm'],['flower-wine-monk','Flower-Wine Monk'],['qing-mao-mountain','Qing Mao Mountain'],['gu-yue-village','Gu Yue Village'],['fang-lineage-inheritance','the property left by his parents']]){
 const a=w.document.querySelector('.lead a.wiki-prose-link[href="/wiki/'+slug+'/"] , .wiki-article-section a.wiki-prose-link[href="/wiki/'+slug+'/"]');
 assert(a,slug+' inline link');assert.equal(a.textContent,label);assert.equal(w.document.querySelectorAll('.lead a.wiki-prose-link[href="/wiki/'+slug+'/"], .wiki-article-section a.wiki-prose-link[href="/wiki/'+slug+'/"]').length,1);
}
assert(!w.document.querySelector('.lead a.wiki-prose-link[href="/wiki/fang-yuan/"]'),'no self-link');
assert(w.document.querySelector('.wiki-article-section a[href="/wiki/gu-yue-dong-tu/"]'),'uncle identified and linked');
assert(w.document.querySelector('.lead a[href="/wiki/primeval-sea/"], .wiki-article-section a[href="/wiki/primeval-sea/"]'),'primeval sea linked in prose');
assert(w.document.querySelector('.infobox th a[href="/wiki/primeval-sea/"]'),'infobox primeval sea links to concept');
assert.equal(A['fang-yuan'].ib[0][0],'Name');
for(const id of ['fang-yuan','fang-zheng','gu-yue-shi','gu-yue-mo-bei','gu-yue-chi-cheng','bai-ning-bing','flower-wine-monk','jiang-ya']) assert(A['category-gu-masters'].members.includes(id),id+' is in Gu Masters');
for(const id of ['shen-cui','granny-shen','gu-yue-chen-bo','gu-yue-zao-xie','gu-yue-aunt']) assert(!A['category-gu-masters'].members.includes(id),id+' is not assumed a Gu Master');
assert(A['category-hidden-inheritances'].members.includes('flower-wine-monk-treasure'));
assert(!A['category-objects'].members.includes('fang-lineage-inheritance'));
assert(A['category-characters'].subcategories.includes('category-gu-masters'));
assert(A['category-gu-masters'].cat.includes('Characters'));
assert(A['category-objects'].subcategories.includes('category-property'));
assert(!A['category-objects'].subcategories.includes('category-hidden-inheritances'));
assert(A['category-inheritances'].subcategories.includes('category-hidden-inheritances'));
assert(A['category-objects'].subcategories.includes('category-treasures'));
assert(A['category-treasures'].members.includes('flower-wine-monk-treasure'));
assert(A['category-hidden-inheritances'].members.includes('flower-wine-monk-treasure'));
assert(A['category-objects'].members.includes('primeval-stones'));
assert(A['category-concepts'].subcategories.includes('category-cultivation'));
assert.equal(A['aptitude-grades'].t,'Aptitude');
assert(A['aptitude-grades'].sections.some(s=>s.title==='Aptitude grades'));
assert(!JSON.stringify(A['gu-yue-aunt']).includes('the brothers’ parents'));


assert(!w.document.querySelector('.wiki-article-section').textContent.includes('[['),'no markup leaked');
assert(w.document.querySelector('#section-cultivation-and-gu').parentElement.textContent.includes('Qing Mao Mountain'));
assert(w.document.querySelector('#section-cultivation-and-gu').parentElement.textContent.includes('forty-four percent'));
assert(w.document.querySelector('#section-relationships').parentElement.textContent.includes('pulls Fang Zheng from the river'));

assert(w.document.querySelector('#wiki-side a[href="#section-personality"]'),'character-focused sections appear in the actual contents');
assert(w.document.querySelector('#wiki-side a[href="#section-history-through-chapter-13"]'),'the recap remains a distinct, bounded section in the contents');
w.history.replaceState(null,'','/wiki/gu-master/');w.dispatchEvent(new w.Event('route'));
const masterLead=w.document.querySelector('.lead').textContent;
assert(masterLead.includes('Fang Yuan’s primeval sea has not yet opened'),'identify the subject in Gu Master');
assert(!masterLead.includes('In Chapter 2 his primeval sea'),'no unexplained pronoun');
assert(w.document.querySelector('.lead a[href="/wiki/fang-yuan/"]'),'subject links to his article');
assert(A['gu-yue-dong-tu'].b[0].includes('Fang Yuan and Fang Zheng'),'uncle article identifies brothers');
assert(A['granny-shen'].b[0].includes('Fang Yuan and Fang Zheng’s aunt'),'Matron Shen article identifies household');
w.history.replaceState(null,'','/wiki/contents/');w.dispatchEvent(new w.Event('route'));
assert(w.document.querySelector('#browse-categories a[href="/wiki/category-objects"]'),'objects discoverable');
assert(w.document.querySelector('#browse-categories a[href="/wiki/category-gu-masters"]'),'Gu Masters discoverable');
assert(w.document.querySelector('#browse-categories a[href="/wiki/category-hidden-inheritances"]'),'hidden inheritances discoverable');
assert(w.document.querySelector('.index-subject[href="/wiki/category-objects/"]'),'broader objects tile');
assert(w.document.querySelector('a[href="/wiki/the-legends-of-ren-zu"]'),'Legends remains indexed');
w.history.replaceState(null,'','/wiki/category-characters/');w.dispatchEvent(new w.Event('route'));
assert(w.document.querySelector('#sec-subcategories'),'subcategories displayed');
assert(w.document.querySelector('a[href="/wiki/category-gu-masters"]'),'Gu Masters nested visibly');
w.history.replaceState(null,'','/wiki/characters/');w.dispatchEvent(new w.Event('route'));assert(w.document.querySelector('a[href="/wiki/brother-feng"]'),'characters portal lists minor characters');assert(w.document.querySelector('a[href="/wiki/category-gu-masters"]'),'characters portal links Gu Masters');
w.history.replaceState(null,'','/wiki/shen-cui/');w.dispatchEvent(new w.Event('route'));assert(w.document.querySelector('.infobox .ib-cap a[href="/wiki/gallery-file-art-61977d691e839e4f/"]'),'Shen Cui gallery attribution');
dom.window.close();console.log('PASS: chapter audit articles, citations, contents, character index and gallery credit');
