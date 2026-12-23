const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core'),binary=require('@sparticuz/chromium').default;
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8000';
function assertSquircle(shape,message){assert(['squircle','superellipse(2)'].includes(shape.trim()),message)}
(async()=>{const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});try{
 const page=await browser.newPage({viewport:{width:1350,height:850}});
 for(const width of [320,375,768,1350]){
  await page.setViewportSize({width,height:850});await page.goto(base+'/');
  assert.equal(await page.locator('.template-navpill a[href^="/wiki/articles"]').count(),0);
  assert.equal(await page.locator('#home-news-title').textContent(),'Featured Posts');
  const quoteMarkSize=await page.locator('.tg-mainpage-featured-quote').evaluate(el=>parseFloat(getComputedStyle(el,'::before').fontSize));assert(quoteMarkSize<=144,`decorative quote mark stays contained at ${width}px`);
  const style=await page.evaluate(()=>{const title=document.getElementById('home-news-title'),featured=[...document.querySelectorAll('#main-view > .tg-section-divider > span')].find(e=>e.textContent==='Highlights'),a=getComputedStyle(title),b=getComputedStyle(featured);return {font:a.fontFamily,size:a.fontSize,weight:a.fontWeight,spacing:a.letterSpacing,otherFont:b.fontFamily,otherSize:b.fontSize,otherWeight:b.fontWeight,otherSpacing:b.letterSpacing}});
  assert.deepEqual([style.font,style.size,style.weight,style.spacing],[style.otherFont,style.otherSize,style.otherWeight,style.otherSpacing],'heading matches Highlights divider');
  assert(/Poppins/i.test(style.font),'heading uses Poppins');
  assert(/Poppins/i.test(await page.locator('.home-news-grid .news-card h3').first().evaluate(el=>getComputedStyle(el).fontFamily)),'post titles use Poppins');
  assert.equal(await page.locator('.home-news-heading .home-eyebrow').count(),0,'no unnecessary desk label');
  const placement=await page.evaluate(()=>{const grid=document.querySelector('.home-news-grid').getBoundingClientRect(),link=document.querySelector('.home-news-more a').getBoundingClientRect(),section=document.querySelector('.home-news').getBoundingClientRect();return {below:link.top>=grid.bottom,right:Math.abs(link.right-section.right)<2}});
  assert(placement.below && placement.right,`See more sits below and right at ${width}px`);
  assert.equal(await page.locator('.home-news-grid .news-card').count(),4,'three current posts plus the permanent Guide are featured on the homepage');
  const homeCards=page.locator('.home-news-grid .news-card');
  const guideCard=page.locator('.home-news-grid .news-card[href="/wiki/articles-using-the-encyclopaedia/"]');
  assert.equal(await guideCard.count(),1,'the Guide remains in the featured cards');
  assert.equal(await homeCards.first().getAttribute('href'),'/wiki/articles-using-the-encyclopaedia/','the permanent Guide leads the desktop featured posts');
  assert.notEqual(await homeCards.nth(1).getAttribute('href'),'/wiki/articles-using-the-encyclopaedia/','the newest post is also featured immediately after the Guide');
  const featuredPositions=await homeCards.evaluateAll(es=>es.map(e=>({href:e.getAttribute('href'),y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width})));
  const guidePosition=featuredPositions.find(p=>p.href==='/wiki/articles-using-the-encyclopaedia/'),otherPositions=featuredPositions.filter(p=>p.href!=='/wiki/articles-using-the-encyclopaedia/');
  if(width<=600)assert(guidePosition.width>width*.8&&guidePosition.y>Math.max(...otherPositions.map(p=>p.y)),'mobile moves the wide Guide to the last row');else assert(guidePosition.y<=Math.min(...otherPositions.map(p=>p.y)),'desktop keeps the Guide first');
  assert.equal(await guideCard.locator('.news-card-image img').getAttribute('src'),'/assets/inline/gu-seal-icon.png','the permanent Guide card keeps its optimized seal thumbnail');
  const homeImageStyle=await guideCard.locator('.news-card-image img').evaluate(img=>{const r=img.parentElement.getBoundingClientRect(),style=getComputedStyle(img);return {fit:style.objectFit,ratio:r.width/r.height,shape:style.getPropertyValue('corner-shape'),radius:style.borderRadius}});
  assert.equal(homeImageStyle.fit,'contain','the featured Guide seal is contained rather than cropped');
  assert(homeImageStyle.radius!=='0px','homepage artwork has a softened squircle frame');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle')))assertSquircle(homeImageStyle.shape,'modern browsers use a true superellipse corner');
  assert.equal(await page.locator('.home-news-grid .news-image-number').count(),0,'post cards have no decorative numbers');
  assert.equal(await page.evaluate(()=>window.OMNIARCH_NEWS.length),14,'all fourteen editorial stories remain in the data');
  assert.equal(await page.locator('.home-news-grid .news-card a').count(),0,'no nested links');
  assert.equal(await page.locator('.home-news-more a').getAttribute('href'),'/wiki/articles/');
  await page.evaluate(()=>{window.__testOriginalNews=window.OMNIARCH_NEWS;let original=window.OMNIARCH_NEWS[0];window.OMNIARCH_NEWS=Array.from({length:10},(_,i)=>({...original,featured:undefined,slug:original.slug,title:'Test '+i,date:`2026-11-${String(i+1).padStart(2,'0')}`,dateLabel:`November ${i+1}, 2026`}));document.getElementById('home-news-feed').innerHTML=window.renderHomeNewsHTML()});
  const cards=page.locator('.home-news-grid .news-card');assert.equal(await cards.count(),4);assert((await cards.first().innerText()).includes('Test 9'),'newest first');
  const positions=await cards.evaluateAll(es=>es.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width})));if(width<=600){assert(Math.abs(positions[0].y-positions[1].y)<2,'the first two posts form a pair on mobile');assert(positions[2].y>positions[1].y,'the third post follows the first pair');assert(positions[3].y>positions[2].y,'the last post follows the current stories')}else{assert(Math.abs(positions[0].y-positions[1].y)<2,'desktop cards share a grid row');assert(positions[0].width<width*.6,'desktop cards stay compact')}assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'no overflow');
  await page.evaluate(()=>{window.OMNIARCH_NEWS=window.__testOriginalNews;document.getElementById('home-news-feed').innerHTML=window.renderHomeNewsHTML()});await page.locator('.home-news-more a').click();await page.waitForSelector('.news-portal');assert.equal(await page.locator('#wiki-title').textContent(),'Posts');
  const archiveChair=page.locator('.news-portal .news-card[href="/wiki/articles-legendary-chair-guy/"] .news-card-image img').first();
  assert.equal(await archiveChair.getAttribute('src'),'/assets/inline/sun-tuo-chair-misattribution-2k.webp','archive cards use the optimized thumbnail');
  const archiveImageStyle=await archiveChair.evaluate(img=>({fit:getComputedStyle(img).objectFit,shape:getComputedStyle(img).getPropertyValue('corner-shape').trim(),radius:getComputedStyle(img).borderRadius}));
  assert.equal(archiveImageStyle.fit,'cover','archive card artwork fills its fixed crop without distortion');
  assert(archiveImageStyle.radius!=='0px','archive artwork has a softened squircle frame');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle')))assertSquircle(archiveImageStyle.shape,'modern browsers use a true superellipse corner');
  const editorialThumbnails={'articles-gu-zhen-ren-name':'/assets/inline/gu-name-2k.webp','articles-why-revolution':'/assets/collection/art-5de97a8ef1419a48-thumb.webp','articles-march-2020-followup-qa-infinite-bloodcore':'/assets/inline/infinite-bloodcore-cover-2k.webp','articles-ren-zu-last-two-children':'/assets/collection/art-a76bd16a840e212d-thumb.webp','articles-march-2020-qa-full-transcript':'/assets/collection/art-638eac995b2f00ce-thumb.webp'};for(const [slug,src] of Object.entries(editorialThumbnails)){const card=page.locator('.news-portal .news-card[href="/wiki/'+slug+'/"]');assert(!((await card.getAttribute('class')).includes('news-card--text-only')),slug+' uses a selected image rather than a text-only card');assert.equal(await card.locator('.news-card-image img').getAttribute('src'),src,slug+' uses its subject-matched image');assert.equal(await card.locator('.news-card-image--placeholder').count(),0,slug+' no longer uses the placeholder frame');}
  assert.match(fs.readFileSync('js/app.js','utf8'),/!cover\?' news-card--text-only'/,'every post without a cover gets a contained-card treatment');
  assert.equal(await page.locator('.news-portal .news-card').count(),14);assert.equal(await page.locator('.news-portal .news-image-number').count(),0);assert.equal(await page.locator('.news-portal .news-card a').count(),0);assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'portal has no overflow');
 }
 // Verify the homepage skin is genuinely theme-aware and reaches the card edge,
 // rather than relying on CSS source-string checks alone.
 await page.setViewportSize({width:1350,height:850});await page.goto(base+'/');
 for(const [theme,accent,paint] of [['light','#a12c2f','rgb(161, 44, 47)'],['dark','#c89a3e','rgb(200, 154, 62)']]){
  await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);await page.waitForTimeout(600);
  const design=await page.evaluate(()=>{const card=document.querySelector('.home-news-grid .news-card[href="/wiki/articles-using-the-encyclopaedia/"]'),body=card.querySelector('.news-card-body'),pseudo=getComputedStyle(body,'::before'),category=card.querySelector('.news-card-category');return {accent:getComputedStyle(document.documentElement).getPropertyValue('--editorial-post-accent').trim(),border:getComputedStyle(card).borderTopColor,label:getComputedStyle(category).color,cardBottom:card.getBoundingClientRect().bottom,bodyBottom:body.getBoundingClientRect().bottom,texture:pseudo.backgroundImage}});
  assert.equal(design.accent,accent,`${theme} editorial palette`);assert.equal(design.border,paint,`${theme} Guide outline follows its palette`);assert.equal(design.label,paint,`${theme} post label follows its palette`);
  assert(Math.abs(design.cardBottom-design.bodyBottom-1)<3,`${theme} card texture body reaches the bottom edge`);
  assert(design.texture.includes('feTurbulence'),`${theme} card wash has subtle grain`);assert(!design.texture.includes('repeating-linear-gradient'),`${theme} card wash avoids the artificial crosshatch`);
 }
 await page.goto(base+'/wiki/articles/');await page.waitForSelector('.archive-portal-link');
 for(const [theme,expected] of [['light','rgb(161, 44, 47)'],['dark','rgb(200, 154, 62)']]){
  await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);
  const stripe=await page.locator('.archive-portal-link').evaluate(el=>getComputedStyle(el).borderLeftColor);assert.equal(stripe,expected,`${theme} Author’s Archive stripe follows its palette`);
 }
 await page.goto(base+'/');
 const spotlightPalettes=['#54231d','#263c5c','#111216','#293541'];
 for(const theme of ['light','dark']){
  await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);
  for(let index=0;index<spotlightPalettes.length;index++){
   await page.locator('#slide-dots button').nth(index).click();
   const slide=await page.evaluate(()=>{const active=document.querySelector('.slide.on'),credit=active.querySelector('.credit');return {palette:active.dataset.palette,image:getComputedStyle(active.querySelector('.tg-card-image')).getPropertyValue('--slot').trim(),fade:getComputedStyle(active.querySelector('.tg-card-afterImage')).getPropertyValue('--slot').trim(),credit:credit?getComputedStyle(credit).color:null}});
   assert.equal(slide.palette,spotlightPalettes[index],`${theme} Spotlight artwork palette ${index}`);assert.equal(slide.image,spotlightPalettes[index],`${theme} Spotlight image surface palette ${index}`);assert.equal(slide.fade,spotlightPalettes[index],`${theme} Spotlight lower fade palette ${index}`);
   if(index===0)assert.equal(slide.credit,null,'Saga of Gu does not repeat its title as a credit');else assert.equal(slide.credit,'rgb(255, 255, 255)',`${theme} Spotlight credit is readable on slide ${index}`);
  }
  await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);
  const artCredit=await page.locator('.featured-article-image .credit').evaluate(el=>({color:getComputedStyle(el).color,weight:getComputedStyle(el).fontWeight,size:getComputedStyle(el).fontSize,text:el.textContent.trim()}));
  assert.equal(artCredit.color,'rgb(255, 255, 255)',`${theme} featured-art artist credit is readable`);assert.equal(artCredit.weight,'600',`${theme} artist credit has enough weight`);assert(artCredit.text.startsWith('Art:'),`${theme} artist attribution remains visible`);
 }
 const chairPath=base+'/wiki/articles-legendary-chair-guy/';
 for(const [width,height] of [[320,568],[375,667],[768,850],[1024,800],[1025,800],[1350,850]]){
  await page.setViewportSize({width,height});await page.goto(chairPath);await page.waitForSelector('.news-article');
  assert(await page.locator('.news-body').isVisible());assert.equal(await page.locator('.news-back').textContent(),'← All posts');assert.equal(await page.locator('.news-back').getAttribute('href'),'/wiki/articles/');
  const mastheadLeft=await page.evaluate(()=>{const h=document.querySelector('.site-header');h.classList.remove('is-at-top','is-scrolling-away');return h.getBoundingClientRect().left});
  if(width<=1024)assert(Math.abs(mastheadLeft)<1,`tablet masthead spans the rail gutter at ${width}px`);
  else assert(Math.abs(mastheadLeft-56)<1,`desktop masthead leaves room for the side rail at ${width}px`);
  const image=page.locator('.news-cover-frame img');await image.evaluate(img=>{img.loading='eager';return img.decode()});
  const layout=await page.evaluate(()=>{const figure=document.querySelector('.news-cover--square'),frame=document.querySelector('.news-cover-frame'),img=frame.querySelector('img'),r=frame.getBoundingClientRect(),is=getComputedStyle(img),fs=getComputedStyle(frame);return {src:img.getAttribute('src'),natural:[img.naturalWidth,img.naturalHeight],fit:is.objectFit,shape:is.getPropertyValue('corner-shape').trim(),frameShape:fs.getPropertyValue('corner-shape').trim(),frame:[r.width,r.height],maxHeight:Math.min(innerHeight*.7,52*parseFloat(getComputedStyle(document.documentElement).fontSize)),square:!!figure}});
  assert.equal(layout.src,'/assets/inline/sun-tuo-chair-misattribution-4k.webp','individual post uses the 4K cover');
  assert.deepEqual(layout.natural,[2310,3840],'the cover loads at its full 4K long-edge dimensions');
  assert.equal(layout.fit,'contain','the portrait artwork is never stretched or cropped on the article page');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle'))){assertSquircle(layout.shape,'the cover uses a true superellipse image edge');assertSquircle(layout.frameShape,'the square Chair Guy frame uses matching superellipse corners');}
  assert(layout.square,'Chair Guy cover uses a square screen-fitting frame');
  assert(Math.abs(layout.frame[0]-layout.frame[1])<2,`Chair Guy frame is square at ${width}px`);
  assert(layout.frame[1]<=layout.maxHeight+2,`Chair Guy frame stays below 70vh at ${width}px`);
  assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,`Chair Guy article has no horizontal overflow at ${width}px`);
 }
 const postData=await page.evaluate(()=>window.OMNIARCH_NEWS.filter(n=>n.cover).map(n=>({slug:n.slug,cover:n.cover,dimensions:n.coverDimensions,square:n.coverLayout==='square'})));
 assert.equal(postData.length,10,'individual cover presentation is checked for all ten cover-bearing posts');
 for(const post of postData){
  await page.setViewportSize({width:1350,height:850});await page.goto(base+'/wiki/'+post.slug+'/');await page.waitForSelector('.news-article');
  const image=page.locator('.news-cover-frame img');await image.evaluate(img=>{img.loading='eager';return img.decode()});
  const display=await image.evaluate(img=>{const r=img.getBoundingClientRect(),frame=img.closest('.news-cover-frame').getBoundingClientRect(),style=getComputedStyle(img);return {src:img.getAttribute('src'),natural:[img.naturalWidth,img.naturalHeight],fit:style.objectFit,shape:style.getPropertyValue('corner-shape').trim(),radius:style.borderRadius,image:[r.width,r.height],frame:[frame.width,frame.height]}});
  assert.equal(display.src,post.cover,post.slug+' renders its 4K cover');
  if(post.dimensions)assert.deepEqual(display.natural,post.dimensions,post.slug+' loads its advertised 4K dimensions');else assert(display.natural[0]>0&&display.natural[1]>0,post.slug+' loads its cover at intrinsic dimensions');
  assert.equal(display.fit,'contain',post.slug+' never stretches or crops its article cover');
  assert(display.radius!=='0px',post.slug+' article image has a rounded squircle fallback');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle')))assertSquircle(display.shape,post.slug+' uses a true superellipse image edge');
  assert(display.image[0]<=display.frame[0]+1 && display.image[1]<=display.frame[1]+1,post.slug+' image stays inside its screen-fitting frame');
  if(post.square)assert(Math.abs(display.frame[0]-display.frame[1])<2,post.slug+' preserves the square cover frame');
  else assert(display.frame[1]<=850*.7+2,post.slug+' cover height is capped to the viewport');
 }
 console.log('PASS: responsive squircle cards, theme-aware accents, full-height natural card texture, tablet masthead alignment, post covers and article navigation');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
