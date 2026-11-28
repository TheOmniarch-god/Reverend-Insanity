'use strict';
// Run after build-community-preview.cjs with dist/ served on port 8000.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright-core');
const binary=require('@sparticuz/chromium').default;
(async()=>{const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});try{
 const page=await browser.newPage(),base=process.env.BASE_URL||'http://127.0.0.1:8000';
 const img=fs.readFileSync('assets/inline/ri-cover.jpg');
 // A valid JPEG over the old arbitrary 2 MB limit; bytes after the image are ignored by the decoder.
 const large=Buffer.concat([img,Buffer.alloc(2*1024*1024)]);
 for(const width of [320,375,768,1350]){
  await page.setViewportSize({width,height:850});await page.goto(base+'/wiki/discussion-center/');
  await page.waitForSelector('.concept-filters');
  await page.locator('[data-filter="art"]').click();assert.equal(await page.locator('[data-category="questions"]').isVisible(),false);assert.equal(await page.locator('[data-category="art"]').isVisible(),true);
  await page.locator('[data-filter="all"]').click();assert.equal(await page.locator('[data-category="questions"]').isVisible(),true);
  await page.locator('#cp-open').click();await page.locator('#cp-title').fill('A secret title');await page.locator('#cp-body').fill('A draft to keep');
  await page.locator('#cp-files').setInputFiles([{name:'small.jpg',mimeType:'image/jpeg',buffer:img},{name:'large.jpg',mimeType:'image/jpeg',buffer:large}]);
  await page.waitForFunction(()=>document.querySelectorAll('#cp-images img').length===2);
  await page.locator('#cp-spoiler').check();await page.getByRole('button',{name:'Preview conversation'}).click();
  assert.equal(await page.locator('#cp-post details').count(),1);assert.equal(await page.locator('#cp-post details').getAttribute('open'),null);
  await page.getByRole('button',{name:'Continue editing'}).click();assert.equal(await page.locator('#cp-title').inputValue(),'A secret title');assert.equal(await page.locator('#cp-body').inputValue(),'A draft to keep');assert.equal(await page.locator('#cp-images img').count(),2);
  await page.locator('[data-remove="0"]').click();assert.equal(await page.locator('#cp-images img').count(),1);
  assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,'no overflow at '+width);
  await page.goto(base+'/wiki/community/');assert.equal(await page.locator('.concept-community .discussion-card').count(),2);assert.equal(await page.locator('#cp-comment-form').count(),1);
  await page.goto(base+'/wiki/category-bai-clan/');assert.equal(await page.locator('#wiki-article a[href="/wiki/bai-ning-bing"]').count(),1);
  await page.goto(base+'/wiki/category-gu-yue-clan/');assert.equal(await page.locator('#wiki-article a[href="/wiki/bai-ning-bing"]').count(),0);
  await page.goto(base+'/wiki/bai-ning-bing/');await page.waitForSelector('#cp-comment-form');
  assert((await page.locator('#wiki-retrieved .pf-chips').innerText()).includes('Bai Clan'));
  assert(!(await page.locator('#wiki-retrieved .pf-chips').innerText()).includes('Gu Yue Clan'));
  assert.equal(await page.locator('#cp-comment-jump').textContent(),'0 preview comments · Jump to discussion');await page.locator('#cp-comment-jump').click();assert.equal(await page.evaluate(()=>document.activeElement.id),'cp-comments-heading');
  await page.locator('#cp-comment-text').fill('Bai clan comment');await page.locator('#cp-comment-form').getByRole('button',{name:'Preview comment'}).click();
  assert.equal(await page.locator('#cp-comment-jump').textContent(),'1 preview comment · Jump to discussion');
  await page.evaluate(()=>goTo('/wiki/fang-yuan/'));await page.waitForSelector('#cp-comment-form');assert(!(await page.locator('#cp-comment-list').innerText()).includes('Bai clan comment'));await page.evaluate(()=>goTo('/wiki/bai-ning-bing/'));await page.waitForFunction(()=>document.querySelector('#cp-comment-list')?.textContent.includes('Bai clan comment'));
  assert((await page.locator('#cp-comment-list').innerText()).includes('Bai clan comment'));await page.locator('#cp-comment-list').getByRole('button',{name:'Reply'}).click();await page.locator('#cp-comment-text').fill('A reply');await page.locator('#cp-comment-form').getByRole('button',{name:'Preview comment'}).click();assert.equal(await page.locator('.concept-comment-reply').count(),1);assert.equal(await page.locator('#cp-comment-jump').textContent(),'2 preview comments · Jump to discussion');
  await page.goto(base+'/wiki/fang-yuan/');await page.waitForSelector('#cp-comment-form');assert(!(await page.locator('#cp-comment-list').innerText()).includes('Bai clan comment'));
  for(const slug of ['hope-gu','category-bai-clan','chapters','about','articles','gallery']){await page.goto(base+'/wiki/'+slug+'/');await page.waitForSelector('#cp-comment-form');assert.equal(await page.locator('#cp-edit').isVisible(),false,slug+' starts with edit collapsed');}
  await page.goto(base+'/wiki/fang-yuan/');await page.waitForSelector('#cp-edit',{state:'attached'});assert.equal(await page.locator('#cp-edit-disclosure').getAttribute('open'),null);assert.equal(await page.locator('#cp-edit').isVisible(),false);assert.equal(await page.locator('#cp-comment-form').isVisible(),true);await page.locator('#cp-edit-disclosure > summary').click();await page.locator('#cp-section').fill('Background');await page.locator('#cp-proposal').fill('A correction');await page.locator('#cp-source').fill('A source');await page.getByRole('button',{name:'Preview suggestion'}).click();assert((await page.locator('#cp-review').textContent()).includes('A correction'));
 }
 console.log('PASS: integrated prototype, multiple images including >2MB, editing, spoiler, responsive and article routes');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
