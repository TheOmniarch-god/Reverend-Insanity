'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),app=fs.readFileSync('js/app.js','utf8');
const window={},elements=new Map(),context={window,console,Date,document:{getElementById(id){if(!elements.has(id))elements.set(id,{textContent:''});return elements.get(id);}}};
vm.createContext(context);
for(const id of ['omniarch-state','omniarch-articles']){
  const match=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'));
  assert(match,'inline data script exists: '+id);
  vm.runInContext(match[1],context,{filename:'index.html#'+id});
}
for(const file of ['js/gallery-data.js','js/news-data.js']){
  vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
}
// Run the app's actual registry setup (chapters, categories, account routes and
// community routes) before measuring, while avoiding unrelated DOM rendering.
const initStart=app.indexOf('(function(){\n  var S = window.OMNIARCH_STATE, A = window.OMNIARCH_ARTICLES;');
const initEnd=app.indexOf('/* ---- growth counters on the main page ---- */',initStart);
assert(initStart>=0 && initEnd>initStart,'app registry setup is found');
vm.runInContext(app.slice(initStart,initEnd)+'})();',context,{filename:'js/app.js#registry'});
vm.runInContext("var S=window.OMNIARCH_STATE, A=window.OMNIARCH_ARTICLES; var fmt=function(n){return n.toLocaleString('en-US');};",context);
const statsStart=app.indexOf('  /* Count published encyclopedia article records');
const statsEnd=app.indexOf('  var newsHome=document.getElementById(\'home-news-feed\')',statsStart);
assert(statsStart>=0 && statsEnd>statsStart,'app counter block is found');
vm.runInContext(app.slice(statsStart,statsEnd),context,{filename:'js/app.js#metrics'});

const routePages=Object.values(window.OMNIARCH_ARTICLES),kindCounts=routePages.reduce((counts,page)=>{
  counts[page.k]=(counts[page.k]||0)+1;return counts;
},{});
assert.equal(kindCounts.Chapter,12,'published Chapter guides are a distinct runtime type');
assert.equal(kindCounts.Portal,1,'the Featured quotes page is a Portal, not an Article');
assert.equal(window.OMNIARCH_ARTICLES.quotes.k,'Portal');
assert.equal(kindCounts.Post,7,'published Posts are registered separately from encyclopedia articles');
assert.equal(routePages.filter(page=>!['Index','Category','Post','Portal'].includes(page.k)).length,58);
assert.equal(routePages.filter(page=>page.k==='Chapter').length,12,'Chapters are included as an article subset');
assert.equal(elements.get('stat-pages').textContent,'58','Articles excludes indexes, categories, Posts and the quotes Portal; includes Chapter guides');
assert.equal(elements.get('stat-posts').textContent,'7','Posts comes from the published Posts data array');
assert.equal(elements.get('stat-imgs').textContent,'4,620','Images comes from the loaded gallery file inventory');
assert.equal(elements.get('stat-ch').textContent,'12','Chapters comes from the typeset chapter ledger');
assert.equal(Object.keys(window.OMNIARCH_ARTICLES).length,5439,'the route total is not mislabeled as Articles');
assert.equal(window.OMNIARCH_NEWS.length,7);
assert.equal(window.GZR_GALLERY.files.length,4620);
assert.equal(window.OMNIARCH_STATE.chapters.length,12);
for(const [id,label] of [['stat-pages','Articles'],['stat-posts','Posts'],['stat-imgs','Images'],['stat-ch','Chapters']]){
  assert(html.includes('<b id="'+id+'">–</b><small class="stat-l">'+label+'</small>'),label+' is visible beside its counter');
}
assert(html.includes('including typeset chapter guides')&&html.includes('Featured quotes portal and Posts are excluded'),'the Articles label explains Chapter and Portal treatment');
console.log('PASS: 58 Articles, 7 Posts, 4,620 Images and 12 typeset Chapters are counted from published data; Chapter guides are an Article subset and the quotes Portal is excluded');
