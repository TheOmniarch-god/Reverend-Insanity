'use strict';
// Exercise the actual client code with a fake SDK; never contacts the live backend.
const assert=require('node:assert/strict');
const esbuild=require('../community/node_modules/esbuild');
const {JSDOM}=require('jsdom');
const mock=`export function createClient(){window.clientCreated=true;return {
 from(table){const q={select(){return q},eq(k,v){q.page=v;return q},order(){return q},maybeSingle:async()=>({data:window.fixture.enabled?{id:q.page}:null,error:null}),limit:async()=>({data:window.fixture.comments,error:null})};return q},
 rpc:async(name,args)=>((window.calls||(window.calls=[])).push({name,args}),name==='community_write_status'?{data:window.fixture.writes,error:null}:name==='community_moderator_reports'?{data:window.fixture.reports||[],error:window.fixture.moderator?null:{message:'denied'}}:name==='community_content_badges'?{data:[{content_id:'abc',badge:'admin'},{content_id:'reply1',badge:'forged'}],error:null}:{data:'ok',error:null}),
 auth:{getSession:async()=>({data:{session:window.fixture.session},error:null}),signInWithOAuth:async()=>({error:null}),signOut:async()=>({error:null})}
 }};`;
(async()=>{
 const bundle=await esbuild.build({entryPoints:['community/site-comments-entry.js'],bundle:true,write:false,format:'iife',plugins:[{name:'mock-supabase',setup(build){build.onResolve({filter:/^@supabase\/supabase-js$/},()=>({path:'mock',namespace:'fixture'}));build.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:mock,loader:'js'}))}}]});
 const html='<main><article id="wiki-article"><p>Article text</p></article></main>';
 const dom=new JSDOM(html,{url:'https://example.test/wiki/fang-yuan/',runScripts:'outside-only'});const w=dom.window;
 w.OMNIARCH_COMMUNITY_CONFIG={enabled:true,projectUrl:'https://tvnbntywyqhudtxqzwke.supabase.co',publishableKey:'sb_publishable_synthetic'};
 w.fixture={enabled:true,writes:false,session:null,comments:[{id:'abc',parent_id:null,display_name:'<b>name</b>',body:'<img src=x onerror=alert(1)>',spoiler:true},{id:'reply1',parent_id:'abc',display_name:'other',body:'A reply',spoiler:false}]};
 w.eval(bundle.outputFiles[0].text);await new Promise(r=>setTimeout(r,60));
 assert.equal(w.document.querySelectorAll('.live-community').length,1);assert(w.document.querySelector('.live-community').textContent.includes('Posting is currently unavailable.'));
 assert.equal(w.document.querySelector('.live-community-role').textContent,'Admin');assert.equal(w.document.querySelectorAll('.live-community-role').length,1);
 assert.equal(w.document.querySelectorAll('.live-community img').length,0);assert.equal(w.document.querySelector('.live-community details').open,false);
 assert(w.document.querySelector('.live-community').textContent.includes('<img src=x'));
 w.fixture.writes=true;w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,60));assert.equal(w.document.querySelectorAll('.live-community').length,1);assert(w.document.querySelector('.live-community').textContent.includes('Sign in or create an account'));assert.equal(w.document.querySelector('.live-community h2').textContent,'Comments');assert.equal(w.document.querySelector('.live-community-signin a').getAttribute('href'),'/wiki/account/');
 w.fixture.session={user:{id:'fixture'}};w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,60));assert(w.document.querySelector('.live-community-form'));assert.equal(w.document.querySelectorAll('.live-community').length,1);assert.equal(w.document.querySelector('.live-community-moderation'),null);
 assert.equal(w.document.querySelectorAll('.live-community-reply').length,1);const cancelReply=[...w.document.querySelectorAll('.live-community-form button')].find(b=>b.textContent==='Cancel reply');assert(cancelReply.hidden);const reply=[...w.document.querySelectorAll('.live-community-comment button')].find(b=>b.textContent==='Reply');reply.click();assert(!cancelReply.hidden);assert(w.document.querySelector('.live-community-form').textContent.includes('Replying to'));cancelReply.click();assert(cancelReply.hidden);reply.click();const form=w.document.querySelector('.live-community-form');form.querySelector('input').value='Reader';form.querySelector('textarea').value='My answer';form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,40));const sent=w.calls.find(c=>c.name==='community_post_reply');assert(sent);assert.equal(sent.args.p_parent_id,'abc');
 w.fixture.moderator=true;w.fixture.reports=[{id:'report',comment_id:'abc',status:'open',page_id:'wiki-fang-yuan',reason:'<script>bad</script>',display_name:'Test',body:'Spoiler',spoiler:true,visibility:'visible'}];w.fixture.writes=false;w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,60));assert(w.document.querySelector('.live-community-moderation'));assert.equal(w.document.querySelectorAll('.live-community-moderation script').length,0);assert.equal(w.document.querySelector('.live-community-moderation details').open,false);
 w.history.pushState(null,'','/wiki/fang-zheng/');w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,60));assert(w.document.querySelector('.live-community'));assert(w.calls.some(c=>c.name==='community_write_status'));
 w.history.pushState(null,'','/wiki/gallery/');w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,60));
 w.history.pushState(null,'','/wiki/fang-yuan/');w.fixture.enabled=false;w.dispatchEvent(new w.Event('route'));await new Promise(r=>setTimeout(r,60));assert.equal(w.document.querySelectorAll('.live-community').length,0);
 dom.window.close();
 const inactive=new JSDOM(html,{url:'https://example.test/wiki/fang-yuan/',runScripts:'outside-only'});inactive.window.OMNIARCH_COMMUNITY_CONFIG={enabled:false};inactive.window.eval(bundle.outputFiles[0].text);await new Promise(r=>setTimeout(r,30));assert(!inactive.window.clientCreated);inactive.window.close();
 console.log('PASS: live client disabled state, paused writes, safe text, spoiler and route handling');
})().catch(e=>{console.error(e);process.exitCode=1});
