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
const dom=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/gallery/',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w.eval(m[2]);}
for(const extra of ['js/pending-queue.js','js/gallery-identity.js'])w.eval(fs.readFileSync(extra,'utf8'));
w.eval(fs.readFileSync('js/gallery-data.js','utf8'));w.eval(fs.readFileSync('js/gallery.js','utf8'));w.eval(fs.readFileSync('js/app.js','utf8'));
w.document.body.insertAdjacentHTML('beforeend','<main id="gallery"></main>');
// Images route: the user wants the rail back (the Adaptations-style row) — gallery renders with it on top.
assert.equal(w.document.querySelectorAll('#wiki-view .portal-tabs a').length,12,'images route shows the rail');
assert.equal(w.document.querySelector('#wiki-view .portal-tabs .on').textContent,'Gallery');
assert.equal(w.document.getElementById('wiki-article').firstElementChild.className,'tabs-wrap','rail sits above the gallery');
assert(w.document.querySelector('#wiki-view .collection-library'),'images route boots the gallery');
assert(w.document.querySelector('#wiki-view .collection-feature'),'gallery shows featured artists');
assert.equal(w.document.querySelector('link[rel="canonical"]').getAttribute('href'),'https://www.reverendinsanity.com.ng/wiki/gallery');
for(const [oldPath,newPath,selector] of [
  ['/wiki/images/?from=bookmark#sample','/wiki/gallery/?from=bookmark#sample','.collection-feature'],
  ['/wiki/images-characters/?from=bookmark#sample','/wiki/gallery-characters/?from=bookmark#sample','.collection-subcategory-columns'],
  ['/wiki/images-artist-099/?from=bookmark#sample','/wiki/'+w.GZR_ARTIST_ROUTE('artist-099')+'/?from=bookmark#sample','.collection-artist-head'],
  ['/wiki/images-file-qin-bai-sheng/?from=bookmark#sample','/wiki/gallery-file-qin-bai-sheng/?from=bookmark#sample','.collection-original']
]){
  w.history.replaceState(null,'',oldPath);w.dispatchEvent(new w.Event('route'));
  assert.equal(w.location.pathname+w.location.search+w.location.hash,newPath,'legacy URL is normalized without losing query or fragment');
  assert(w.document.querySelector('#wiki-view '+selector),'legacy URL renders its corresponding Gallery page');
  assert.equal(w.document.querySelector('link[rel="canonical"]').getAttribute('href'),'https://www.reverendinsanity.com.ng'+newPath.split('?')[0].replace(/\/$/,''));
}
// All artists have distinct name-based routes, including non-Latin names.
assert.equal(new Set(Object.values(w.GZR_ARTIST_LEGACY_ROUTES)).size,w.GZR_GALLERY.artists.length);
for(const a of w.GZR_GALLERY.artists){const route=w.GZR_ARTIST_ROUTE(a.id);assert(route && w.OMNIARCH_ARTICLES[route], 'registered route for '+a.name);assert.equal(w.GZR_ARTIST_ROUTES[route],a.id);}
const nonLatin=w.GZR_GALLERY.artists.find(a=>/[^\x00-\x7f]/.test(a.name));
w.history.replaceState(null,'','/wiki/'+w.GZR_ARTIST_ROUTE(nonLatin.id)+'/?q=x#frag');w.dispatchEvent(new w.Event('route'));
assert(w.document.querySelector('#wiki-view .collection-artist-head').textContent.includes(nonLatin.name));
// Exercise the actual routed app, not just the isolated gallery renderer.
w.history.replaceState(null,'','/wiki/gallery-artist-104/');w.dispatchEvent(new w.Event('route'));
w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
const bootCard=w.document.querySelector('#wiki-view [data-view-art="art-797144f9c9f3134a"]');assert(bootCard);bootCard.click();
assert.equal(w.location.pathname,'/wiki/gallery-file-art-797144f9c9f3134a/','preview URL follows the artwork without triggering the site router');assert(w.document.querySelector('[data-view-share]'),'preview provides a share button');
assert.equal(w.document.querySelector('.art-viewer-info h3').textContent,'Fang Yuan and Treasure lotus');
assert(bootCard.isConnected);w.document.querySelector('.art-viewer [data-view-close]').click();assert.equal(w.document.activeElement,bootCard);assert.equal(w.location.pathname,'/wiki/'+w.GZR_ARTIST_ROUTE('artist-104')+'/','closing restores gallery URL');
w.document.getElementById('wiki-view').remove(); // boot checked; drop boot view so unit assertions see only #gallery
const $=s=>w.document.querySelector(s);
function render(id){$('#gallery').innerHTML=w.renderImagesGallery(id);w.mountImagesGallery();}
render('gallery');assert.equal(w.document.querySelectorAll('.collection-feature').length,8);
const recentHeading=Array.from(w.document.querySelectorAll('.collection-heading h3')).map(h=>h.textContent);
assert(recentHeading.includes('Recent uploads'),'hub shows Recent uploads heading (was Available artwork)');
assert(!recentHeading.includes('Available artwork'),'old Available artwork heading is gone');
assert(Array.from(w.document.querySelectorAll('.collection-heading a')).some(a=>a.getAttribute('href')==='/wiki/gallery-recent/'&&/All uploads/.test(a.textContent)),'heading links to all uploads');assert.equal(w.document.querySelectorAll('.collection-nav').length,0,'top category nav row removed');
const featureLinks=Array.from(w.document.querySelectorAll('.collection-feature')).map(a=>a.getAttribute('href'));
for(const slug of ['gallery-artist-097','gallery-artist-101','gallery-artist-103','gallery-artist-104','gallery-artist-112','gallery-artist-116','gallery-artist-102','gallery-artist-108'])assert(featureLinks.includes('/wiki/'+w.GZR_ARTIST_LEGACY_ROUTES[slug]+'/'),'featured artist card for '+slug);
assert(!featureLinks.includes('/wiki/gallery-artist-099/')&&!featureLinks.includes('/wiki/gallery-artist-139/'),'MC and AI excluded from featured');
assert.equal(w.document.querySelectorAll('.collection-feature-more').length,0,'placeholder tiles are removed');
for(const [slug,cover] of [['gallery-artist-102','pakawad-limitless'],['gallery-artist-108','chuntian-bai-ning-bing']]){const tile=$('.collection-feature[href="/wiki/'+w.GZR_ARTIST_LEGACY_ROUTES[slug]+'/"]');assert(tile && tile.querySelector('img[src="/assets/collection/'+cover+'-thumb.webp"]'),'new artist tile uses its own art');}
assert(w.document.querySelector('.collection-heading a[href="/wiki/gallery-artists/"]'),'All artists directory linked from Featured artists heading');
const treeGroups=w.document.querySelectorAll('.collection-tree-group');
assert.equal(treeGroups.length,8);
const treeHrefs=Array.from(w.document.querySelectorAll('.collection-tree-group a')).map(a=>a.getAttribute('href'));
for(const slug of ['gallery-characters','gallery-gu','gallery-gu-houses','gallery-ranks','gallery-cultivation','gallery-objects','gallery-locations','gallery-factions','gallery-maps','gallery-legends','gallery-scenes','gallery-beasts','gallery-fan-takes','gallery-volumes','gallery-others','gallery-ai','gallery-recent','gallery-mature'])assert(treeHrefs.includes('/wiki/'+slug+'/'),'tree link for '+slug);
assert.equal(treeGroups[0].querySelector('h4').textContent,'Browse by volume','volumes are the first category');
assert.equal(treeGroups[0].querySelectorAll('a').length,1,'one link to the volume hub');
assert.equal(treeGroups[0].querySelector('a').getAttribute('href'),'/wiki/gallery-volumes/');
const charactersGroup=Array.from(treeGroups).find(group=>group.querySelector('h4').textContent==='Characters');
assert(charactersGroup);assert.equal(charactersGroup.querySelectorAll('a').length,1,'character list is not expanded on the main category page');
assert.equal(charactersGroup.querySelector('a').getAttribute('href'),'/wiki/gallery-characters/');
const eventsGroup=Array.from(treeGroups).find(group=>group.querySelector('h4').textContent==='Events & scenes');assert(eventsGroup);
for(const [slug,label] of [['gallery-scenes','All scenes'],['gallery-battles','Battles'],['gallery-gu-refinement-scenes','Gu refinement'],['gallery-story-moments','Story moments']]){const a=eventsGroup.querySelector('a[href="/wiki/'+slug+'/"]');assert(a && a.textContent===label,'event collection link '+slug);}
assert.equal(eventsGroup.querySelectorAll('a').length,4,'events has distinct browse links');
assert(!treeHrefs.some(h=>h.includes('/wiki/gallery-subject-')),'subject links belong inside their category');
for(let v=1;v<=6;v++)assert(!treeHrefs.includes('/wiki/gallery-volume-'+v+'/'),'volume links belong inside the volume hub');
for(const a of w.document.querySelectorAll('.collection-tree-group a[href^="/wiki/"]'))assert(!/n:0/.test(a.innerHTML),'counts rendered');
assert(!w.document.querySelector('.art-intro'),'old large intro removed');
assert(!w.document.querySelector('.collection-panel small'),'No import-count clutter in category headings');
assert(!w.document.querySelector('.collection-pending'),'No repeated review-status labels on index');
// One entry per artist record, whatever the count is today.
render('gallery-artists');assert.equal(w.document.querySelectorAll('.collection-letter li').length,w.GZR_GALLERY.artists.length);
$('#collection-artist-search').value='TOUZI';$('#collection-artist-search').dispatchEvent(new w.Event('input',{bubbles:true}));/* two artists match: the Drive-folder TOUZI and the separate Rednote account TOUZI骰子 (artist-281) */assert.equal(w.document.querySelectorAll('.collection-letter li').length,2);
render('gallery-recent');assert.equal(w.document.querySelectorAll('.collection-card').length,w.GZR_GALLERY.files.length);assert.equal(w.OMNIARCH_ARTICLES['gallery-recent'].t,'Recent uploads','sub-page registered as Recent uploads');
$('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);assert($('.collection-empty'));
render('gallery-artist-097');assert.equal(w.document.querySelectorAll('.collection-card').length,67,'large-source artist batch visible');
render('gallery-artist-116');assert.equal(w.document.querySelectorAll('.collection-card').length,92,'complete enumerated diouer section visible');
render('gallery-artist-101');assert.equal(w.document.querySelectorAll('.collection-card').length,172);assert($('.collection-artist-head a[href="https://space.bilibili.com/62037719/"]'));
render('gallery-artist-104');assert.equal(w.document.querySelectorAll('.collection-card').length,109);assert.equal($('.collection-artist-visual img').getAttribute('src'),'/assets/collection/profiles/ullaseu.jpg');assert($('.collection-artist-head').getAttribute('style').includes('/assets/collection/profiles/ullaseu.jpg'));assert($('.collection-artist-head a[href="https://www.tiktok.com/@ullaseu"]'));
render('gallery-file-art-a59dccf8ae1ad167');assert($('.collection-original img[src="/assets/collection/art-a59dccf8ae1ad167.webp"]'));assert($('.collection-detail a[href="https://drive.google.com/file/d/1ogIfkE2lHm_RMynbVu9V0yka7yZ0LUJK/view"]'));assert(/not independently verified against the artist’s original posts/.test($('#collection-body').textContent),'provisional classifications labelled on artwork');
render('gallery-characters');assert($('.collection-subcategory-columns'),'alphabetical character list opens in the category');for(const slug of ['fang-yuan','bai-ning-bing','star-constellation'])assert($('a[href="/wiki/gallery-subject-'+slug+'/"]'),'character appears in alphabetical subcategories');
render('gallery-gu');assert($('a[href="/wiki/gallery-subject-spring-autumn-cicada/"]'),'new Gu appears in category subcategories');
for(const group of w.GZR_GALLERY.eventCollections){render('gallery-'+group.id);assert.equal(w.OMNIARCH_ARTICLES['gallery-'+group.id].t,group.title);assert.equal(w.document.querySelectorAll('.collection-card').length,group.files.length);assert(/provisional/i.test($('#collection-body').textContent));for(const id of group.files)assert($('[data-view-art="'+id+'"]'),'event artwork '+id+' is visible');$('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);}
render('gallery-subject-star-constellation');assert($('[data-view-art="art-a59dccf8ae1ad167"]'),'classified work appears on subject page');
render('gallery-subject-feng-tian-yu');assert($('[data-view-art="art-9459d108eb656b6c"]'),'reviewed OSOT close-up appears under its provisional subject');
render('gallery-subject-feng-jiu-ge');assert($('[data-view-art="art-53017bc177408226"]'),'reviewed TOUZI artwork appears under its provisional subject');
render('gallery-file-art-bed26080c50ed82d');assert($('#collection-body a[href="/wiki/gallery-subject-wu-shuai/"]'),'a Wu Shuai backstory frame is reachable under Wu Shuai, as the collection files it');
render('gallery-file-art-252c650bb24440bc');assert(/not independently verified against the artist’s original posts/.test($('#collection-body').textContent));// This frame was filed under both "Bo Qing vs Li Huang" and "Fang Yuan vs Li
// Huang". For a long time that meant no subject at all. The captions in the
// same fight address Li Huang by name, so the label that names him is the one
// the picture supports; the artwork page must still say the attribution is not
// independently verified.
assert($('#collection-body a[href="/wiki/gallery-subject-li-huang/"]'),'the captioned fight names Li Huang');
for(const [artistId,cover,count] of [['102','pakawad-limitless',124],['108','chuntian-bai-ning-bing',79]]){render('gallery-artist-'+artistId);assert.equal(w.document.querySelectorAll('.collection-card').length,count);assert($('[data-view-art="'+cover+'"]'));assert($('.collection-artist-copy').textContent.includes(count+' imported image'));}
render('gallery-artist-103');assert.equal(w.document.querySelectorAll('.collection-card').length,63);assert($('.collection-artist-head a[href="https://space.bilibili.com/1253531330/"]'));assert(/profile image unverified/.test($('.collection-artist-visual').textContent));
render('gallery-artist-112');assert.equal(w.document.querySelectorAll('.collection-card').length,155);assert($('.collection-artist-head a[href="https://space.bilibili.com/488177956/"]'));assert(/profile image unverified/.test($('.collection-artist-visual').textContent));
render('gallery-file-art-a23818c020be2214');assert.equal($('.collection-detail h3').textContent,'Main Casts');assert(/ensemble of Reverend Insanity characters/.test($('.collection-detail').textContent));assert(/View earlier Drive version/.test($('.collection-detail').textContent));
render('gallery-file-qin-bai-sheng');assert($('.collection-original img'),'large-source image detail renders');
render('gallery-file-reverse-flow-river-sequence-1');assert(!$('#collection-body').textContent.includes('Death'), 'spoiler-bearing source filename hidden in detail');assert(/original filename is kept in the private catalogue/.test($('#collection-body').textContent));
render('gallery-ai');assert.equal(w.document.querySelectorAll('.collection-card').length,52);
render('gallery-artist-139');assert.equal(w.document.querySelectorAll('.collection-card').length,51);
render('gallery-artist-099');assert.equal(w.document.querySelectorAll('.collection-card').length,415);
const wikipediaTitles=['Demonic Nature Never Changes','The Demonic Youth Leaves the Mountain','The Demon Plunges the World into Chaos','The Demon Lord Roams Unfettered','The Demon King Reigns Supreme','The Demon Venerable Lives Eternal'];
assert.deepEqual(Array.from(w.GZR_GALLERY.volumes,v=>v.title),wikipediaTitles,'volume titles match Wikipedia');
for(const v of w.GZR_GALLERY.volumes){
  render('gallery-volume-'+v.number);
  const expected=w.GZR_GALLERY.files.filter(f=>f.volume==='volume-'+v.number||(!f.volume&&f.subjects.some(subject=>v.subjects.includes(subject))));
  assert(expected.length>0,'Volume '+v.number+' has related art');
  assert.equal(w.document.querySelectorAll('.collection-card').length,expected.length);
  assert($('#collection-body').textContent.includes(v.title));assert(/Related subject · scene unverified/.test($('#collection-body').textContent));
  assert(/not verified scene or chapter placements/.test($('#collection-body').textContent));
  assert(!/fandom|nocookie/i.test($('#collection-body').innerHTML),'volume page does not reference the unrelated site');
  assert.equal(w.OMNIARCH_ARTICLES['gallery-volume-'+v.number].t,'Volume '+v.number+': '+v.title);
  for(const f of expected)assert($('[data-view-art="'+f.id+'"]'),'related work '+f.id+' rendered');
  $('#collection-file-search').value='nonexistent867';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert.equal(w.document.querySelectorAll('.collection-card').length,0);
}
render('gallery-volume-1');assert($('[data-view-art="art-2eabfd8fbb358f66"]'),'filename-labelled work appears');assert(/Volume in collection filename/.test($('[data-view-art="art-2eabfd8fbb358f66"]').textContent));
render('gallery-file-art-2eabfd8fbb358f66');assert(/source filename; not text-verified/.test($('#collection-body').textContent),'volume placement remains provisional');
render('gallery-subject-yi-tian-mountain');assert($('[data-view-art="yi-tian-mountain-1"]'),'reviewed location appears on its subject page');
render('gallery-volume-4');assert($('[data-view-art="yi-tian-mountain-1"]'),'Yi Tian Mountain appears as related to Volume 4');
render('gallery-volume-unassigned');assert($('[data-view-art="yi-tian-mountain-1"]'),'related art is not silently given a volume assignment');
render('gallery-subject-xia-lin');assert($('[data-view-art="art-b2ad05fea3aa20f5"]'),'reviewed close-up appears under Xia Lin');
for(const id of ['gallery-ranks','gallery-factions','gallery-maps']){render(id);assert(/general knowledge, not cited on this wiki/i.test($('#collection-body').textContent),id+' page speaks with background');assert.equal(w.document.querySelectorAll('.collection-card').length,0);}
render('gallery-objects');assert(w.document.querySelectorAll('.collection-card').length>0,'reviewed object artwork appears in its category');
render('gallery-cultivation');assert(w.document.querySelectorAll('.collection-card').length>0,'reviewed killer-move artwork appears in cultivation');
render('gallery-volumes');assert(!/fandom|nocookie/i.test($('#collection-body').innerHTML),'volume hub does not reference the unrelated site');assert.equal(w.document.querySelectorAll('.collection-panel').length,7);assert.equal(w.document.querySelectorAll('.volume-cover img').length,6);
const selectedCovers=['art-09b0d75f2dc250b6','art-10300d38589d977b','art-791bbbac2d38d7f2','qin-bai-sheng','art-f79bde89ebbb84c7','art-7a9fe6409d31deff'];
for(const v of w.GZR_GALLERY.volumes){
  const cover=w.GZR_GALLERY.files.find(f=>f.id===selectedCovers[v.number-1]);assert(cover);assert.equal(v.coverId,cover.id);
  const coverLink=$('a.volume-cover[href="/wiki/gallery-volume-'+v.number+'/"]');assert(coverLink);assert.equal(coverLink.querySelector('img').getAttribute('src'),cover.thumbnail,'correct cover for volume '+v.number);
  const panel=coverLink.closest('.collection-panel');assert(panel.textContent.includes(v.title));assert(panel.querySelector('a[href="/wiki/gallery-file-'+cover.id+'/"]'),'cover credit links to artwork');
  assert.equal(cover.volume,null,'choosing a cover does not assign its scene to a volume');
}
assert($('a[href="/wiki/gallery-volume-unassigned/"]'),'unassigned artwork remains available inside the volume hub');
render('gallery');assert.equal($('[data-media-search]'),null);
render('gallery-maps');assert($('.collection-empty'));
for(const a of w.GZR_GALLERY.artists){render('gallery-'+a.id);assert($('#collection-results'));}
for(const f of w.GZR_GALLERY.files){
  render('gallery-file-'+f.id);
  if(f.mature){assert($('.collection-mature-gate'),'NSFW file opens on a warning, not the artwork');}
  else if(/^https?:\/\//.test(f.sourceId)){assert($('.collection-original img'));assert($('.collection-detail a[href="'+f.sourceId+'"]'),'non-Drive source links straight to its origin');}
  else{assert($('.collection-original img'));assert($('.collection-detail a[href*="drive.google.com/file/"]'));}
}
render('gallery');
assert(/partial gallery from multiple sources/.test($('.collection-footer').textContent));
assert(/not a complete mirror of the KolevXD Drive collection/.test($('.collection-footer').textContent));
assert($('.collection-footer a[href="https://drive.google.com/drive/folders/11XDqdJtAsHKcWamlkRzEREJXy1fgAUYL"]').textContent.includes('KolevXD Drive collection'));
render('gallery-file-art-7ed5df3645663b63');
assert($('.collection-original img[src="/assets/collection/art-7ed5df3645663b63.webp"]'));
assert($('.collection-detail a[href^="https://www.rednote.com/discovery/item/6af483a9000000002501c065"]'));
assert(/Posting account: 荔枝西瓜蛋/.test($('.collection-detail').textContent));
assert(/SourceRednote post/.test($('.collection-detail').textContent));
assert(!/Source tier/.test($('.collection-detail').textContent),'non-Kolev sources do not inherit a default tier label');
assert(!/KolevXD’s Drive collection/.test($('.collection-detail').textContent));
assert(/Not yet assigned/.test($('.collection-detail').textContent),'Rednote source does not invent volume placement');
render('gallery-file-art-1cdb5539ec3ae807');
assert(/Posting account: 别再sj我了/.test($('.collection-detail').textContent));
assert(/Artist credit on the artwork: 玖醨/.test($('.collection-detail').textContent));
assert(/source post is by 别再sj我了/.test($('.collection-detail').textContent));
assert(/identity has not been independently verified/.test($('.collection-detail').textContent));
render('gallery-file-art-fdc4c274f4d44df1');
assert(/Posting account: 白凝冰/.test($('.collection-detail').textContent));
assert(/Artist not identified/.test($('.collection-detail').textContent));
assert(/not attributed to the posting account as the original artist/.test($('.collection-detail').textContent));
assert(/no volume or chapter placement is inferred/.test($('#collection-body').textContent));
assert($('[data-view-art="art-e66334d9e111e89a"]'),'cool-filter portrait links to the warm-filter version');
render('gallery-file-art-5e89d8acd9c6ff81');
assert(/SourceArabic-labelled Drive archive \(القس المجنون\)/.test($('.collection-detail').textContent));
assert(/Archive-level artist attribution: unconfirmed/.test($('.collection-detail').textContent));
assert(/Artist credit on the artwork: 琼楼魔尊/.test($('.collection-detail').textContent));
assert(!/posting account|source post is by/i.test($('.collection-detail').textContent),'Arabic archive does not invent a posting account');
assert(!/KolevXD’s Drive collection/.test($('.collection-detail').textContent));
render('gallery-file-art-a59dccf8ae1ad167');
assert(/SourceKolevXD’s Drive collection/.test($('.collection-detail').textContent));
assert(/Folder credit:/.test($('.collection-detail').textContent));
const newDriveRecord=w.GZR_GALLERY.files.find(f=>f.sourceId==='1RJXOgwapnp7SlMUHm2zC5l7aKkCL1Nr5');
assert(newDriveRecord && !newDriveRecord.creatorCredit,'new Drive artwork has no inferred creator credit');
assert.equal(newDriveRecord.volume,null);assert.equal(newDriveRecord.chapterLabel,null);
assert(!w.GZR_GALLERY.files.some(f=>f.sourceId==='1k83ke-3sMLoPUKZcV9LEpKY1JMod3hFc'),'visually duplicate Drive file is not imported');
render('gallery-file-'+newDriveRecord.id);
assert(/Folder credit: 十转净网蛊的漏网之鱼/.test($('.collection-detail').textContent));
assert(/Not yet assigned/.test($('.collection-detail').textContent));
assert(/not independently verified against the artist’s original posts/.test($('#collection-body').textContent));
assert(!/Artist credit on the artwork:/.test($('.collection-detail').textContent));
assert($('.collection-detail a[href*="drive.google.com/drive/folders/"]').textContent.includes('Open source folder'));
render('gallery-recent');
const newDriveCard=$('[data-view-art="'+newDriveRecord.id+'"]');
assert(newDriveCard && newDriveCard.textContent.includes('Folder credit: 十转净网蛊的漏网之鱼'),'Drive account is labelled as source folder on gallery cards');
assert(w.GZR_MEDIA_SEARCH('Fang Yuan and his clones 2').some(x=>x.kind==='Artwork · Folder credit: 十转净网蛊的漏网之鱼'),'global gallery search does not call the Drive folder account the artist');
render(w.GZR_ARTIST_ROUTE('artist-270'));
assert.equal($('.collection-artist-head h3').textContent,'荔枝西瓜蛋');
assert($('.collection-artist-head a[aria-label="Rednote (opens in a new tab)"][href="https://www.rednote.com/user/profile/5d08df45000000001100f261"]'));
assert(/profile link above is a source reference/.test($('.collection-artist-head').textContent));
assert(/not assumed to be the original artist/.test($('.collection-artist-head').textContent));
render(w.GZR_ARTIST_ROUTE('artist-272'));
assert.equal($('.collection-artist-head h3').textContent,'白凝冰');
assert(/REDNOTE POSTING ACCOUNT/.test($('.collection-artist-head').textContent));
assert(/not assumed to be the original artist/.test($('.collection-artist-head').textContent));
render(w.GZR_ARTIST_ROUTE('artist-257'));
assert(/UNATTRIBUTED DRIVE ARCHIVE/.test($('.collection-artist-head').textContent));
assert(/separate Arabic-labelled Drive archive/.test($('.collection-artist-head').textContent));
render('gallery');assert.equal($('#collection-hide'),null);assert.equal(w.document.querySelectorAll('.is-concealed').length,0);assert.notEqual($('.collection-card h4').textContent,'Hidden artwork');
// The portrait is also the soft background, and social links remain labelled
// for assistive technology even when their visible labels are icons.
render('gallery-artist-104');
const head=$('.collection-artist-head');
assert(head.getAttribute('style').includes($('.collection-artist-visual img').getAttribute('src')));
for(const name of ['ArtStation','TikTok','Instagram','Rednote']){
 const a=head.querySelector('a[aria-label="'+name+' (opens in a new tab)"]');
 assert(a && a.querySelector('svg[aria-hidden="true"]'));assert.equal(a.getAttribute('target'),'_blank');assert(/noopener/.test(a.rel));
}
assert(head.querySelector('a[href^="https://drive.google.com/"]').textContent.includes('source folder'));
render('gallery-artist-102');
assert($('.collection-social-fallback[aria-label="ibisPaint (opens in a new tab)"] span').textContent==='ibisPaint','unknown brands retain a visible label');
render('gallery-artist-103');assert(/profile image unverified/.test($('.collection-artist-visual').textContent),'artwork fallback remains explicitly labelled');
render('gallery-artist-001');assert(!$('.collection-social'),'no fabricated social links');
render('gallery-file-art-797144f9c9f3134a');assert($('.collection-creator-source[href="https://ullaseu.artstation.com/projects/EzYZln"]'));assert(/visually matched/.test($('#collection-body').textContent));assert(!/not independently verified against the artist’s original posts/.test($('#collection-body').textContent));
render('gallery-file-art-f79bde89ebbb84c7');assert.equal($('.collection-detail h3').textContent,'How hard can one person’s perseverance be? (一个人的坚持，会有多难？)');assert($('.collection-creator-source[href="https://www.bilibili.com/video/BV1H7ATexEXU/"]'));assert(/Creator’s project title/.test($('.collection-detail').textContent));
render('gallery-file-art-a582ecfda1867f93');assert.equal($('.collection-detail h3').textContent,'Wu Shuai');assert($('.collection-creator-source[href="https://ullaseu.artstation.com/projects/V8g2e5"]'));
render('gallery-file-art-2b7b18d40a52daa2');assert($('.collection-creator-source[href="https://www.bilibili.com/video/BV1BHT46tEUY/"]'));assert(!/Collection series label · unverified/.test($('.collection-detail').textContent));
render('gallery-file-art-a59dccf8ae1ad167');assert(!$('.collection-creator-source'));assert(/not independently verified against the artist’s original posts/.test($('#collection-body').textContent));
// Collection numbers stay on cards; opened images distinguish creator titles,
// provisional subjects and unidentified art, including when advancing the viewer.
w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
render('gallery-artist-104');
// "Reverend Insanity artwork 17" is a source title two different artists used,
// so its card carries the credited artist; the record that no longer shares a
// title shows its own name instead.
const sharedCard=$('[data-view-art="art-897af48333e6f1cc"]');
assert.equal(sharedCard.querySelector('h4').textContent,'Reverend Insanity artwork 17, Ullasseu','a shared source title is qualified by the credited artist');
const creatorCard=$('[data-view-art="art-797144f9c9f3134a"]');
assert.equal(creatorCard.querySelector('h4').textContent,'Reverend Insanity artwork 16','a title that is no longer shared is not qualified');
creatorCard.focus();const initialPath=w.location.pathname;creatorCard.click();assert.equal(w.location.pathname,'/wiki/gallery-file-art-797144f9c9f3134a/','preview URL identifies the artwork');
assert.equal($('.art-viewer-info h3').textContent,'Fang Yuan and Treasure lotus');
assert(/Creator’s project title/.test($('.art-viewer-info').textContent));
assert(/Collection: Reverend Insanity artwork 16/.test($('.art-viewer-info').textContent));
assert($('.art-viewer-stage img').alt.includes('Fang Yuan and Treasure lotus'));
// Artist galleries list newest-added first, so "next" from this card moves
// toward older imports; the neighbour here is whatever was catalogued right
// before this file, not after it.
$('.art-viewer [data-view-next]').click();assert.equal($('.art-viewer-info h3').textContent,'Fang Yuan · Red Lotus');
$('.art-viewer [data-view-close]').click();assert(!$('.art-viewer'));assert.equal(w.location.pathname,initialPath,'close restores gallery URL');assert(creatorCard.isConnected);assert.equal(w.document.activeElement,creatorCard);
render('gallery-file-art-f840d2230087fb37');assert.equal($('.collection-detail h3').textContent,'Bai Ning Bing');assert(/Related subjects · provisional/.test($('.collection-detail').textContent));
const PENDING_SUBJECT_IDS=new Set(fs.readFileSync('research/art/manifest/identification-pending-2026-11-16.jsonl','utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l).id));
render('gallery-file-art-a05bc6fee7c8ef8c');assert.equal($('.collection-detail h3').textContent,'Page 2');assert(/Creator’s project: Spectral Soul memories manga part 1/.test($('.collection-detail').textContent));
assert(/may still be provisional/.test($('.collection-detail').parentElement.textContent));
render('gallery-file-art-a59dccf8ae1ad167');const unknown=w.GZR_GALLERY.files.find(f=>f.id==='art-a59dccf8ae1ad167');
if(!unknown.subjects.length)assert(/Artwork title not yet identified/.test($('.collection-detail h3').textContent));
// A record with no subjects shows its own catalogue title instead of the placeholder.
render('gallery-file-art-cd4a79226a05dc99');assert.equal($('.collection-detail h3').textContent,'Giant Sun Immortal Venerable (Ch. 2334)');assert(/Catalogue title · not independently verified/.test($('.collection-detail').textContent));
// The naming sweep left no plate blank. Importing a new collection can, until
// its own naming pass runs, so this guards the set that is already named: a
// reviewed record may not lose its subject, and any blank must be one of the
// plates a review looked at and found no figure in rather than an oversight.
//
// "No figure" is a decision, not a gap: a landscape, a manhua strike plate or a
// crimson field carries no person, and claiming one to clear the count would be
// inventing a subject. What the review wrote for those is a real title plus an
// empty cast, so the list they sit on is authoritative.
//
// A record that has never been looked at says so: the importer writes
// `method: 'not assessed'` and no cast. It is not a named plate that lost its
// subject, so the two are counted apart -- a freshly imported collection must
// not be able to pass itself off as reviewed, and a reviewed plate must not be
// allowed to go blank.
const unnamed=w.GZR_GALLERY.files.filter(f=>!f.subjects.length);
for(const f of unnamed){
  assert(PENDING_SUBJECT_IDS.has(f.id)||f.method==='not assessed',
    'unnamed plate must be on the review list or never reviewed: '+f.id);
}
// The review list may be emptied in full: when every plate on it has since been
// named, there is no no-figure plate left to represent, and asserting one exists
// would force a plate to stay blank. What must hold either way is that no id on
// the list has quietly been given a subject, or a decided "nobody" was reversed
// without a decision saying so.
const reviewedBlank=unnamed.filter(f=>PENDING_SUBJECT_IDS.has(f.id));
for(const f of w.GZR_GALLERY.files.filter(f=>PENDING_SUBJECT_IDS.has(f.id))){
  assert(!f.subjects.length,'a plate on the no-figure review list now claims a subject: '+f.id);
}
// A plate on the review list must still have been looked at: the naming pass
// gives every one of them a title of its own, so a leftover import placeholder
// next to an empty cast is an unreviewed plate hiding in the reviewed set.
for(const f of w.GZR_GALLERY.files.filter(f=>PENDING_SUBJECT_IDS.has(f.id))){
  assert(!/^Untitled study|not yet identified/i.test(f.title),'reviewed plate keeps a placeholder title: '+f.id);
}
render('gallery-file-art-e913e06496c9ce59');assert.equal($('.collection-detail h3').textContent,'Frost Jade peacock');assert(/freeing the Imperial Court land spirit/.test($('.collection-scene-context').textContent));assert(/not independently checked/.test($('.collection-scene-context').textContent));
render('gallery-file-art-c4a32be6a75e5b11');assert.equal($('.collection-detail h3').textContent,'Spring Autumn Cicada design');assert(/Creator’s project: River of time/.test($('.collection-detail').textContent));
render('gallery-file-art-3249da7e2235d5bb');assert.equal($('.collection-detail h3').textContent,'Spectral Soul Past Manhua');assert(/Collection series label · unverified/.test($('.collection-detail').textContent));assert(/not necessarily the exact moment/.test($('.collection-detail').textContent));assert(!$('.collection-creator-source'));
render('gallery-artist-104');$('[data-view-art="art-e913e06496c9ce59"]').click();assert(/freeing the Imperial Court land spirit/.test($('.art-viewer-info').textContent));assert($('.art-viewer-info a[href="https://ullaseu.artstation.com/projects/QKGgYd"]'));$('.art-viewer [data-view-close]').click();
render('gallery-artist-104');$('#collection-file-search').value='Treasure lotus';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert($('[data-view-art="art-797144f9c9f3134a"]'));
assert(w.GZR_MEDIA_SEARCH('treasure lotus').some(x=>x.slug==='gallery-file-art-797144f9c9f3134a'));
render('gallery-subject-wisdom-gu');assert($('[data-view-art="art-3c2c11a9ab16d789"]'));
render('gallery-fan-takes');assert($('[data-view-art="art-a058a960dcd92942"]'));
render('gallery-subject-blood-skull-gu');assert($('[data-view-art="winter-gathering"]'));

// Artist categories filter the artist's own media, while bottom links browse global categories.
render('gallery-artist-104');
assert(!$('.collection-subcategories'),'artist pages do not mistake individual subjects for nested categories');
const artistFiles=w.GZR_GALLERY.files.filter(f=>f.artist==='artist-104');
const artFilter=$('[data-artist-category="characters"]');assert(artFilter);
assert(artFilter.textContent.includes(String(artistFiles.filter(f=>f.categories.includes('characters')).length)));
artFilter.click();assert.equal(artFilter.getAttribute('aria-pressed'),'true');
assert.equal(w.document.querySelectorAll('.collection-card').length,artistFiles.filter(f=>f.categories.includes('characters')).length);
assert(Array.from(w.document.querySelectorAll('[data-view-art]')).every(a=>artistFiles.find(f=>f.id===a.dataset.viewArt).categories.includes('characters')));
$('#collection-file-search').value='not-a-real-subject-299';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));assert(/No artwork matches/.test($('.collection-empty').textContent));
$('#collection-file-search').value='';$('#collection-file-search').dispatchEvent(new w.Event('input',{bubbles:true}));
$('[data-artist-category=""]').click();assert.equal(w.document.querySelectorAll('.collection-card').length,artistFiles.length);
const nav=$('.collection-artist-nav');assert(nav && nav.compareDocumentPosition($('#collection-results')) & w.Node.DOCUMENT_POSITION_PRECEDING,'navigation follows the media');
assert(nav.querySelector('a[href="/wiki/gallery/"]'));assert(nav.querySelector('a[href="/wiki/gallery-artists/"]'));assert(nav.querySelector('a[href="/wiki/gallery-characters/"]'));
for(const a of w.GZR_GALLERY.artists){render('gallery-'+a.id);const artistData=w.GZR_GALLERY.files.filter(f=>f.artist===a.id);for(const button of w.document.querySelectorAll('[data-artist-category]')){const id=button.dataset.artistCategory;assert.equal(Number(button.querySelector('small').textContent),id?artistData.filter(f=>f.categories.includes(id)).length:artistData.length);}assert($('.collection-artist-nav a[href="/wiki/gallery/"]'));}

assert(/\.collection-artist-head::before\{[^}]*filter:blur\(12px\)/.test(galleryStyles),'background has a moderate blur');

w.close();
// Community route: Tolkien Gateway community-portal pattern — portal rail first, then welcome, then Get involved.
const dom2=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/community/',pretendToBeVisual:true}),w2=dom2.window;
w2.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w2.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w2.eval(m[2]);}
w2.eval(fs.readFileSync('js/gallery-data.js','utf8'));w2.eval(fs.readFileSync('js/gallery.js','utf8'));w2.eval(fs.readFileSync('js/app.js','utf8'));
const cw=w2.document.getElementById('wiki-article');
assert.equal(w2.document.querySelectorAll('#wiki-view .portal-tabs a').length,12,'community rail has 12 portals');
assert.equal(w2.document.querySelector('#wiki-view .portal-tabs .on').textContent,'Community Hub');
assert.equal(cw.firstElementChild.className,'tabs-wrap','rail is the first thing on the page, like every other portal');
assert(!cw.querySelector('.infobox'),'community portal renders no article infobox');
assert(cw.querySelector('.community-hub') && cw.querySelectorAll('.community-tile').length === 20,'community profiles, creators and artist card');
assert(!cw.querySelector('#community-directory-title'),'no duplicate hub heading');
assert.equal(cw.querySelectorAll('.community-art-grid img').length,4,'featured artists appear as a grid in one card');
for(const slug of ['community-webnovel','community-omniarch','community-kodoku','community-reddit','community-infinite-aperture','community-saga-of-gu'])assert(cw.querySelector('a[href="/wiki/'+slug+'/"]'),'profile route '+slug);
for(const url of ['https://discord.com/channels/1408047207575453796/1408076789582135307','https://discord.com/channels/344030613663252481/390202548121894912','https://discord.gg/UgwTKn4sQf'])assert(cw.querySelector('a[href="'+url+'"]'),'Discord-only community goes directly to Discord');
assert(cw.querySelector('img[src="/assets/community/webnovel-logo.png"]') && cw.querySelector('img[src="/assets/community/reddit-logo.png"]'),'recognisable platform logos');
assert.equal(cw.querySelectorAll('.tabs-wrap').length,1,'single rail');
for(const slug of ['community-webnovel','community-omniarch','community-kodoku','community-reddit','community-infinite-aperture','community-saga-of-gu','community-gu-art','community-immortal-gu-land','community-readers-discord']){
 w2.history.pushState({},'', '/wiki/'+slug+'/');w2.dispatchEvent(new w2.Event('route'));
 assert(cw.querySelector('.community-profile-head') && cw.querySelector('.community-project'), 'profile opens with project cards: '+slug);
}
for(const [slug,label] of [['community-infinite-aperture','Discord channel'],['community-gu-art','Discord channel'],['community-immortal-gu-land','Discord channel'],['community-readers-discord','Join Discord']]){
 w2.history.pushState({},'', '/wiki/'+slug+'/');w2.dispatchEvent(new w2.Event('route'));
 const links=[...cw.querySelectorAll('.community-profile-links a')];
 assert(links[0].textContent.includes(label),'accurate Discord destination: '+slug);
 assert.equal(new Set(links.map(a=>a.href)).size,links.length,'no duplicate profile links: '+slug);
}
w2.history.pushState({},'', '/wiki/community-webnovel/');w2.dispatchEvent(new w2.Event('route'));
assert(cw.querySelector('a[href="https://www.webnovel.com/comic/reverend-insanity_16914029906866101"] img[src*="bookcover/16914029906866101"]'),'webnovel comic links with its own cover');
w2.history.pushState({},'', '/wiki/community-omniarch/');w2.dispatchEvent(new w2.Event('route'));assert(cw.querySelector('a[href="https://theomniarch.com.ng/"]'),'personal archive prominently linked');
w2.history.pushState({},'', '/wiki/community-reddit/');w2.dispatchEvent(new w2.Event('route'));
assert(cw.querySelector('a[href="https://www.reddit.com/r/NeverEndInsanity/"]'),'alternate subreddit');
assert(cw.querySelector('#reddit-week') && cw.querySelector('#reddit-all'),'two Reddit ranking shelves');
w2.history.pushState({},'', '/wiki/community-infinite-aperture/');w2.dispatchEvent(new w2.Event('route'));
assert(cw.querySelector('#load-tiktok') && cw.querySelector('a[href="https://www.tiktok.com/@infiniteaperturee"]'),'TikTok showcase');
assert(cw.querySelector('.game-preview-player iframe[src*="autoplay=1"][src*="mute=1"]') && cw.querySelector('a[href="https://www.youtube.com/watch?v=lSFNtn0N0_s"]'),'inline game video and source fallback');
w2.history.pushState({},'', '/wiki/fang-yuan/');w2.dispatchEvent(new w2.Event('route'));
assert(cw.querySelector('a.chapter-reference[href="/reader/chapter-1/"]'),'chapter citations link to reader');
// The encyclopedia index is populated, searchable and its category pages have members.
w2.history.pushState({},'', '/wiki/contents/');w2.dispatchEvent(new w2.Event('route'));
assert.equal(w2.document.getElementById('wiki-title').textContent,'Encyclopaedia Index');
assert.equal(cw.querySelectorAll('.index-subject').length,13,'visual entry cards');
assert(cw.querySelectorAll('.index-feature').length>=6,'featured article shelf');
assert(cw.querySelector('.index-letter a[href="/wiki/fang-yuan"]'),'A–Z contains story pages');
assert(cw.querySelector('a[href="/wiki/gallery/"]') && /spoilers/i.test(cw.querySelector('.index-more').textContent),'gallery is separate with spoiler warning');
const filter=cw.querySelector('#index-filter');filter.value='fang yuan';filter.dispatchEvent(new w2.Event('input'));
assert(cw.querySelectorAll('.index-letter li:not([hidden])').length>=1 && [...cw.querySelectorAll('.index-letter li:not([hidden])')].every(el=>el.textContent.toLowerCase().includes('fang yuan')),'filter narrows directory');
filter.value='not an entry';filter.dispatchEvent(new w2.Event('input'));assert(!cw.querySelector('#index-no-results').hidden,'filter empty state');
filter.value='';filter.dispatchEvent(new w2.Event('input'));assert(cw.querySelectorAll('.index-letter li:not([hidden])').length>10,'clearing filter restores index');
w2.history.pushState({},'', '/wiki/category-indexes/');w2.dispatchEvent(new w2.Event('route'));
assert(/Indexes are lists/.test(cw.textContent),'category description visible');
assert(cw.querySelector('#sec-members') && cw.querySelector('a[href="/wiki/contents"]'),'category lists its members');
w2.history.pushState({},'', '/wiki/category-characters/');w2.dispatchEvent(new w2.Event('route'));
assert(cw.querySelector('a[href="/wiki/fang-yuan"]'),'other category pages list members too');
w2.close();
// Adaptations route: the page was nearly blank (rail only) — keyless portals now render their labelled boxes.
const dom3=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/adaptations/',pretendToBeVisual:true}),w3=dom3.window;
w3.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w3.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w3.eval(m[2]);}
w3.eval(fs.readFileSync('js/gallery-data.js','utf8'));w3.eval(fs.readFileSync('js/gallery.js','utf8'));w3.eval(fs.readFileSync('js/app.js','utf8'));
const a3=w3.document.getElementById('wiki-article');
assert.equal(w3.document.querySelector('#wiki-view .portal-tabs .on').textContent,'Adaptations & Media');
assert.equal(a3.querySelectorAll('.adaptation-card').length,4,'four sourced adaptation cards');
assert(/Kodoku Studio/.test(a3.textContent)&&/Ranhui Culture/.test(a3.textContent)&&/纵横AIGC/.test(a3.textContent)&&/Infinite Aperture/.test(a3.textContent),'each project is identified');
assert(a3.querySelector('a[href="/wiki/community-infinite-aperture/"]'),'game details route');w3.close();
// --- NSFW tier: blurred in the grid, opens on tap -------------------------
// A fresh window: earlier blocks close theirs, and a closed window ignores
// events. The fixture is synthetic so the shipped catalogue stays at zero
// mature files until a reviewed one is deliberately imported.
const domN=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/gallery-mature/',pretendToBeVisual:true}),w4=domN.window;
w4.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w4.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w4.eval(m[2]);}
w4.eval(fs.readFileSync('js/gallery-data.js','utf8'));w4.eval(fs.readFileSync('js/gallery.js','utf8'));w4.eval(fs.readFileSync('js/app.js','utf8'));
const mDraft=JSON.parse(JSON.stringify(w4.GZR_GALLERY.files.find(f=>f.id==='art-3c2c11a9ab16d789')));
mDraft.id='art-maturetest00000001';mDraft.mature=true;mDraft.title='Mature fixture';
mDraft.image='/assets/collection/art-maturetest00000001.webp';mDraft.thumbnail='/assets/collection/art-maturetest00000001-thumb.webp';
w4.GZR_GALLERY.files.push(mDraft);
// A window only counts as new if nothing has closed it: jsdom ignores events
// on a closed window, silently. Assert it explicitly so a broken setup fails
// loudly instead of looking like a product bug.
function assertLive(win,label){assert(!('_closed' in win)||win.location, label+' window is live');}
const N=s=>w4.document.querySelector(s);
const rN=id=>{N('#gallery').innerHTML=w4.renderImagesGallery(id);w4.mountImagesGallery();};
w4.document.body.insertAdjacentHTML('beforeend','<main id="gallery"></main>');
const built=fs.readFileSync('js/gallery-data.js','utf8');
assert(!built.includes('matureBasis')&&!built.includes('creatorCreditBasis'),'gate basis is a private editorial field and never enters public data');
assert(w4.OMNIARCH_ARTICLES['gallery-mature'],'NSFW route registered');
// Searching for the word people actually use must reach the tier.
// Real catalogue now ships NSFW records, so this searches the live data.
{const hits=w4.GZR_MEDIA_SEARCH('nsfw');
 assert(hits.length>0,'searching "nsfw" finds the tier');
 assert(hits.every(h=>h.mature),'every hit for that word is marked mature');
 assert(hits.every(h=>/NSFW/.test(h.kind)),'each result labels itself NSFW');}
assert.equal(w4.OMNIARCH_ARTICLES['gallery-mature'].t,'NSFW artwork (blurred)','route is labelled the way people search for it');
assert(!w4.localStorage.getItem('ri-gallery-mature'),'the tier starts blurred');

rN('gallery-mature');
assert(N('.collection-mature-gate')&&/NSFW/.test(N('.collection-mature-gate').textContent),'NSFW page states what it is');
assert(N('.collection-card-mature'),'the file is listed, so the folder has a visible home');
assert(!N('.collection-card-mature .is-revealed'),'listed tile renders blurred, not the artwork');
assert(N('.collection-nsfw'),'tile carries an NSFW badge');
assert(N('[data-mature-tap]'),'blurred tile is tappable');
assert(w4.GZR_GALLERY.files.filter(f=>f.mature).every(f=>!f.unblurred),'no separate unblurred derivative is published');

// Tapping reveals in place, without navigating.
const pathBefore=w4.location.pathname;
N('[data-mature-tap]').click();
assert.equal(w4.location.pathname,pathBefore,'tap does not navigate away from the gallery');
assert(N('.collection-card-mature .is-revealed'),'tap reveals the artwork on its tile');
assert(!w4.localStorage.getItem('ri-gallery-mature'),'tap-open is never stored as a preference');
// The blur is a filter over the real thumbnail: one file, no unblurred twin.
assert(/\.collection-blur img\{[^}]*filter:blur\(/.test(galleryStyles),'blur is a CSS filter on the thumbnail');
// Very light blur only: the artwork must stay readable, and the tile must not
// be tinted, dimmed or desaturated. The collection is pencil work on white,
// which any heavy blur erases completely.
{const m=galleryStyles.match(/\.collection-blur img\{[^}]*filter:blur\(([\d.]+)px\)/);
 assert(m,'blur radius is a plain px value');
 assert(Number(m[1])<=3,'blur stays very light so the art is visible (got '+m[1]+'px)');
 const rule=galleryStyles.match(/\.collection-blur img\{[^}]*\}/)[0];
 assert(!/saturate|brightness|grayscale|sepia|hue-rotate/.test(rule),'no colour tint or dimming on the blurred artwork');
 assert(!/red|b3261e/.test(rule),'no red wash');}
assert(!/repeating-linear-gradient\(135deg/.test(galleryStyles.split('Mature gate')[1]||''),'no hatching behind mature tiles');
assert(/\.collection-blur\.is-revealed img\{filter:none/.test(galleryStyles),'revealing clears the filter rather than swapping the file');
assert(!/\.collection-nsfw\{[^}]*b3261e/.test(galleryStyles),'the NSFW badge is not red');
// A higher-specificity .collection-picture>span rule with inset:0 once stretched
// .collection-nsfw (rgba(20,20,22,.7)) across the whole tile, dimming every NSFW
// image both before and after reveal. Verify computed styles on the real DOM.
{const st=w4.document.createElement('style');st.textContent=galleryStyles;w4.document.head.appendChild(st);
 const badge=w4.getComputedStyle(N('.collection-card-mature .collection-nsfw'));
 assert.equal(badge.top,'6px','NSFW badge stays pinned to top-left');
 assert.equal(badge.left,'6px','NSFW badge stays pinned to top-left');
 assert(['','auto'].includes(badge.right),'NSFW badge does not stretch across the tile to dim the image');
 assert(['','auto'].includes(badge.bottom),'NSFW badge does not stretch down the tile to dim the image');
 assert.equal(badge.color,'rgb(255, 255, 255)','NSFW badge text stays white');
 const blurWrap=w4.getComputedStyle(N('.collection-card-mature .collection-blur'));
 assert.equal(blurWrap.backgroundColor,'rgba(0, 0, 0, 0)','blur wrapper adds no dim background');}
// Every mature record that is actually published must still reach the gallery
// with the flag set, and be filtered into the NSFW route. A catalogue edit that
// lost the flag would publish the picture unblurred, which the fixture above
// cannot catch because it builds its own record.
// The fixture above is added to the same list, so count only real records and
// name the three reviewed ones: a lost flag has to fail even with the fixture
// in place.
{const real=w4.GZR_GALLERY.files.filter(f=>f.mature&&!f.id.startsWith('art-maturetest'));
 // The gated set is not a hand-written count and not a folder label: it is the
 // per-image review. A collection's owner marking a folder adult says nothing
 // about an individual picture -- both gated collections turned out to mix
 // adult work with ordinary studies -- so the manifest of reviewed verdicts is
 // the source of truth, and a catalogue edit that drops a flag on a reviewed
 // image fails here rather than publishing the picture unblurred.
 const review=fs.readFileSync('research/art/manifest/mature-review-2026-11-17.jsonl','utf8')
   .split('\n').filter(l=>l.trim()).map(l=>JSON.parse(l));
 const expected=review.filter(r=>r.verdict==='gated').map(r=>r.id);
 const unexpectedly=review.filter(r=>r.verdict==='ordinary').map(r=>r.id)
   .filter(id=>real.some(f=>f.id===id));
 assert(!unexpectedly.length,'a record reviewed as ordinary is not still gated ('+unexpectedly.length+')');
 const missing=expected.filter(id=>!real.some(f=>f.id===id));
 assert(!missing.length,'reviewed records still carry the mature flag (missing '+missing.length+': '+missing.slice(0,3).join(', ')+')');
 assert.equal(real.length,expected.length,'only reviewed records are gated (got '+real.length+', expected '+expected.length+')');
 assert(real.every(f=>f.image&&f.thumbnail&&!f.unblurred),'each gated record has a blurred-derivative pair, not an unblurred twin');
 const nsfw=real.map(f=>f.id).sort();
 const listed=(w4.OMNIARCH_ARTICLES['gallery-mature']&&w4.OMNIARCH_ARTICLES['gallery-mature'].ids)||[];
 if(listed.length)assert.equal(listed.map(x=>typeof x==='string'?x:x.id).sort().join(','),nsfw.join(','),'the NSFW route lists exactly the gated records');}
// The gate container and its button must be ordinary surfaces. The site's
// --tg-color-progressive is #8e2622 in the light theme, so using it here paints
// a dark red panel; that is what the collection owner saw and rejected.
{const gate=galleryStyles.match(/\.collection-mature-gate\{[^}]*\}/)[0];
 assert(!/progressive/.test(gate),'gate container is not painted with the red accent');
 const btn=galleryStyles.match(/\.collection-mature-open\{[^}]*\}/)[0];
 assert(!/progressive/.test(btn),'gate button is not painted with the red accent');}
// The tile says NSFW plainly; the caption is not a blurry run-on title.
assert(!/NSFW · /.test(fs.readFileSync('js/gallery.js','utf8')),'card title is not "NSFW · <title>"');
assert(/<h4>'\+e\(held\?'NSFW':cardTitle\(f\)\)/.test(fs.readFileSync('js/gallery.js','utf8')),'mature card title is simply NSFW');

// The blur returns for a new visit.
const domR=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/gallery-mature/',pretendToBeVisual:true});
assert(!domR.window.localStorage.getItem('ri-gallery-mature'),'a new visit starts blurred again');

// The tier appears in ordinary browsing too, still blurred and still tappable.
// A fresh window so the earlier tap on this fixture is not still remembered.
const domB=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/gallery-recent/',pretendToBeVisual:true}),w5=domB.window;
w5.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w5.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w5.eval(m[2]);}
w5.eval(fs.readFileSync('js/gallery-data.js','utf8'));w5.eval(fs.readFileSync('js/gallery.js','utf8'));w5.eval(fs.readFileSync('js/app.js','utf8'));
const mDraft2=JSON.parse(JSON.stringify(mDraft));w5.GZR_GALLERY.files.push(mDraft2);
const N5=s=>w5.document.querySelector('#gallery '+s);
w5.document.body.insertAdjacentHTML('beforeend','<main id="gallery"></main>');
w5.document.getElementById('gallery').innerHTML=w5.renderImagesGallery('gallery-recent');w5.mountImagesGallery();
const recentIds=w5.document.querySelector('#gallery #collection-results').dataset.files.split(',');
assert(recentIds.includes('art-maturetest00000001'),'Recent uploads lists the tier so it has a home');
assert(N5('.collection-card-mature [data-mature-tap]'),'and it is still blurred and tappable there');
assert(N5('.collection-card-mature .collection-nsfw'),'the NSFW badge follows the file everywhere');
w5.close();

// Switching the tier on is separate from tapping a single file.
w4.localStorage.setItem('ri-gallery-mature','open');
rN('gallery-mature');
assert(N('.collection-mature-gate'),'page still explains itself when the tier is on');
N('[data-mature="close"]').click();
assert(!w4.localStorage.getItem('ri-gallery-mature'),'switching the tier off clears the stored preference');
rN('gallery-mature');
assert(!N('.collection-card-mature .is-revealed'),'switching off re-blurs the tile');
w4.close();
console.log(`PASS: category hub, all ${w.GZR_GALLERY.artists.length} artist pages, all artwork detail pages, artist/file search, AI cross-category, volume, pending states, always-visible artwork; images rail restored; community rail-first; adaptations no longer blank; Recent uploads heading live; NSFW tier blurs, opens on tap, and forgets on reload`);

// --- Shared source titles, queued collections and private filenames ---
const domQ=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/gallery/',pretendToBeVisual:true}),w6=domQ.window;
w6.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};w6.scrollTo=function(){};
for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w6.eval(m[2]);}
for(const extra of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/app.js'])w6.eval(fs.readFileSync(extra,'utf8'));
w6.document.body.insertAdjacentHTML('beforeend','<main id="gallery"></main>');
const N6=s=>w6.document.querySelector('#gallery '+s);
const r6=id=>{w6.document.getElementById('gallery').innerHTML=w6.renderImagesGallery(id);w6.mountImagesGallery();};
// The collection reuses one source title for several different pictures, so two
// cards must never read as the same work.
r6('gallery-artist-118');
const t118=Array.from(w6.document.querySelectorAll('#gallery .collection-card h4')).map(e=>e.textContent);
assert(t118.some(t=>/, yiul$/.test(t)),'a shared source title is qualified by the credited artist');
assert(!t118.some(t=>/^Artwork \d+$/.test(t)),'the artist\'s own filenames name their cards instead of the import numbering');
assert.equal(new Set(t118).size,t118.length,'artist page shows no two cards with the same caption');
// `wu-shuai` shares its source title with nine other records across the
// collection (the same filenames, by six different credited artists), so its
// page must state the count rather than imply a unique work.
// The count is read from the catalogue, not hardcoded: importing another
// collection that reuses the filename must not break the assertion, and a page
// that stops counting must still fail it.
const catalogueJson=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
const sharedTitles={};
for(const r of catalogueJson.files){sharedTitles[r.title]=(sharedTitles[r.title]||0)+1;}
const wuShuaiCount=sharedTitles['Wu Shuai'];
assert(wuShuaiCount>1,'the catalogue reuses the source title "Wu Shuai"');
r6('gallery-file-wu-shuai');
const shared=w6.document.querySelector('#gallery').textContent.replace(/\s+/g,' ');
assert(new RegExp('gives this source title to '+wuShuaiCount+' different artworks').test(shared),'detail page states how many artworks share the title ('+wuShuaiCount+')');
assert(/none is invented/.test(shared),'and says the title is not invented');
// Every collection in the queue has now been imported, so no artist page may
// still describe its collection as waiting: a stale "not published yet" note on
// a page full of pictures is worse than no note at all.
for(const artistId of ['artist-098','artist-105','artist-121','artist-123']){
  r6('gallery-'+artistId);
  const text=w6.document.querySelector('#gallery').textContent.replace(/\s+/g,' ');
  assert(!/has been published yet|not been imported yet|queued behind/.test(text),
    artistId+' publishes its images without claiming the collection is still queued');
  assert(/Explore \d+ imported images?/.test(text),artistId+' states how many images it publishes');
}
assert(!/GZR_PENDING = \{[^}]/.test(fs.readFileSync('js/pending-queue.js','utf8'))||
  Object.keys(JSON.parse(fs.readFileSync('js/pending-queue.js','utf8').replace(/^[^{]*/,'').replace(/;\s*$/,''))).length===0,
  'the pending queue is empty once every queued collection is imported');
// Images held more than once are reported as a fact about the collection.
r6('gallery-file-art-0b118e3984cbb2e0');
assert(/holds 2 copies of this same image/.test(w6.document.querySelector('#gallery').textContent.replace(/\s+/g,' ')),'a duplicated image says so once');
// Source filenames are private evidence for every file, not only the flagged ones.
assert(!/originalFilename/.test(fs.readFileSync('js/gallery-data.js','utf8')),'no source filename reaches public data');
assert(!/hideOriginalFilename/.test(fs.readFileSync('js/gallery-data.js','utf8')),'nor the filename flag');
assert(/"originalFilename":/.test(fs.readFileSync('research/art/catalogue.json','utf8')),'the research catalogue still keeps them');
w6.close();
// The skip link is one control serving two mutually exclusive views. Aimed at a
// fixed view it lands on a hidden element on every page of the other kind.
{
  const dom=new JSDOM(shellHtml,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/',pretendToBeVisual:true}),w=dom.window;
  w.matchMedia=function(){return {matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}};
  w.scrollTo=function(){};
  for(const m of shellHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){const src=(m[1].match(/src=\"([^\"]+)\"/)||[])[1];if(src||/type=["']application\/ld\+json["']/i.test(m[1]))continue;if(/\S/.test(m[2]))w.eval(m[2]);}
  w.eval(fs.readFileSync('js/gallery-data.js','utf8'));w.eval(fs.readFileSync('js/gallery.js','utf8'));w.eval(fs.readFileSync('js/app.js','utf8'));
  const skip=w.document.querySelector('.skip-link');
  assert(skip,'the shell carries a skip link');
  assert(skip.textContent.trim(),'the skip link has text');
  assert.equal(skip.getAttribute('href'),'#main-view','on the landing page it aims at the landing view');
  w.history.pushState(null,'','/wiki/chapter-1');
  w.dispatchEvent(new w.Event('route'));
  assert(!w.document.getElementById('wiki-view').hidden,'the article view is the one on screen');
  assert.equal(skip.getAttribute('href'),'#wiki-view','on an article it aims at the article view');
  assert(!w.document.querySelector(skip.getAttribute('href')).hidden,'the target is visible, so the link actually moves focus');
  w.history.pushState(null,'','/');
  w.dispatchEvent(new w.Event('route'));
  assert.equal(skip.getAttribute('href'),'#main-view','and back to the landing view');
  dom.window.close();
}
console.log('PASS: shared source titles are qualified, queued collections state their real counts, duplicate images are declared, source filenames stay private, the skip link follows the visible view');
