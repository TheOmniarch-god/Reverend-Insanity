'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{url:'https://example.test/wiki/chapters/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLElement.prototype.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const input=w.document.querySelector('#search-input'),results=w.document.querySelector('#search-suggest');function search(q){input.value=q;input.dispatchEvent(new w.Event('input',{bubbles:true}));return [...results.querySelectorAll('button')];}
assert.match(search("Fang Yuan's quotes")[0].textContent,/Fang Yuan’s monologues/);assert.match(search('Fang Yuan monologues')[0].textContent,/monologues/);
let hit=search('I am exceptional...')[0];assert.match(hit.textContent,/I am exceptional/);assert.match(hit.textContent,/Fang Zheng.*Chapter 8/);hit.click();assert.match(w.location.pathname,/quotes-volume-1-voices/);let quote=w.document.querySelector(w.location.hash);assert(quote&&quote.textContent.includes('I am exceptional'));assert(!quote.closest('[hidden]'));
hit=search('spent more than a week trying to draw out the Liquor Worm')[0];assert(hit);hit.click();quote=w.document.querySelector(w.location.hash);assert(quote&&quote.textContent.includes('spent more than a week'));assert(!quote.closest('[hidden]'),'search reveals a result beyond initial pagination');
assert(search('Gu Zhen Ren quotes').some(x=>x.textContent.includes('narration')));assert(search('Fang Zheng’s quotes').some(x=>x.textContent.includes('I am exceptional')));console.log('PASS: quote phrase and speaker search, direct links and paginated results');dom.window.close();
