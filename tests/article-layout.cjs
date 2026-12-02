'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{runScripts:'outside-only',url:'https://example.test/wiki/articles-legendary-chair-guy/',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=function(){this.dataset.scrolled='yes'};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
assert(w.document.querySelector('.wiki-view.is-news.is-article'));assert.equal(w.document.querySelectorAll('.news-article h1').length,0,'one page title, not a repeated headline');
const heads=[...w.document.querySelectorAll('.news-body h3')],links=[...w.document.querySelectorAll('#wiki-side .toc a')];assert(heads.length>2);for(const head of heads){const link=links.find(x=>x.getAttribute('data-sec')===head.id);assert(link,'each actual heading is in the contents');assert(link.textContent.includes(head.textContent));}
links[1].click();assert.equal(w.document.getElementById(links[1].dataset.sec).dataset.scrolled,'yes');
w.history.pushState(null,'','/wiki/fang-yuan/');w.dispatchEvent(new w.Event('route'));assert(w.document.querySelector('#wiki-side .toc a[data-sec="article-overview"]'));assert([...w.document.querySelectorAll('#wiki-side .toc a')].every(a=>w.document.getElementById(a.dataset.sec)));
const css=fs.readFileSync('css/main.css','utf8');assert(css.includes('max-width:1500px'));assert(css.includes('position:sticky;top:5.5rem'));assert(css.includes("url('/assets/inline/footer-blur-dark.webp')"));assert(css.includes('html .tg-footer-plate,html[data-theme="dark"] .tg-footer-plate'));assert.match(css,/html \.tg-footer,html\[data-theme="dark"\] \.tg-footer\{background:var\(--tg-color-surface-0\)!important;border-top:0!important\}/,'footer curve has no parent border or contrasting underlay');
dom.window.close();console.log('PASS: actual article headings drive contents links and the widened reading layout');
