// npm install --prefix /tmp/ri-gallery-test jsdom; NODE_PATH=/tmp/ri-gallery-test/node_modules node tests/gallery.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const shellHtml=fs.readFileSync('index.html','utf8');
const galleryStyles=fs.readFileSync('css/main.css','utf8');
assert(/html\[data-theme="dark"\] \.collection-tree-group h4\{color:var\(--tg-color-link\)/.test(galleryStyles),'dark category headings use the site link gold');
assert(/html\[data-theme="dark"\] \.collection-tree-group li a\{color:#f4f1e9\}/.test(galleryStyles),'dark subcategory links remain white');
assert(/\.collection-tree-columns\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\);gap:14px\}/.test(galleryStyles),'category groups fill two balanced desktop columns');
assert(/@media\(max-width:700px\)\{\.collection-tree-columns\{grid-template-columns:minmax\(0,1fr\)\}\}/.test(galleryStyles),'category groups stack on small screens');
assert(!/\.collection-tree-columns\{(?:[^}]*;\s*)?columns:/.test(galleryStyles),'category cards are not packed into unbalanced CSS columns');
for(const file of ['index.html','js/gallery.js','js/gallery-data.js'])assert(!/fandom|nocookie/i.test(fs.readFileSync(file,'utf8')),file+' contains no references to the unrelated site');
const dom=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/images/',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src)continue;if(/\S/.test(m[2]))w.eval(m[2]);}
w.eval(fs.readFileSync('js/gallery-data.js','utf8'));w.eval(fs.readFileSync('js/gallery.js','utf8'));w.eval(fs.readFileSync('js/app.js','utf8'));
w.document.body.insertAdjacentHTML('beforeend','<main id="gallery"></main>');
// Images route: the user wants the rail back (the Adaptations-style row) — gallery renders with it on top.
assert.equal(w.document.querySelectorAll('#wiki-view .portal-tabs a').length,12,'images route shows the rail');
assert.equal(w.document.querySelector('#wiki-view .portal-tabs .on').textContent,'Gallery');
assert.equal(w.document.getElementById('wiki-article').firstElementChild.className,'tabs-wrap','rail sits above the gallery');
assert(w.document.querySelector('#wiki-view .collection-library'),'images route boots the gallery');
assert(w.document.querySelector('#wiki-view .collection-feature'),'images gallery shows featured artists');
w.document.getElementById('wiki-view').remove(); // boot checked; drop boot view so unit assertions see only #gallery
const $=s=>w.document.querySelector(s);
function render(id){$('#gallery').innerHTML=w.renderImagesGallery(id);w.mountImagesGallery();}
render('images');assert.equal(w.document.querySelectorAll('.collection-feature').length,8);
const recentHeading=Array.from(w.document.querySelectorAll('.collection-heading h3')).map(h=>h.textContent);
assert(recentHeading.includes('Recent uploads'),'hub shows Recent uploads heading (was Available artwork)');
assert(!recentHeading.includes('Available artwork'),'old Available artwork heading is gone');
assert(Array.from(w.document.querySelectorAll('.collection-heading a')).some(a=>a.getAttribute('href')==='/wiki/images-recent/'&&/All uploads/.test(a.textContent)),'heading links to all uploads');assert.equal(w.document.querySelectorAll('.collection-nav').length,0,'top category nav row removed');
const featureLinks=Array.from(w.document.querySelectorAll('.collection-feature')).map(a=>a.getAttribute('href'));
for(const slug of ['images-artist-097','images-artist-101','images-artist-103','images-artist-104','images-artist-112','images-artist-116','images-artist-102','images-artist-108'])assert(featureLinks.includes('/wiki/'+slug+'/'),'featured artist card for '+slug);
assert(!featureLinks.includes('/wiki/images-artist-099/')&&!featureLinks.includes('/wiki/images-artist-139/'),'MC and AI excluded from featured');
assert.equal(w.document.querySelectorAll('.collection-feature-more').length,0,'placeholder tiles are removed');
for(const [slug,cover] of [['images-artist-102','pakawad-limitless'],['images-artist-108','chuntian-bai-ning-bing']]){const tile=$('.collection-feature[href="/wiki/'+slug+'/"]');assert(tile && tile.querySelector('img[src="/assets/collection/'+cover+'-thumb.webp"]'),'new artist tile uses its own art');}
assert(w.document.querySelector('.collection-heading a[href="/wiki/images-artists/"]'),'All artists directory linked from Featured artists heading');
const treeGroups=w.document.querySelectorAll('.collection-tree-group');
assert.equal(treeGroups.length,8);
const treeHrefs=Array.from(w.document.querySelectorAll('.collection-tree-group a')).map(a=>a.getAttribute('href'));
for(const slug of ['images-characters','images-gu','images-gu-houses','images-ranks','images-cultivation','images-objects','images-locations','images-factions','images-maps','images-legends','images-scenes','images-beasts','images-fan-takes','images-volumes','images-others','images-ai','images-recent'])assert(treeHrefs.includes('/wiki/'+slug+'/'),'tree link for '+slug);
assert.equal(treeGroups[0].querySelector('h4').textContent,'Browse by volume','volumes are the first category');
assert.equal(treeGroups[0].querySelectorAll('a').length,1,'one link to the volume hub');
assert.equal(treeGroups[0].querySelector('a').getAttribute('href'),'/wiki/images-volumes/');
const charactersGroup=Array.from(treeGroups).find(group=>group.querySelector('h4').textContent==='Characters');
assert(charactersGroup);assert.equal(charactersGroup.querySelectorAll('a').length,1,'character list is not expanded on the main category page');
assert.equal(charactersGroup.querySelector('a').getAttribute('href'),'/wiki/images-characters/');
const eventsGroup=Array.from(treeGroups).find(group=>group.querySelector('h4').textContent==='Events & scenes');assert(eventsGroup);
for(const [slug,label] of [['images-scenes','All scenes'],['images-battles','Battles'],['images-gu-refinement-scenes','Gu refinement'],['images-story-moments','Story moments']]){const a=eventsGroup.querySelector('a[href="/wiki/'+slug+'/"]');assert(a && a.textContent===label,'event collection link '+slug);}
assert.equal(eventsGroup.querySelectorAll('a').length,4,'events has distinct browse links');
assert(!treeHrefs.some(h=>h.includes('/wiki/images-subject-')),'subject links belong inside their category');
for(let v=1;v<=6;v++)assert(!treeHrefs.includes('/wiki/images-volume-'+v+'/'),'volume links belong inside the volume hub');
for(const a of w.document.querySelectorAll('.collection-tree-group a[href^="/wiki/"]'))assert(!/n:0/.test(a.innerHTML),'counts rendered');
assert(!w.document.querySelector('.art-intro'),'old large intro removed');
assert(!w.document.querySelector('.collection-panel small'),'No import-count clutter in category headings');
assert(!w.document.querySelector('.collection-pending'),'No repeated review-status labels on index');
render('images-artists');assert.equal(w.document.querySelectorAll('.collection-letter li').length,228);
$('#collection-artist-search').value='TOUZI';$('#collection-artist-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-letter li').length,1);
render('images-recent');assert.equal(w.document.querySelectorAll('.collection-card').length,w.GZR_GALLERY.files.length);assert.equal(w.OMNIARCH_ARTICLES['images-recent'].t,'Recent uploads','sub-page registered as Recent uploads');
$('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);assert($('.collection-empty'));
render('images-artist-097');assert.equal(w.document.querySelectorAll('.collection-card').length,67,'large-source artist batch visible');
render('images-artist-116');assert.equal(w.document.querySelectorAll('.collection-card').length,92,'complete enumerated diouer section visible');
render('images-artist-101');assert.equal(w.document.querySelectorAll('.collection-card').length,172);assert($('.collection-artist-head a[href="https://space.bilibili.com/62037719/"]'));
render('images-artist-104');assert.equal(w.document.querySelectorAll('.collection-card').length,109);assert.equal($('.collection-artist-visual img').getAttribute('src'),'/assets/collection/profiles/ullaseu.jpg');assert($('.collection-artist-head').getAttribute('style').includes('/assets/collection/profiles/ullaseu.jpg'));assert($('.collection-artist-head a[href="https://www.tiktok.com/@ullaseu"]'));
render('images-file-art-a59dccf8ae1ad167');assert($('.collection-original img[src="/assets/collection/art-a59dccf8ae1ad167.webp"]'));assert($('.collection-detail a[href="https://drive.google.com/file/d/1ogIfkE2lHm_RMynbVu9V0yka7yZ0LUJK/view"]'));assert(/not independently verified against the artist’s original posts/.test($('#collection-body').textContent),'provisional classifications labelled on artwork');
render('images-characters');assert($('.collection-subcategory-columns'),'alphabetical character list opens in the category');for(const slug of ['fang-yuan','bai-ning-bing','star-constellation'])assert($('a[href="/wiki/images-subject-'+slug+'/"]'),'character appears in alphabetical subcategories');
render('images-gu');assert($('a[href="/wiki/images-subject-spring-autumn-cicada/"]'),'new Gu appears in category subcategories');
for(const group of w.GZR_GALLERY.eventCollections){render('images-'+group.id);assert.equal(w.OMNIARCH_ARTICLES['images-'+group.id].t,group.title);assert.equal(w.document.querySelectorAll('.collection-card').length,group.files.length);assert(/provisional/i.test($('#collection-body').textContent));for(const id of group.files)assert($('[data-view-art="'+id+'"]'),'event artwork '+id+' is visible');$('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);}
render('images-subject-star-constellation');assert($('[data-view-art="art-a59dccf8ae1ad167"]'),'classified work appears on subject page');
render('images-subject-feng-tian-yu');assert($('[data-view-art="art-9459d108eb656b6c"]'),'reviewed OSOT close-up appears under its provisional subject');
render('images-subject-feng-jiu-ge');assert($('[data-view-art="art-53017bc177408226"]'),'reviewed TOUZI artwork appears under its provisional subject');
render('images-file-art-bed26080c50ed82d');assert(!$('#collection-body a[href="/wiki/images-subject-wu-shuai/"]'),'sequence frames do not automatically inherit every named participant');
render('images-file-art-252c650bb24440bc');assert(/not independently verified against the artist’s original posts/.test($('#collection-body').textContent));assert(!$('#collection-body a[href="/wiki/images-subject-fang-yuan/"]'),'contradictory image is not assigned to Fang Yuan');
for(const [artistId,cover,count] of [['102','pakawad-limitless',124],['108','chuntian-bai-ning-bing',79]]){render('images-artist-'+artistId);assert.equal(w.document.querySelectorAll('.collection-card').length,count);assert($('[data-view-art="'+cover+'"]'));assert($('.collection-artist-copy').textContent.includes(count+' imported image'));}
render('images-artist-103');assert.equal(w.document.querySelectorAll('.collection-card').length,63);assert($('.collection-artist-head a[href="https://space.bilibili.com/1253531330/"]'));assert(/profile image unverified/.test($('.collection-artist-visual').textContent));
render('images-artist-112');assert.equal(w.document.querySelectorAll('.collection-card').length,155);assert($('.collection-artist-head a[href="https://space.bilibili.com/488177956/"]'));assert(/profile image unverified/.test($('.collection-artist-visual').textContent));
render('images-file-qin-bai-sheng');assert($('.collection-original img'),'large-source image detail renders');
render('images-file-reverse-flow-river-sequence-1');assert(!$('#collection-body').textContent.includes('Death'), 'spoiler-bearing source filename hidden in detail');assert(/Original filename withheld/.test($('#collection-body').textContent));
render('images-ai');assert.equal(w.document.querySelectorAll('.collection-card').length,51);
render('images-artist-139');assert.equal(w.document.querySelectorAll('.collection-card').length,51);
render('images-artist-099');assert.equal(w.document.querySelectorAll('.collection-card').length,415);
const wikipediaTitles=['Demonic Nature Never Changes','The Demonic Youth Leaves the Mountain','The Demon Plunges the World into Chaos','The Demon Lord Roams Unfettered','The Demon King Reigns Supreme','The Demon Venerable Lives Eternal'];
assert.deepEqual(Array.from(w.GZR_GALLERY.volumes,v=>v.title),wikipediaTitles,'volume titles match Wikipedia');
for(const v of w.GZR_GALLERY.volumes){
  render('images-volume-'+v.number);
  const expected=w.GZR_GALLERY.files.filter(f=>f.volume==='volume-'+v.number||(!f.volume&&f.subjects.some(subject=>v.subjects.includes(subject))));
  assert(expected.length>0,'Volume '+v.number+' has related art');
  assert.equal(w.document.querySelectorAll('.collection-card').length,expected.length);
  assert($('#collection-body').textContent.includes(v.title));assert(/Related subject · scene unverified/.test($('#collection-body').textContent));
  assert(/not verified scene or chapter placements/.test($('#collection-body').textContent));
  assert(!/fandom|nocookie/i.test($('#collection-body').innerHTML),'volume page does not reference the unrelated site');
  assert.equal(w.OMNIARCH_ARTICLES['images-volume-'+v.number].t,'Volume '+v.number+': '+v.title);
  for(const f of expected)assert($('[data-view-art="'+f.id+'"]'),'related work '+f.id+' rendered');
  $('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);
}
render('images-volume-1');assert($('[data-view-art="art-2eabfd8fbb358f66"]'),'filename-labelled work appears');assert(/Volume in collection filename/.test($('[data-view-art="art-2eabfd8fbb358f66"]').textContent));
render('images-file-art-2eabfd8fbb358f66');assert(/source filename; not text-verified/.test($('#collection-body').textContent),'volume placement remains provisional');
render('images-subject-yi-tian-mountain');assert($('[data-view-art="yi-tian-mountain-1"]'),'reviewed location appears on its subject page');
render('images-volume-4');assert($('[data-view-art="yi-tian-mountain-1"]'),'Yi Tian Mountain appears as related to Volume 4');
render('images-volume-unassigned');assert($('[data-view-art="yi-tian-mountain-1"]'),'related art is not silently given a volume assignment');
render('images-subject-xia-lin');assert($('[data-view-art="art-b2ad05fea3aa20f5"]'),'reviewed close-up appears under Xia Lin');
for(const id of ['images-ranks','images-factions','images-maps']){render(id);assert(/general knowledge, not cited on this wiki/i.test($('#collection-body').textContent),id+' page speaks with background');assert.equal(w.document.querySelectorAll('.collection-card').length,0);}
render('images-objects');assert(w.document.querySelectorAll('.collection-card').length>0,'reviewed object artwork appears in its category');
render('images-cultivation');assert(w.document.querySelectorAll('.collection-card').length>0,'reviewed killer-move artwork appears in cultivation');
render('images-volumes');assert(!/fandom|nocookie/i.test($('#collection-body').innerHTML),'volume hub does not reference the unrelated site');assert.equal(w.document.querySelectorAll('.collection-panel').length,7);assert.equal(w.document.querySelectorAll('.volume-cover img').length,6);
const selectedCovers=['art-09b0d75f2dc250b6','art-10300d38589d977b','art-791bbbac2d38d7f2','qin-bai-sheng','art-f79bde89ebbb84c7','art-7a9fe6409d31deff'];
for(const v of w.GZR_GALLERY.volumes){
  const cover=w.GZR_GALLERY.files.find(f=>f.id===selectedCovers[v.number-1]);assert(cover);assert.equal(v.coverId,cover.id);
  const coverLink=$('a.volume-cover[href="/wiki/images-volume-'+v.number+'/"]');assert(coverLink);assert.equal(coverLink.querySelector('img').getAttribute('src'),cover.thumbnail,'correct cover for volume '+v.number);
  const panel=coverLink.closest('.collection-panel');assert(panel.textContent.includes(v.title));assert(panel.querySelector('a[href="/wiki/images-file-'+cover.id+'/"]'),'cover credit links to artwork');
  assert.equal(cover.volume,null,'choosing a cover does not assign its scene to a volume');
}
assert($('a[href="/wiki/images-volume-unassigned/"]'),'unassigned artwork remains available inside the volume hub');
render('images');assert.equal($('[data-media-search]'),null);
render('images-maps');assert($('.collection-empty'));
for(const a of w.GZR_GALLERY.artists){render('images-'+a.id);assert($('#collection-results'));}
for(const f of w.GZR_GALLERY.files){render('images-file-'+f.id);assert($('.collection-original img'));assert($('.collection-detail a[href*="drive.google.com/file/"]'));}
render('images');assert.equal($('#collection-hide'),null);assert.equal(w.document.querySelectorAll('.is-concealed').length,0);assert.notEqual($('.collection-card h4').textContent,'Hidden artwork');
w.close();
// Community route: Tolkien Gateway community-portal pattern — portal rail first, then welcome, then Get involved.
const dom2=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/community/',pretendToBeVisual:true}),w2=dom2.window;
w2.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w2.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src)continue;if(/\S/.test(m[2]))w2.eval(m[2]);}
w2.eval(fs.readFileSync('js/gallery-data.js','utf8'));w2.eval(fs.readFileSync('js/gallery.js','utf8'));w2.eval(fs.readFileSync('js/app.js','utf8'));
const cw=w2.document.getElementById('wiki-article');
assert.equal(w2.document.querySelectorAll('#wiki-view .portal-tabs a').length,12,'community rail has 12 portals');
assert.equal(w2.document.querySelector('#wiki-view .portal-tabs .on').textContent,'Community Hub');
assert.equal(cw.firstElementChild.className,'tabs-wrap','rail is the first thing on the page, like every other portal');
assert(!cw.querySelector('.infobox'),'community portal renders no article infobox');
assert(/Readers of the translation gather/.test(cw.querySelector('.lead').textContent),'welcome lead kept');
assert(/Get involved/.test(cw.textContent)&&/Official channels/.test(cw.textContent),'Get involved section present');
for(const href of ['https://discord.gg/UgwTKn4sQf','https://www.youtube.com/@Oudenarch','https://x.com/Oudenarch','https://www.tiktok.com/@godoffictionofficial'])assert(cw.querySelector('a[href="'+href+'"]'),'channel link '+href);
assert.equal(cw.querySelectorAll('.tabs-wrap').length,1,'single rail (no duplicate strip)');
assert(cw.querySelector('#sec-see'),'See also section kept');w2.close();
// Adaptations route: the page was nearly blank (rail only) — keyless portals now render their labelled boxes.
const dom3=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/adaptations/',pretendToBeVisual:true}),w3=dom3.window;
w3.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w3.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src)continue;if(/\S/.test(m[2]))w3.eval(m[2]);}
w3.eval(fs.readFileSync('js/gallery-data.js','utf8'));w3.eval(fs.readFileSync('js/gallery.js','utf8'));w3.eval(fs.readFileSync('js/app.js','utf8'));
const a3=w3.document.getElementById('wiki-article');
assert.equal(w3.document.querySelector('#wiki-view .portal-tabs .on').textContent,'Adaptations & Media');
assert(/By Medium/.test(a3.textContent),'adaptations renders the By Medium boxes');
assert(/Open: Manhua/.test(a3.textContent),'adaptations keeps its labelled Open slots');
assert.ok(a3.querySelectorAll('.portal-box').length>=1,'adaptations is not blank below the rail');w3.close();
console.log('PASS: category hub, all 228 artist pages, all artwork detail pages, artist/file search, AI cross-category, volume, pending states, always-visible artwork; images rail restored; community rail-first; adaptations no longer blank; Recent uploads heading live');
