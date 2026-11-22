// Browser regression: local editorial fonts, hierarchy and responsive layouts.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const binary=require('@sparticuz/chromium').default;
(async()=>{
 const browser=await chromium.launch({executablePath:await binary.executablePath(),args:binary.args.filter(a=>!a.startsWith('--blink-settings='))});
 try{
  const page=await browser.newPage();
  const base=process.env.BASE_URL||'http://127.0.0.1:8000/';
  await page.route('**/*',route=>new URL(route.request().url()).origin!==new URL(base).origin?route.abort():route.continue());
  for(const width of [320,375,768,1350]){
   await page.setViewportSize({width,height:850});
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>Promise.all([document.fonts.load('600 32px "Cormorant Garamond"'),document.fonts.load('400 16px Literata'),document.fonts.load('400 16px Poppins')]));
   const results=await page.evaluate(()=>{
    const family=s=>getComputedStyle(document.querySelector(s)).fontFamily;
    return {heading:family('.editorial-lead h2'),em:family('.editorial-lead h2 em'),prose:family('.editorial-lead-copy p'),nav:family('.template-navpill a'),loaded:[document.fonts.check('600 32px "Cormorant Garamond"'),document.fonts.check('400 16px Literata'),document.fonts.check('400 16px Poppins')],overflow:document.documentElement.scrollWidth};
   });
   assert(results.heading.includes('Cormorant Garamond') && results.em.includes('Cormorant Garamond'),'display font and italic match');
   assert(results.prose.includes('Literata'),'editorial copy uses literary text face');
   assert(results.nav.includes('Poppins'),'navigation remains sans serif');
   assert(results.loaded.every(Boolean),'local fonts load without external services');
   assert(results.overflow<=width+1,`${width}: homepage overflows`);
   for(const slug of ['spring-autumn-cicada','volume-1','privacy','contents','gallery']){
    await page.evaluate(s=>{history.pushState(null,'','/wiki/'+s+'/');dispatchEvent(new Event('route'))},slug);
    assert((await page.evaluate(()=>document.documentElement.scrollWidth))<=width+1,`${width} ${slug}: overflow`);
    if(slug==='spring-autumn-cicada'){
     assert((await page.locator('#wiki-title').evaluate(e=>getComputedStyle(e).fontFamily)).includes('Cormorant Garamond'));
     assert((await page.locator('.lead p').first().evaluate(e=>getComputedStyle(e).fontFamily)).includes('Literata'));
    }
   }
  }
  console.log('PASS: editorial font hierarchy, local font loading and responsive pages');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
