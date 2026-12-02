'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
async function check(reduced){
 const dom=new JSDOM('<section class="profile-panel"><div class="signup-welcome"><a id="signup-art-credit" href="/wiki/gallery-file-ordinary-abyss/">Ullasseu</a><button id="signup-art-pause"></button></div></section>',{url:'https://example.test/wiki/signup/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;let callback=null,delay=null;
 w.matchMedia=()=>({matches:reduced,addEventListener(){}});w.setInterval=(fn,ms)=>(callback=fn,delay=ms,1);w.clearInterval=()=>{callback=null};
 w.Image=class{set src(url){this.url=url;this.onload()}};w.eval(fs.readFileSync('js/signup-art.js','utf8'));
 const profile=w.document.querySelector('.profile-panel'),control=w.document.querySelector('#signup-art-pause'),credit=w.document.querySelector('#signup-art-credit');profile.classList.add('is-guest');await new Promise(r=>setTimeout(r,0));
 if(reduced){assert.equal(callback,null);assert.equal(control.textContent,'Play artwork');control.click()}
 assert.equal(delay,30000);assert(callback);callback();assert(credit.href.endsWith('/wiki/gallery-file-snowy-encounter/'));assert(w.document.querySelector('.signup-welcome').style.backgroundImage.includes('signup-snowy-encounter-4k.webp'));
 for(let i=0;i<3;i++)callback();assert(credit.textContent.includes('轮回画室丶不修'));assert(credit.href.endsWith('/wiki/gallery-file-qin-bai-sheng/'));
 for(let i=0;i<2;i++)callback();assert(credit.textContent.includes('OSOT'));callback();assert(credit.textContent.includes('瑞光Pro'));
 control.click();assert.equal(callback,null);assert.equal(control.getAttribute('aria-pressed'),'true');control.click();assert(callback);w.history.pushState(null,'','/wiki/account/');w.dispatchEvent(new w.Event('route'));assert(callback);w.history.pushState(null,'','/wiki/contents/');w.dispatchEvent(new w.Event('route'));assert.equal(callback,null);dom.window.close();
}
Promise.all([check(false),check(true)]).then(()=>console.log('PASS: signup artwork rotates, attributes each image, pauses and respects reduced motion')).catch(e=>{console.error(e);process.exitCode=1});
