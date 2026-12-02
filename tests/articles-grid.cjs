const assert=require('node:assert/strict');
const {chromium}=require('playwright-core'),binary=require('@sparticuz/chromium').default;
function assertSquircle(shape,message){assert(['squircle','superellipse(2)'].includes(shape.trim()),message)}
(async()=>{const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});try{
 const page=await browser.newPage({viewport:{width:1350,height:850}});
 for(const width of [320,375,768,1350]){
  await page.setViewportSize({width,height:850});await page.goto('http://127.0.0.1:8000/');
  assert.equal(await page.locator('.template-navpill a[href^="/wiki/articles"]').count(),0);
  assert.equal(await page.locator('#home-news-title').textContent(),'Featured Posts');
  const style=await page.evaluate(()=>{const title=document.getElementById('home-news-title'),featured=[...document.querySelectorAll('#main-view > .tg-section-divider > span')].find(e=>e.textContent==='Highlights'),a=getComputedStyle(title),b=getComputedStyle(featured);return {font:a.fontFamily,size:a.fontSize,weight:a.fontWeight,spacing:a.letterSpacing,otherFont:b.fontFamily,otherSize:b.fontSize,otherWeight:b.fontWeight,otherSpacing:b.letterSpacing}});
  assert.deepEqual([style.font,style.size,style.weight,style.spacing],[style.otherFont,style.otherSize,style.otherWeight,style.otherSpacing],'heading matches Highlights divider');
  assert(/Poppins/i.test(style.font),'heading uses Poppins');
  assert(/Poppins/i.test(await page.locator('.home-news-grid .news-card h3').first().evaluate(el=>getComputedStyle(el).fontFamily)),'post titles use Poppins');
  assert.equal(await page.locator('.home-news-heading .home-eyebrow').count(),0,'no unnecessary desk label');
  const placement=await page.evaluate(()=>{const grid=document.querySelector('.home-news-grid').getBoundingClientRect(),link=document.querySelector('.home-news-more a').getBoundingClientRect(),section=document.querySelector('.home-news').getBoundingClientRect();return {below:link.top>=grid.bottom,right:Math.abs(link.right-section.right)<2}});
  assert(placement.below && placement.right,`See more sits below and right at ${width}px`);
  assert.equal(await page.locator('.home-news-grid .news-card').count(),4,'four published post cards on homepage');
  const homeChair=page.locator('.home-news-grid .news-card[href="/wiki/articles-legendary-chair-guy/"] .news-card-image img');
  assert.equal(await homeChair.getAttribute('src'),'/assets/inline/sun-tuo-chair-misattribution-2k.webp','homepage cards use the optimized thumbnail');
  const homeImageStyle=await homeChair.evaluate(img=>{const r=img.parentElement.getBoundingClientRect(),style=getComputedStyle(img);return {fit:style.objectFit,ratio:r.width/r.height,shape:style.getPropertyValue('corner-shape'),radius:style.borderRadius}});
  assert.equal(homeImageStyle.fit,'cover','homepage card artwork fills its fixed crop without distortion');
  assert(Math.abs(homeImageStyle.ratio-16/9)<.02,'homepage card artwork uses a consistent landscape crop');
  assert(homeImageStyle.radius!=='0px','homepage artwork has a softened squircle frame');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle')))assertSquircle(homeImageStyle.shape,'modern browsers use a true superellipse corner');
  assert.equal(await page.locator('.home-news-grid .news-image-number').count(),0,'post cards have no decorative numbers');
  assert.equal(await page.evaluate(()=>window.OMNIARCH_NEWS.length),7,'seven unique editorial stories');
  assert.equal(await page.locator('.home-news-grid .news-card a').count(),0,'no nested links');
  assert.equal(await page.locator('.home-news-more a').getAttribute('href'),'/wiki/articles/');
  await page.evaluate(()=>{let original=window.OMNIARCH_NEWS[0];window.OMNIARCH_NEWS=Array.from({length:10},(_,i)=>({...original,featured:undefined,slug:original.slug,title:'Test '+i,date:`2026-11-${String(i+1).padStart(2,'0')}`,dateLabel:`November ${i+1}, 2026`}));document.getElementById('home-news-feed').innerHTML=window.renderHomeNewsHTML()});
  const cards=page.locator('.home-news-grid .news-card');assert.equal(await cards.count(),4);assert((await cards.first().innerText()).includes('Test 9'),'newest first');
  const positions=await cards.evaluateAll(es=>es.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width})));assert(Math.abs(positions[0].y-positions[1].y)<2,'cards share a grid row');assert(positions[0].width<width*.6,'cards stay compact');assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'no overflow');
  await page.locator('.home-news-more a').click();await page.waitForSelector('.news-portal');assert.equal(await page.locator('#wiki-title').textContent(),'Posts');
  const archiveChair=page.locator('.news-portal .news-card[href="/wiki/articles-legendary-chair-guy/"] .news-card-image img').first();
  assert.equal(await archiveChair.getAttribute('src'),'/assets/inline/sun-tuo-chair-misattribution-2k.webp','archive cards use the optimized thumbnail');
  const archiveImageStyle=await archiveChair.evaluate(img=>({fit:getComputedStyle(img).objectFit,shape:getComputedStyle(img).getPropertyValue('corner-shape').trim(),radius:getComputedStyle(img).borderRadius}));
  assert.equal(archiveImageStyle.fit,'cover','archive card artwork fills its fixed crop without distortion');
  assert(archiveImageStyle.radius!=='0px','archive artwork has a softened squircle frame');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle')))assertSquircle(archiveImageStyle.shape,'modern browsers use a true superellipse corner');
  assert.equal(await page.locator('.news-portal .news-card').count(),10);assert.equal(await page.locator('.news-portal .news-image-number').count(),0);assert.equal(await page.locator('.news-grid-more').isHidden(),true);await page.locator('[data-news-more]').click();assert.equal(await page.locator('.news-grid-more').isVisible(),true);assert.equal(await page.locator('.news-portal .news-card a').count(),0);assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'portal has no overflow');
 }
 const chairPath='http://127.0.0.1:8000/wiki/articles-legendary-chair-guy/';
 for(const [width,height] of [[320,568],[375,667],[768,850],[1024,800],[1025,800],[1350,850]]){
  await page.setViewportSize({width,height});await page.goto(chairPath);await page.waitForSelector('.news-article');
  assert(await page.locator('.news-body').isVisible());assert.equal(await page.locator('.news-back a').textContent(),'← Back to Posts');assert.equal(await page.locator('.news-back a').getAttribute('href'),'/wiki/articles/');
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
 const postData=await page.evaluate(()=>window.OMNIARCH_NEWS.map(n=>({slug:n.slug,cover:n.cover,dimensions:n.coverDimensions,square:n.coverLayout==='square'})));
 assert.equal(postData.length,7,'individual cover presentation is checked for all seven posts');
 for(const post of postData){
  await page.setViewportSize({width:1350,height:850});await page.goto('http://127.0.0.1:8000/wiki/'+post.slug+'/');await page.waitForSelector('.news-article');
  const image=page.locator('.news-cover-frame img');await image.evaluate(img=>{img.loading='eager';return img.decode()});
  const display=await image.evaluate(img=>{const r=img.getBoundingClientRect(),frame=img.closest('.news-cover-frame').getBoundingClientRect(),style=getComputedStyle(img);return {src:img.getAttribute('src'),natural:[img.naturalWidth,img.naturalHeight],fit:style.objectFit,shape:style.getPropertyValue('corner-shape').trim(),radius:style.borderRadius,image:[r.width,r.height],frame:[frame.width,frame.height]}});
  assert.equal(display.src,post.cover,post.slug+' renders its 4K cover');
  assert.deepEqual(display.natural,post.dimensions,post.slug+' loads its advertised 4K dimensions');
  assert.equal(display.fit,'contain',post.slug+' never stretches or crops its article cover');
  assert(display.radius!=='0px',post.slug+' article image has a rounded squircle fallback');
  if(await page.evaluate(()=>CSS.supports('corner-shape','squircle')))assertSquircle(display.shape,post.slug+' uses a true superellipse image edge');
  assert(display.image[0]<=display.frame[0]+1 && display.image[1]<=display.frame[1]+1,post.slug+' image stays inside its screen-fitting frame');
  if(post.square)assert(Math.abs(display.frame[0]-display.frame[1])<2,post.slug+' preserves the square cover frame');
  else assert(display.frame[1]<=850*.7+2,post.slug+' cover height is capped to the viewport');
 }
 console.log('PASS: responsive squircle cards, tablet masthead alignment, all seven 4K covers, archive expansion and article navigation');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
