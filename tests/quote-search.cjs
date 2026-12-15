'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{url:'https://example.test/wiki/chapters/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLElement.prototype.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const input=w.document.querySelector('#search-input'),results=w.document.querySelector('#search-suggest');function search(q){input.value=q;input.dispatchEvent(new w.Event('input',{bubbles:true}));return [...results.querySelectorAll('button')];}
assert.match(search("Fang Yuan's quotes")[0].textContent,/Fang Yuan’s monologues/);assert.match(search('Fang Yuan monologues')[0].textContent,/monologues/);
let hit=search('I am exceptional...')[0];assert.match(hit.textContent,/I am exceptional/);assert.match(hit.textContent,/Fang Zheng.*Chapter 8/);assert.match(hit.dataset.url,/^\/reader\/chapter-8\/#passage-\d+/,'quote search opens its source paragraph');
hit=search('spent more than a week trying to draw out the Liquor Worm')[0];assert(hit);assert.match(hit.dataset.url,/^\/reader\/chapter-\d+\/#passage-\d+/,'a quote beyond the first batch still opens its exact source passage');
let more=search('heaven')[0];while(!results.querySelector('[data-search-more]')&&results.querySelectorAll('button[data-slug]').length<500){more=results.querySelector('button[data-search-more]');if(!more)break;more.click();}const moreButton=results.querySelector('[data-search-more]');if(moreButton){const before=results.querySelectorAll('button[data-slug]').length;moreButton.click();assert(results.querySelectorAll('button[data-slug]').length>before,'Load more appends another batch');assert.equal(results.style.display,'block','loading another batch keeps search open');}
assert(search('Gu Zhen Ren quotes').some(x=>x.textContent.includes('narration')));
const chaptersDom=new JSDOM('',{runScripts:'outside-only'});chaptersDom.window.eval(fs.readFileSync('reader/chapters.js','utf8'));
const quoteData=JSON.parse(fs.readFileSync('js/app.js','utf8').match(/var QUOTE_HOUSE = (\[.*\]);/)[1]);
function normText(value){return value.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')}
for(const item of quoteData){const chapter=chaptersDom.window.READER_DATA.chapters.find(c=>c.number===item.chapter);assert(chapter,'quote chapter exists');const paragraph=chapter.paragraphs[item.paragraph-1];assert(paragraph,'quoted paragraph exists');const probe=normText(item.text.split('\n')[0]).slice(0,Math.min(40,normText(item.text.split('\n')[0]).length));const sourceDom=new JSDOM('<div>'+paragraph.html+'</div>');assert(normText(sourceDom.window.document.querySelector('div').textContent).includes(probe),'quote '+item.chapter+' maps to a paragraph containing its opening line');sourceDom.window.close();}
chaptersDom.window.close();
assert(search('Fang Zheng’s quotes').some(x=>x.textContent.includes('I am exceptional')));
const house=search('I am exceptional')[0];assert(house,'quote search includes a matching source');assert.match(house.dataset.url,/^\/reader\/chapter-\d+\/#passage-\d+/);console.log('PASS: quote phrase and speaker search, direct links and paginated results');dom.window.close();
