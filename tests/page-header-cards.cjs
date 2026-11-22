// Run with a local server and Playwright/Chromium installed.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const binary=require('@sparticuz/chromium').default;
(async()=>{
 const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});
 try{
  const page=await browser.newPage();
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
  for(const width of [320,375,768,1350]){
   await page.setViewportSize({width,height:800});
   for(const theme of ['light','dark']){
    await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
    for(const slug of ['spring-autumn-cicada','fang-yuan','gu-zhen-ren','privacy','contents']){
     await page.evaluate(s=>{window.scrollTo(0,0);history.pushState(null,'','/wiki/'+s+'/');dispatchEvent(new Event('route'));},slug);
     await page.waitForTimeout(100);
     const data=await page.evaluate(()=>{
      const header=document.querySelector('.site-header'), rect=e=>{let r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right};};
      const box=document.querySelector('.infobox');let sections=box?Array.from(box.children).filter(e=>getComputedStyle(e).display!=='none').map(rect):[];
      const photo=box?.querySelector('.ib-img img'), cap=box?.querySelector('.ib-cap');
      return {header:rect(header),title:document.querySelector('#site-header-title').textContent, expected:document.querySelector('#wiki-title').textContent,sticky:document.querySelectorAll('.sticky-head').length,sections,photo:photo&&rect(photo),cap:cap&&rect(cap),overflow:document.documentElement.scrollWidth};
     });
     assert.equal(await page.locator('.site-header').isVisible(),false,`${width} ${slug}: header hidden at the top`);
     assert.equal(data.title,data.expected,`${slug}: current title`);
     assert.equal(data.sticky,0,'no duplicate sticky header');
     assert(data.overflow<=width+1,`${width} ${slug}: page overflow`);
     data.sections.slice(1).forEach((r,i)=>assert(r.top>=data.sections[i].bottom-1,`${slug}: infobox sections overlap`));
     if(data.photo && data.cap) assert(data.cap.top>=data.photo.bottom,`${slug}: caption overlaps image`);
    }
   }
  }
  await page.evaluate(()=>{window.scrollTo(0,800)});await page.waitForTimeout(200);await page.evaluate(()=>window.scrollTo(0,200));await page.waitForTimeout(300);
  assert.equal(await page.locator('.site-header').isVisible(),true,'header appears on upward scroll');
  assert.equal(await page.locator('.site-header').evaluate(e=>Math.round(e.getBoundingClientRect().top)),0,'visible header is flush with top');
  await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(350);
  assert.equal(await page.locator('.site-header').isVisible(),false,'header hides again at the top');
  assert.equal(await page.locator('.sticky-head').count(),0);
  console.log('PASS: one top-aligned, titled header and non-overlapping article cards across widths and themes');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
