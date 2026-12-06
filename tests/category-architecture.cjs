'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{url:'https://example.test/wiki/contents/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const A=w.OMNIARCH_ARTICLES,doc=w.document;
const edges=[['characters','gu-masters'],['cultivation','cultivation-anatomy'],['cultivation','cultivation-practices'],['locations','settlements'],['organizations','clans'],['objects','treasures'],['inheritances','hidden-inheritances'],['living-world','plants'],['living-world','creatures'],['myth','mythic-figures']];
for(const [parent,child] of edges){assert(A['category-'+parent].subcategories.includes('category-'+child),parent+' → '+child);assert(A['category-'+child].cat.some(c=>'category-'+c.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')==='category-'+parent));}
for(const [category,subject] of [['cultivation-anatomy','aperture'],['cultivation-practices','gu-refinement'],['materials-and-resources','primeval-stones'],['materials-and-resources','moon-orchid'],['treasures','flower-wine-monk-treasure'],['hidden-inheritances','flower-wine-monk-treasure'],['property','fang-lineage-inheritance'],['inheritances','fang-lineage-inheritance']])assert(A['category-'+category].members.includes(subject),category+': '+subject);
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
dom.window.close();console.log('PASS: taxonomy graph, sourced memberships, live map and main-category tiles');
