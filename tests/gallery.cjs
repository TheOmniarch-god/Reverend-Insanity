// npm install --prefix /tmp/ri-gallery-test jsdom; NODE_PATH=/tmp/ri-gallery-test/node_modules node tests/gallery.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<main id="gallery"></main>',{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/images/'}),w=dom.window;
w.OMNIARCH_ARTICLES={};w.eval(fs.readFileSync('js/gallery-data.js','utf8'));w.eval(fs.readFileSync('js/gallery.js','utf8'));
const $=s=>w.document.querySelector(s);
function render(id){$('#gallery').innerHTML=w.renderImagesGallery(id);w.mountImagesGallery();}
render('images');assert.equal(w.document.querySelectorAll('.collection-feature').length,4);assert.equal(w.document.querySelectorAll('.collection-panel').length,15);
assert(!w.document.querySelector('.art-intro'),'old large intro removed');
assert(!w.document.querySelector('.collection-panel small'),'No import-count clutter in category headings');
assert(!w.document.querySelector('.collection-pending'),'No repeated review-status labels on index');
assert(w.document.querySelector('.collection-all-artists'),'Artist directory is one of the four featured entries');
render('images-artists');assert.equal(w.document.querySelectorAll('.collection-letter li').length,228);
$('#collection-artist-search').value='TOUZI';$('#collection-artist-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-letter li').length,1);
render('images-recent');assert.equal(w.document.querySelectorAll('.collection-card').length,13);
$('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);assert($('.collection-empty'));
render('images-ai');assert.equal(w.document.querySelectorAll('.collection-card').length,1);
render('images-volume-1');assert.equal(w.document.querySelectorAll('.collection-card').length,1);
for(const v of [2,3,4,5,6]){render('images-volume-'+v);assert.equal(w.document.querySelectorAll('.collection-card').length,0);assert(/not in this encyclopedia yet/i.test($('#collection-body').textContent),'Volume '+v+' shows an honest empty state');}
render('images-volumes');assert.equal(w.document.querySelectorAll('.collection-panel').length,7);
render('images');assert.equal($('[data-media-search]'),null);
render('images-maps');assert($('.collection-empty'));
for(const a of w.GZR_GALLERY.artists){render('images-'+a.id);assert($('#collection-results'));}
for(const f of w.GZR_GALLERY.files){render('images-file-'+f.id);assert($('.collection-original img'));assert($('.collection-detail a[href*="drive.google.com/file/"]'));}
render('images');assert.equal($('#collection-hide'),null);assert.equal(w.document.querySelectorAll('.is-concealed').length,0);assert.notEqual($('.collection-card h4').textContent,'Hidden artwork');
console.log('PASS: category hub, all 228 artist pages, all 13 detail pages, artist/file search, AI cross-category, volume, pending states and always-visible artwork');w.close();
