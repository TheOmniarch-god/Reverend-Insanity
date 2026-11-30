const assert=require('node:assert/strict');
const {chromium}=require('playwright-core'),binary=require('@sparticuz/chromium').default;
(async()=>{const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});try{
 const page=await browser.newPage({viewport:{width:1350,height:850}});
 for(const width of [320,375,768,1350]){
  await page.setViewportSize({width,height:850});await page.goto('http://127.0.0.1:8000/');
  assert.equal(await page.locator('.template-navpill a[href^="/wiki/articles"]').count(),0);
  assert.equal(await page.locator('#home-news-title').textContent(),'Featured Posts');
  const titleLayout=await page.locator('#home-news-title').evaluate(el=>{const section=el.closest('.home-news').getBoundingClientRect(),title=el.getBoundingClientRect();return {offset:Math.abs((title.left+title.right-section.left-section.right)/2),font:getComputedStyle(el).fontFamily}});
  assert(titleLayout.offset<2,`heading is centered at ${width}px`);assert(/Poppins/i.test(titleLayout.font),'heading uses Poppins');
  assert(/Poppins/i.test(await page.locator('.home-news-grid .news-card h3').first().evaluate(el=>getComputedStyle(el).fontFamily)),'post titles use Poppins');
  assert.equal(await page.locator('.home-news-heading .home-eyebrow').count(),0,'no unnecessary desk label');
  assert.equal(await page.locator('.home-news-grid .news-card').count(),4,'four published post cards on homepage');
  assert.equal(await page.evaluate(()=>window.OMNIARCH_NEWS.length),7,'seven unique editorial stories');
  assert.equal(await page.locator('.home-news-grid .news-card a').count(),0,'no nested links');
  assert.equal(await page.locator('.home-news .home-section-head>a').getAttribute('href'),'/wiki/articles/');
  await page.evaluate(()=>{let original=window.OMNIARCH_NEWS[0];window.OMNIARCH_NEWS=Array.from({length:10},(_,i)=>({...original,featured:undefined,slug:original.slug,title:'Test '+i,date:`2026-11-${String(i+1).padStart(2,'0')}`,dateLabel:`November ${i+1}, 2026`}));document.getElementById('home-news-feed').innerHTML=window.renderHomeNewsHTML()});
  const cards=page.locator('.home-news-grid .news-card');assert.equal(await cards.count(),4);assert((await cards.first().innerText()).includes('Test 9'),'newest first');
  const positions=await cards.evaluateAll(es=>es.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width})));assert(Math.abs(positions[0].y-positions[1].y)<2,'cards share a grid row');assert(positions[0].width<width*.6,'cards stay compact');assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'no overflow');
  await page.locator('.home-news .home-section-head>a').click();await page.waitForSelector('.news-portal');assert.equal(await page.locator('#wiki-title').textContent(),'Posts');
  assert.equal(await page.locator('.news-portal .news-card').count(),10);assert.equal(await page.locator('.news-grid-more').isHidden(),true);await page.locator('[data-news-more]').click();assert.equal(await page.locator('.news-grid-more').isVisible(),true);assert.equal(await page.locator('.news-portal .news-card a').count(),0);assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'portal has no overflow');
 }
 await page.goto('http://127.0.0.1:8000/wiki/articles-legendary-chair-guy/');await page.waitForSelector('.news-article');assert(await page.locator('.news-body').isVisible());assert.equal(await page.locator('.news-back a').textContent(),'← Back to Posts');assert.equal(await page.locator('.news-back a').getAttribute('href'),'/wiki/articles/');
 console.log('PASS: compact article grid, ordering, empty slots, archive expansion and article navigation');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
