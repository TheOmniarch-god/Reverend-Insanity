'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{url:'https://example.test/wiki/hope-gu/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
for(const [slug,id] of Object.entries({'hope-gu':'hope-gu','moonlight-gu':'art-2d4faf02580cb3bd','gu-yue-village':'art-ec41e07d2713eb1d','bai-ning-bing':'bai-ning-bing-study'})){w.history.replaceState(null,'','/wiki/'+slug+'/');w.dispatchEvent(new w.Event('route'));const a=w.OMNIARCH_ARTICLES[slug],img=w.document.querySelector('.infobox .ib-img img'),link=w.document.querySelector('.infobox .ib-cap a');assert(img&&fs.existsSync('.'+a.img),slug+' has a published image');assert.equal(link.getAttribute('href'),'/wiki/gallery-file-'+id+'/');assert(link.textContent.includes('Collection:'),'provisional credit stays labelled');}
assert(!w.OMNIARCH_ARTICLES['gu-yue-dong-tu'].img,'a portrait labelled as another character is not misattributed');dom.window.close();console.log('PASS: article artwork is matched and links to labelled gallery provenance');
