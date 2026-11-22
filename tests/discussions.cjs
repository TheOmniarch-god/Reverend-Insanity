// Browser test: functional page sharing and an honest community hub.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const binary=require('@sparticuz/chromium').default;
(async()=>{
 const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});
 try{
  const page=await browser.newPage();const base=process.env.BASE_URL||'http://127.0.0.1:8000/';
  await page.route('**/*',route=>new URL(route.request().url()).origin!==new URL(base).origin?route.abort():route.continue());
  await page.addInitScript(()=>{window.copiedLinks=[];Object.defineProperty(navigator,'clipboard',{value:{writeText(value){window.copiedLinks.push(value);return Promise.resolve()}},configurable:true});});
  for(const width of [320,375,768,1350]){
   await page.setViewportSize({width,height:800});await page.goto(base,{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('.action-tabs').getByText('View history').count(),0);
   await page.locator('[data-share-page]').click();assert((await page.evaluate(()=>window.copiedLinks.at(-1))).endsWith('/'));
   await page.evaluate(()=>{history.pushState(null,'','/wiki/fang-yuan/');dispatchEvent(new Event('route'));});
   await page.locator('#page-tools [data-act="share"]').click();assert((await page.evaluate(()=>window.copiedLinks.at(-1))).endsWith('/wiki/fang-yuan/'));
   await page.locator('#page-tools [data-act="talk"]').click();
   assert.equal(await page.locator('#wiki-title').textContent(),'Discussion Center');
   assert.equal(await page.locator('.discussion-context h2').textContent(),'Fang Yuan');
   await page.locator('.discussion-copy').click();assert((await page.evaluate(()=>window.copiedLinks.at(-1))).endsWith('/wiki/fang-yuan/'));
   assert.equal(await page.locator('.discussion-card').count(),2);
   assert((await page.locator('.discussion-notes').innerText()).includes('not available yet'));
   assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width,`${width} discussion center overflows`);
  }
  console.log('PASS: page sharing, contextual discussion links and responsive community hub');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
