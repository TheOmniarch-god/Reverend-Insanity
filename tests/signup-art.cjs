'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
async function check(reduced){
 const dom=new JSDOM('<section class="profile-panel"><div class="signup-welcome"><a id="signup-art-credit" href="/wiki/gallery-file-ordinary-abyss/">Ullasseu</a></div></section>',{url:'https://example.test/wiki/signup/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;let callback=null,delay=null;
 w.matchMedia=()=>({matches:reduced,addEventListener(){}});w.setInterval=(fn,ms)=>(callback=fn,delay=ms,1);w.clearInterval=()=>{callback=null};w.Image=class{set src(url){this.url=url;this.onload()}};w.eval(fs.readFileSync('js/signup-art.js','utf8'));
 const profile=w.document.querySelector('.profile-panel'),credit=w.document.querySelector('#signup-art-credit');profile.classList.add('is-guest');await new Promise(r=>setTimeout(r,0));assert.equal(w.document.querySelector('#signup-art-pause'),null);
 if(reduced){assert.equal(callback,null);dom.window.close();return}
 assert.equal(delay,10000);callback();assert(credit.href.endsWith('/wiki/gallery-file-art-50a6a52eb38bb16b/'));assert(profile.style.getPropertyValue('--signup-art-image').includes('signup-art-50a6a52eb38bb16b-4k.webp'));assert.equal(profile.style.getPropertyValue('--signup-art-position'),'center top');
 callback();assert(credit.href.endsWith('/wiki/gallery-file-qin-bai-sheng/'));for(const id of ['art-fe81d74cd67de1b6','art-9c1ef178ae990f27','art-6190ebdf48aa65a4','art-a6fdcd78c589307b','art-46db0bee44bb284e','art-0ac02e21a25659c0']){callback();assert(credit.href.endsWith('/wiki/gallery-file-'+id+'/'));assert(require('fs').existsSync('assets/collection/'+id+'.webp'));}callback();assert(credit.href.endsWith('/wiki/gallery-file-ordinary-abyss/'));
 w.history.pushState(null,'','/wiki/account/');w.dispatchEvent(new w.Event('route'));assert(callback);w.history.pushState(null,'','/wiki/contents/');w.dispatchEvent(new w.Event('route'));assert.equal(callback,null);dom.window.close();
}
Promise.all([check(false),check(true)]).then(()=>console.log('PASS: attributed rotating signup artwork with no pause control and reduced motion')).catch(e=>{console.error(e);process.exitCode=1});
