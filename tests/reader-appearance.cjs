const assert=require('node:assert/strict'),{chromium}=require('playwright-core'),binary=require('./chromium-binary.cjs');
(async()=>{const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});try{
 const page=await browser.newPage({viewport:{width:320,height:850}});
 for(const width of [320,375,768,1350]){
  await page.setViewportSize({width,height:850});
  await page.goto('http://127.0.0.1:8000/reader/');
  await page.evaluate(()=>localStorage.removeItem('gzr-reading-room-settings'));
  await page.goto('http://127.0.0.1:8000/reader/');
  assert(await page.locator('#settings-toggle').isVisible(),'settings visible in library');
  assert.equal(await page.locator('.book-synopsis > p').count(),8,'the title note is part of the synopsis');
  assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'no horizontal overflow at '+width);
  const openingColor=()=>page.locator('.book-opening').evaluate(el=>({background:getComputedStyle(el).backgroundColor, color:getComputedStyle(el).color}));
  const paper=await openingColor();
  await page.locator('#settings-toggle').click();await page.locator('[data-theme="light"]').click();
  const light=await openingColor();
  assert.notEqual(light.background,paper.background,'light and paper entrances have distinct backgrounds');
  await page.locator('[data-theme="night"]').click();
  const night=await openingColor();
  assert.notEqual(night.background,light.background,'night entrance differs from light');
  assert.notEqual(night.color,light.color,'entrance text changes with the theme');
  assert.equal(await page.locator('html').getAttribute('data-reader-theme'),'night');
  assert.equal(await page.locator('[data-theme="night"]').getAttribute('aria-pressed'),'true');
  await page.locator('#settings-close').click();await page.goto('http://127.0.0.1:8000/reader/chapter-1/');
  assert.equal(await page.locator('html').getAttribute('data-reader-theme'),'night','theme persists into chapter');
  assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'chapter overflow at '+width);
  await page.goto('http://127.0.0.1:8000/reader/preface/');
  assert(await page.locator('body.is-preface').count(),'preface gets its distinct page treatment');
  assert.equal(await page.locator('#chapter-title').textContent(),'Either Towards Success or Towards Destruction');
  assert.equal(await page.locator('.reader-hero-art').evaluate(el=>getComputedStyle(el).display),'block','preface gets its own immersive page-turn artwork');
  assert((await page.locator('.reader-hero-art').evaluate(el=>getComputedStyle(el).backgroundImage)).includes('tile-authors-preface.webp'),'preface hero uses the front-matter artwork');
  assert.equal(await page.locator('.hero-credit').evaluate(el=>getComputedStyle(el).display),'none','preface omits the uncredited art caption');
  assert(await page.locator('.reader-hero').evaluate(el=>parseFloat(getComputedStyle(el).minHeight)>=400),'preface hero has chapter-scale presence');
  assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'preface overflow at '+width);
 }
 console.log('PASS: reader synopsis, visible settings, theme persistence and responsive layouts');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
