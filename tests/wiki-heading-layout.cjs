// Optional browser check: npm install --no-save --no-package-lock playwright-core @sparticuz/chromium
// Start a static server, then set BASE_URL (default http://127.0.0.1:8000).
// On a minimal Linux host, Chromium may need the libraries in al2023.tar.br.
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const chromiumBinary = require('@sparticuz/chromium').default;
(async () => {
  const browser = await chromium.launch({executablePath: await chromiumBinary.executablePath(), args: chromiumBinary.args.filter(arg=>!arg.startsWith('--blink-settings=')), headless: true});
  try {
    const base = process.env.BASE_URL || 'http://127.0.0.1:8000/';
    const page = await browser.newPage({viewport:{width:360,height:900}, deviceScaleFactor:1});
    for (const width of [360, 720, 721, 768, 1024, 1350, 1920]) {
      await page.setViewportSize({width,height:900});
      await page.route('**/*', route => /\.(png|jpe?g|webp|svg)(?:\?|$)/i.test(route.request().url()) || new URL(route.request().url()).origin !== new URL(base).origin ? route.abort() : route.continue());
      await page.goto(base, {waitUntil:'domcontentloaded'});
      for (const slug of ['contents','category-indexes','fang-yuan','authors-preface','gallery']) {
        await page.evaluate(s=>{history.pushState(null,'','/wiki/'+s+'/');window.dispatchEvent(new Event('route'));},slug);
        const rect = await page.evaluate(()=>{
          const r = el => {const b=el.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom};};
          return {title:r(document.querySelector('#wiki-title')), columns:r(document.querySelector('.wiki-cols')), rail:r(document.querySelector('.rail')), bodyWidth:document.documentElement.scrollWidth};
        });
        const edge = rect.rail.right - rect.rail.left < width/2 ? rect.rail.right : 0;
        assert(rect.title.left >= edge+15, `${width} ${slug}: heading is under or too close to the rail (${JSON.stringify(rect)})`);
        assert(Math.abs(rect.title.left-rect.columns.left)<2, `${width} ${slug}: heading not aligned with content (${JSON.stringify(rect)})`);
        assert(rect.title.right <= width+1, `${width} ${slug}: heading exceeds viewport (${JSON.stringify(rect)})`);
        assert(rect.bodyWidth <= width+1, `${width} ${slug}: horizontal overflow (${JSON.stringify(rect)})`);
      }
    }
    await page.close();
    console.log('PASS: wiki headings align with content and clear the rail at desktop, tablet and mobile widths');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
