// npm install --prefix /tmp/ri-gallery-test jsdom; NODE_PATH=/tmp/ri-gallery-test/node_modules node tests/artist-routes.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/gallery/',pretendToBeVisual:true});
const w=dom.window;w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc\s*=|application\/ld\+json/i.test(m[1]) && /window\.OMNIARCH_/.test(m[2]))w.eval(m[2]);
for(const file of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js'])w.eval(fs.readFileSync(file,'utf8'));
// Keep the real artist directory, but a small representative artwork set.
w.GZR_GALLERY.files=w.GZR_GALLERY.files.filter(f=>['artist-104','artist-117'].includes(f.artist)).slice(0,12);
w.eval(fs.readFileSync('js/gallery.js','utf8'));w.eval(fs.readFileSync('js/app.js','utf8'));
const artists=w.GZR_GALLERY.artists;
assert.equal(new Set(Object.values(w.GZR_ARTIST_LEGACY_ROUTES)).size,artists.length);
for(const a of artists){const slug=w.GZR_ARTIST_ROUTE(a.id);assert(slug);assert.equal(w.GZR_ARTIST_ROUTES[slug],a.id);assert(w.OMNIARCH_ARTICLES[slug]);assert(!w.OMNIARCH_ARTICLES['gallery-'+a.id]);}
function visit(p){w.history.replaceState(null,'',p);w.dispatchEvent(new w.Event('route'));}
for(const a of [artists.find(a=>a.id==='artist-117'),artists.find(a=>/[^\x00-\x7f]/.test(a.name))]){
 const slug=w.GZR_ARTIST_ROUTE(a.id);visit('/wiki/'+slug+'/');assert(w.document.querySelector('#wiki-view .collection-artist-head').textContent.includes(a.name));
 visit('/wiki/images-'+a.id+'/?source=old#piece');assert.equal(w.location.pathname+w.location.search+w.location.hash,'/wiki/'+slug+'/?source=old#piece');
 assert(w.document.querySelector('link[rel=canonical]').href.endsWith('/wiki/'+slug+'/'));
}
visit('/wiki/gallery-artists/');const hrefs=Array.from(w.document.querySelectorAll('.collection-letter a'),a=>a.getAttribute('href'));assert.equal(hrefs.length,artists.length);assert(hrefs.every(h=>!/^\/wiki\/gallery-artist-\d+\/$/.test(h)));
console.log('PASS: unique named artist URLs, multilingual routing, directory links and legacy redirects');dom.window.close();
