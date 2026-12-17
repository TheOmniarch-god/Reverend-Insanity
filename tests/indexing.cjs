'use strict';
// Run after export. Verify real, no-JavaScript documents, not just meta tags.
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
function doc(path){return new JSDOM(fs.readFileSync('dist/'+path,'utf8')).window.document;}
const home=doc('index.html');
assert.equal(home.querySelector('link[rel=canonical]').href,'https://reverendinsanity.com.ng/');
assert(!home.querySelector('meta[name=description]').content.includes('Omniarch Translation'));
assert(home.querySelector('link[rel=icon][sizes="96x96"]'));
const liquor=doc('wiki/liquor-worm/index.html');
assert.equal(liquor.querySelector('link[rel=canonical]').href,'https://reverendinsanity.com.ng/wiki/liquor-worm/');
assert(liquor.querySelector('#home-template'));
assert(!liquor.querySelector('#main-view')); // home exists only inside inert template
assert(!liquor.querySelector('#wiki-view').hidden);
assert.equal(liquor.querySelector('#wiki-title').textContent,'Liquor Worm');
assert(liquor.querySelector('#wiki-article').textContent.includes('Flower-Wine Monk'));
assert(!liquor.querySelector('#wiki-article').textContent.includes('Artwork remains with'));
assert(liquor.querySelector('meta[name=description]').content.endsWith('(Ch. 7).'));
assert(liquor.querySelector('meta[property="og:image"]').content.includes('/assets/og-image.jpg?v='));
const letter=doc('wiki/atoz/I/index.html');assert.equal(letter.querySelector('#wiki-title').textContent,'Articles beginning with I');assert(letter.querySelector('#wiki-article .index-list a'));assert(!letter.querySelector('#wiki-article a[href^="/wiki/account"]'));
const hope=doc('wiki/hope-gu/index.html');assert(hope.querySelector('#wiki-article').textContent.includes('Ren Zu'));
const qingMao=doc('wiki/qing-mao-mountain/index.html');
assert(qingMao.querySelector('meta[property="og:image"]').content.includes('/assets/share/wiki-qing-mao-mountain.jpg?v='));
assert.equal(qingMao.querySelector('meta[property="og:image:width"]').content,'1200');
assert.equal(qingMao.querySelector('meta[property="og:image:height"]').content,'1200');
assert(qingMao.querySelector('meta[property="og:image:alt"]').content.includes('Qing Mao Mountain'));
assert(qingMao.querySelector('meta[name="twitter:image"]').content.includes('/assets/share/wiki-qing-mao-mountain.jpg?v='));
assert(fs.existsSync('dist/assets/share/wiki-qing-mao-mountain.jpg'));
const news=doc('wiki/articles-apology-eight-honours/index.html');assert(news.querySelector('#wiki-article').textContent.includes('Hu Jintao'));
const chairPost=doc('wiki/articles-legendary-chair-guy/index.html');
assert(chairPost.querySelector('meta[property="og:image"]').content.includes('/assets/share/article-articles-legendary-chair-guy.jpg?v='));
assert.equal(chairPost.querySelector('meta[property="og:image:width"]').content,'1200');
assert.equal(chairPost.querySelector('meta[property="og:image:height"]').content,'1200');
assert.equal(chairPost.querySelector('meta[property="og:image:alt"]').content,'The Legendary Chair Guy: article artwork, headline, summary and site credit.');
assert.equal(chairPost.querySelector('meta[property="og:title"]').content,'The Legendary Chair Guy');
assert.equal(chairPost.querySelector('meta[name="twitter:card"]').content,'summary_large_image');
assert(fs.existsSync('dist/assets/share/article-articles-legendary-chair-guy.jpg'));
const guidePost=doc('wiki/articles-using-the-encyclopaedia/index.html');
assert.equal(guidePost.querySelector('meta[property="og:title"]').content,'A guide to the Gu Zhen Ren Encyclopaedia');
assert(guidePost.querySelector('meta[property="og:image"]').content.includes('/assets/share/article-articles-using-the-encyclopaedia.jpg?v='));
assert.equal(guidePost.querySelector('meta[property="og:image:width"]').content,'1200');
assert.equal(guidePost.querySelector('meta[property="og:image:height"]').content,'1200');
assert(guidePost.querySelector('meta[property="og:description"]').content.includes('Find your way around'));
assert(guidePost.querySelector('meta[name="twitter:image"]').content.includes('/assets/share/article-articles-using-the-encyclopaedia.jpg?v='));
const gallery=doc('wiki/gallery-file-hope-gu/index.html');assert(gallery.querySelector('meta[property="og:image"]').content.includes('/assets/share/'));
assert(gallery.querySelector('meta[property="og:image"]').content.includes('?v='));
assert.equal(gallery.querySelector('meta[property="og:image:width"]').content,'1600');
assert.equal(gallery.querySelector('meta[property="og:image:height"]').content,'900');
assert(fs.readFileSync('dist/sitemap.xml','utf8').includes('<loc>https://reverendinsanity.com.ng/wiki/liquor-worm/</loc>'));
assert(!fs.readFileSync('dist/sitemap.xml','utf8').includes('<lastmod>'));
for(const slug of ['account','signup','account-notifications','account-sandbox','account-watchlist','account-contributions','account-edit']){
  const page=doc('wiki/'+slug+'/index.html');assert(!page.querySelector('meta[name=robots][content*=noindex]'),slug);
  assert(fs.readFileSync('dist/sitemap.xml','utf8').includes('/wiki/'+slug+'/</loc>'),slug+' sitemap');
}
const alias=doc('wiki/images/index.html');assert(!alias.querySelector('meta[name=robots][content*=noindex]'));assert.equal(alias.querySelector('link[rel=canonical]').href,'https://reverendinsanity.com.ng/wiki/gallery/');
// Hydration restores the home view before app startup; client navigation still works.
const raw=fs.readFileSync('dist/wiki/liquor-worm/index.html','utf8');
const dom=new JSDOM(raw,{url:'https://example.test/wiki/liquor-worm/',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window;w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of raw.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
assert(w.document.querySelector('#main-view').hidden);assert(w.document.querySelector('#wiki-article').textContent.includes('Flower-Wine Monk'));
w.history.pushState({},'','/mainpage/');w.dispatchEvent(new w.Event('route'));assert(!w.document.querySelector('#main-view').hidden);
assert.equal(w.document.querySelector('link[rel=canonical]').href,'https://reverendinsanity.com.ng/');assert.equal(w.document.querySelector('meta[property="og:title"]').content,'Gu Zhen Ren Encyclopaedia | Reverend Insanity');assert(w.document.querySelector('meta[name=description]').content.includes('Reverend Insanity wiki'));dom.window.close();
console.log('PASS: crawlable route content, correct home metadata, Gu icon, artwork cards and interactive navigation');
