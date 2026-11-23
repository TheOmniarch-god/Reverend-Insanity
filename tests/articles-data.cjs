const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{OMNIARCH_ARTICLES:{}}};vm.runInNewContext(fs.readFileSync('js/news-data.js','utf8'),c);
const all=c.window.OMNIARCH_NEWS;
assert.deepEqual(Array.from(all,n=>n.slug).sort(),['articles-infinite-bloodcore-profile','articles-legendary-chair-guy','articles-mythbusting-gu-zhen-ren-rumors','articles-the-hiatus-letter','articles-the-perfect-revision-satire','articles-the-vote-that-wasnt-about-the-book']);
for(const n of all){assert(c.window.OMNIARCH_ARTICLES[n.slug],n.slug);assert(n.title && n.excerpt && n.body.length>=3,n.slug);assert(n.sources.length,n.slug+' has sources');assert(fs.existsSync('.'+n.cover),n.slug+' cover exists');}
assert(!c.window.OMNIARCH_ARTICLES['articles-fang-yuan-second-life'],'removed articles are not registered as routes');
console.log('PASS: the six current articles are registered, routed and sourced');
