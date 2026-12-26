'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{url:'https://example.test/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
const errors=[];w.addEventListener('error',e=>errors.push(e.message));
for(const file of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-variants.js','js/gallery-loader.js','js/news-data.js','js/donghua-data.js','js/gallery.js','js/app.js'])w.eval(fs.readFileSync(file,'utf8'));
assert.equal(w.GZR_GALLERY,undefined,'artwork catalogue remains lazy before a search');
let requested=0;const append=w.document.head.appendChild.bind(w.document.head);
w.document.head.appendChild=function(node){
  if(node.src&&node.src.includes('/js/gallery-data.js')){
    requested++;
    setTimeout(()=>{w.eval(fs.readFileSync('js/gallery-data.js','utf8'));node.onload();},10);
    return node;
  }
  return append(node);
};
(async()=>{
  try{
    const d=w.document,input=d.querySelector('#search-input'),suggest=d.querySelector('#search-suggest');
    d.querySelector('#rail-search').click();input.value='liquor worm';input.dispatchEvent(new w.Event('input',{bubbles:true}));
    assert(suggest.querySelector('button[data-slug="liquor-worm"]'),'article results appear while the gallery catalogue is still unloaded');
    assert.equal(requested,1,'search starts one lazy gallery-data request without throwing');
    await new Promise(resolve=>setTimeout(resolve,40));
    assert(w.GZR_GALLERY&&w.GZR_GALLERY.files.length>0,'the catalogue loads after search begins');
    assert(suggest.querySelector('button[data-slug="liquor-worm"]'),'article results remain available after gallery initialization');
    assert.deepEqual(errors,[],'lazy gallery initialization raises no uncaught browser errors');
    console.log('PASS: search works before and after lazy gallery initialization');
  }catch(error){console.error(error);process.exitCode=1;}finally{dom.window.close();}
})();
