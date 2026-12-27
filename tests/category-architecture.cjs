'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{url:'https://example.test/wiki/contents/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
// Match production's lazy-gallery state: presentation scripts load, but the
// large gallery catalogue must not be a prerequisite for opening an article.
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/news-data.js','js/gallery.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const A=w.OMNIARCH_ARTICLES,doc=w.document;
const edges=[['characters','gu-masters'],['cultivation','cultivation-anatomy'],['cultivation','cultivation-practices'],['locations','settlements'],['organizations','clans'],['objects','treasures'],['inheritances','hidden-inheritances'],['living-world','plants'],['living-world','creatures'],['myth','mythic-figures']];
for(const [parent,child] of edges){assert(A['category-'+parent].subcategories.includes('category-'+child),parent+' → '+child);assert(A['category-'+child].cat.some(c=>'category-'+c.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')==='category-'+parent));}
for(const [category,subject] of [['cultivation-anatomy','aperture'],['cultivation-practices','gu-refinement'],['materials-and-resources','primeval-stones'],['materials-and-resources','moon-orchid'],['treasures','flower-wine-monk-treasure'],['hidden-inheritances','flower-wine-monk-treasure'],['gu','moon-shadow-gu'],['property','fang-lineage-inheritance'],['inheritances','fang-lineage-inheritance']])assert(A['category-'+category].members.includes(subject),category+': '+subject);
assert(!A['category-objects'].subcategories.includes('category-hidden-inheritances'));
assert(!A['category-gu-yue-clan'].members.includes('granny-shen'));assert(!A['category-men'].members.includes('shen-cui'));
assert(!A['category-creatures'].members.includes('predicaments'));
for(const [id,a] of Object.entries(A).filter(([id,a])=>a.k==='Category')){for(const child of a.subcategories||[])assert(A[child],id+' child route');
 const seen=new Set();function visit(k){assert(!seen.has(k),'cycle at '+k);seen.add(k);for(const x of A[k].subcategories||[])visit(x);seen.delete(k);}visit(id);
}
for(const slug of ['characters','gu','cultivation','locations','clans','category-objects','the-legends-of-ren-zu','timeline','gallery','glossary','adaptations','community'])assert(doc.querySelector('.index-subject[href="/wiki/'+slug+'/"]'),slug+' main tile');
assert(doc.querySelector('.index-subject[href="/reader/"]'),'reader tile');
assert(!doc.querySelector('.index-subject[href="/wiki/category-living-world/"]'),'living world remains in category map, not a tile');
assert(doc.querySelector('#category-map a[href="/wiki/category-gu-masters"]'));assert(doc.querySelector('#category-map a[href="/wiki/category-hidden-inheritances"]'));
const objectTile=doc.querySelector('.index-subject[href="/wiki/category-objects/"]');assert(objectTile.querySelector('img').getAttribute('src').includes('art-61c6e65731c760b6'));assert(objectTile.textContent.includes('mc人祖'));
assert(doc.querySelector('a[href="/wiki/the-legends-of-ren-zu"]'));
// Exercise the actual portal renderer, not a copied/generated HTML snapshot.
w.history.pushState({},'', '/wiki/characters/');w.dispatchEvent(new w.Event('route'));
const characterPortal=doc.querySelector('#wiki-article');assert(characterPortal,'character portal rendered');
assert.equal(characterPortal.querySelectorAll('.open-tile,.open-slot').length,0,'no empty character placeholders');
assert.equal(characterPortal.querySelectorAll('a[href="#"]').length,0,'no dead hash-only links');
const portalRoutes=new Set();
for(const link of characterPortal.querySelectorAll('a[href^="/wiki/"]')){
 const slug=link.getAttribute('href').replace(/^\/wiki\//,'').replace(/\/$/,'');assert(A[slug],'character portal route exists: '+slug);portalRoutes.add(slug);
}
for(const [slug,article] of Object.entries(A))if(article.k==='Character')assert(portalRoutes.has(slug),'character article is reachable from the directory: '+slug);
for(const link of characterPortal.querySelectorAll('.az-bar a')){
 const target=link.getAttribute('href');assert(/^#az-[A-Z]$/.test(target),'A–Z control has a real section target');assert(characterPortal.querySelector(target),'A–Z section exists: '+target);
}
const renderedLetters=[...characterPortal.querySelectorAll('.az-bar a')].map(link=>link.textContent);
const listedLetters=[...characterPortal.querySelectorAll('.cat-letter')].map(section=>section.querySelector('h5').textContent);
assert.deepEqual(renderedLetters,listedLetters,'A–Z controls match non-empty directory sections exactly');
for(const [slug,article] of Object.entries(A).filter(([,item])=>item.k==='Character')){
 w.history.pushState({},'', '/wiki/characters/');w.dispatchEvent(new w.Event('route'));
 const link=doc.querySelector('#wiki-article a[href="/wiki/'+slug+'"]');assert(link,'character link exists: '+slug);
 link.dispatchEvent(new w.MouseEvent('click',{bubbles:true,button:0}));
 assert.equal(w.location.pathname,'/wiki/'+slug,'character link opens its clean route: '+slug);
 assert.equal(doc.querySelector('#wiki-title').textContent,article.t,'character route renders the correct article: '+slug);
 assert(doc.querySelector('#wiki-article .infobox'),'character route renders article details: '+slug);
}
w.history.pushState({},'', '/wiki/gu/');w.dispatchEvent(new w.Event('route'));
const hopeLink=doc.querySelector('#wiki-article a[href="/wiki/hope-gu"]');assert(hopeLink,'Hope Gu link exists in Gu directory');
hopeLink.dispatchEvent(new w.MouseEvent('click',{bubbles:true,button:0}));
assert.equal(w.location.pathname,'/wiki/hope-gu','Gu article link navigates without preloading gallery data');
assert.equal(doc.querySelector('#wiki-title').textContent,A['hope-gu'].t,'Gu article opens without a refresh');
assert(doc.querySelector('#wiki-article .infobox'),'Gu article body is replaced after client navigation');
dom.window.close();console.log('PASS: taxonomy graph, sourced memberships, live map, portal coverage and navigable A–Z directory');
