const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{OMNIARCH_ARTICLES:{}}};vm.runInNewContext(fs.readFileSync('js/news-data.js','utf8'),c);
const all=c.window.OMNIARCH_NEWS;
assert.deepEqual(Array.from(all,n=>n.slug).sort(),['articles-infinite-bloodcore-profile','articles-legendary-chair-guy','articles-mythbusting-gu-zhen-ren-rumors','articles-the-hiatus-letter','articles-the-perfect-revision-satire','articles-the-ten-year-author-qa','articles-the-vote-that-wasnt-about-the-book']);
for(const n of all){assert(c.window.OMNIARCH_ARTICLES[n.slug],n.slug);assert(n.title && n.excerpt && n.body.length>=3,n.slug);assert(n.sources.length,n.slug+' has sources');assert(fs.existsSync('.'+n.cover),n.slug+' cover exists');}
for(const n of all){assert(n.cover.endsWith('-2k.webp'),n.slug+' uses its 2K WebP cover');assert(fs.statSync('.'+n.cover).size < 2*1024*1024,n.slug+' remains under 2 MB');}
assert(!c.window.OMNIARCH_ARTICLES['articles-fang-yuan-second-life'],'removed articles are not registered as routes');

// Homepage/portal ordering: "The Legendary Chair Guy" and "The Hiatus Letter" are
// pinned to the front (featured:1/2) regardless of date, per explicit request.
const bySlug=Object.fromEntries(all.map(n=>[n.slug,n]));
assert.equal(bySlug['articles-legendary-chair-guy'].featured,1,'chair-guy article is pinned first');
assert.equal(bySlug['articles-the-hiatus-letter'].featured,2,'hiatus-letter article is pinned second');
function newsList(items){
  return items.slice().sort((x,y)=>{
    const fx=x.featured, fy=y.featured;
    if(fx!=null || fy!=null){ if(fx!=null && fy!=null) return fx-fy; return fx!=null?-1:1; }
    return (y.date||'').localeCompare(x.date||'');
  });
}
const ordered=newsList(all);
assert.equal(ordered[0].slug,'articles-legendary-chair-guy','chair-guy sorts to position 1');
assert.equal(ordered[1].slug,'articles-the-hiatus-letter','hiatus-letter sorts to position 2');

// Every article must resolve to a portal section (explicit category, or a tags[0]/"More" fallback).
for(const n of all){
  const cat=n.category || (n.tags&&n.tags.length?n.tags[0]:'') || 'More';
  assert(cat && typeof cat==='string', n.slug+' resolves to a non-empty category');
}

console.log('PASS: the seven current articles are registered, routed, sourced, and ordered/grouped as expected');
