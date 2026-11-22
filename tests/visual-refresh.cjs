// Optional browser regression: npm install --no-save --no-package-lock playwright-core @sparticuz/chromium
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const binary=require('@sparticuz/chromium').default;
(async()=>{
 const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});
 try{
  const page=await browser.newPage({viewport:{width:1350,height:850}});
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:8000/',{waitUntil:'load'});
  await page.waitForFunction(()=>document.body.classList.contains('home-glow-active'));
  assert.equal(await page.locator('.site-header').isVisible(),false,'no floating header on homepage');
  for(const width of [375,768,1350]){
   await page.setViewportSize({width,height:850});
   for(const theme of ['light','dark']){
    await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
    for(const slug of ['fang-yuan','category-indexes','the-legends-of-ren-zu','gallery']){
     await page.evaluate(s=>{history.pushState(null,'','/wiki/'+s+'/');window.dispatchEvent(new Event('route'));},slug);
     await page.waitForFunction(()=>{const e=document.querySelector('#wiki-hero');return Math.abs(e.getBoundingClientRect().left+parseFloat(getComputedStyle(e,'::before').left))<1});
     const result=await page.locator('#wiki-hero').evaluate(e=>{let c=getComputedStyle(e,'::before');return [c.width,c.height,c.backgroundImage]});
     assert.equal(parseFloat(result[0]),width);assert.equal(result[1],'360px');assert(result[2].includes(theme==='dark'?'bg-dark-4k':'bg-light-4k'));
     assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width,'page overflow');
     assert.equal(await page.locator('.site-header').isVisible(),true,'inner page navigation is visible at the top');
     assert.equal(await page.evaluate(()=>getComputedStyle(document.body,'::after').content),'none','no homepage glow on wiki pages');
     if(theme==='dark')assert.notEqual(await page.locator('.wiki-source').evaluate(e=>getComputedStyle(e).color),'rgb(239, 138, 136)','dark mode has gold attribution');
    }
   }
  }
  await page.evaluate(()=>{history.pushState(null,'','/');dispatchEvent(new Event('route'))});
  await page.setViewportSize({width:375,height:850});
  assert.equal(await page.locator('.site-header').isVisible(),false);
  const shelf=page.locator('#home-visual-grid');await shelf.scrollIntoViewIfNeeded();const before=await shelf.evaluate(e=>e.scrollLeft);await page.locator('[data-shelf-dir="1"]').click();await page.waitForTimeout(600);assert((await shelf.evaluate(e=>e.scrollLeft))>before,'shelf next button scrolls');
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);assert.equal(await page.locator('.ring svg').first().evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await page.locator('.type-reveal').first().evaluate(e=>getComputedStyle(e).clipPath),'none');
  await page.evaluate(()=>{history.pushState(null,'','/wiki/glossary/');dispatchEvent(new Event('route'))});
  assert.equal(await page.locator('#wiki-title').textContent(),'Glossary');
  await page.evaluate(()=>scrollTo(0,600));await page.waitForTimeout(120);
  assert(await page.locator('.site-header').evaluate(e=>e.classList.contains('is-scrolling-away')),'header clears on downward scroll');
  await page.evaluate(()=>scrollTo(0,200));await page.waitForTimeout(120);
  assert(!(await page.locator('.site-header').evaluate(e=>e.classList.contains('is-scrolling-away'))),'header returns on upward scroll');
  assert.notEqual(await page.locator('.site-header').evaluate(e=>getComputedStyle(e).backdropFilter),'none','inner header is blurred');
  console.log('PASS: viewport-aligned wiki backdrops, theme, mobile width, shelf controls and reduced motion');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
