const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert');
(async()=>{
const dom=new JSDOM('<article id="wiki-article"></article>',{url:'https://example.com/wiki/gallery-file-art-03aca5f29592e98b/',runScripts:'outside-only'});
const w=dom.window;w.OMNIARCH_ARTICLES={'gallery-file-art-03aca5f29592e98b':{}};
const calls=[];let source=fs.readFileSync('community/site-suggestions-entry.js','utf8').replace('export function initSuggestions','window.initSuggestions = function initSuggestions');w.eval(source);
w.initSuggestions({rpc:async (name,args)=>{calls.push([name,args]);if(name==='community_suggestions_status')return {data:true};if(name==='community_review_suggestions')return {error:true};return {data:'id'}},auth:{getSession:async()=>({data:{session:{user:{id:'test'}}}})}});
w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,30));let box=w.document.querySelector('.live-suggestions');assert(box);assert(!box.classList.contains('live-community'));let fields=box.querySelectorAll('input,textarea');fields[0].value='Title';fields[1].value='New title';fields[2].value='Source';box.querySelector('form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,20));assert(calls.some(([n,a])=>n==='community_suggest_edit'&&a.p_path==='/wiki/gallery-file-art-03aca5f29592e98b/'));console.log('PASS: artwork suggestion is submitted against its stable URL');w.close();
})().catch(e=>{console.error(e);process.exitCode=1});
