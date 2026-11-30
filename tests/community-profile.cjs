'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('../community/node_modules/esbuild'),{JSDOM}=require('jsdom');
(async()=>{
 const source=await esbuild.build({entryPoints:['community/site-profile-entry.js'],bundle:true,format:'iife',globalName:'Profile',write:false});
 const html=fs.readFileSync('index.html','utf8');
 const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/fang-yuan/'}),w=dom.window;
 w.eval(source.outputFiles[0].text);let authCallback,redirect,signouts=0;
 const client={auth:{getSession:async()=>({data:{session:null},error:null}),onAuthStateChange(fn){authCallback=fn},signInWithOAuth:async x=>(redirect=x,{error:null}),signOut:async()=>{signouts++;return {error:null}},updateUser:async ({data})=>({data:{user:{id:'u1',user_metadata:data}},error:null})}};
 w.Profile.initProfile(client);await new Promise(r=>setTimeout(r,0));
 const button=w.document.querySelector('#rail-profile'),panel=w.document.querySelector('#profile-panel'),action=w.document.querySelector('#profile-auth');
 assert(panel.hidden);assert.equal(button.getAttribute('href'),'/wiki/account/');button.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));w.history.replaceState(null,'','/wiki/account/');panel.hidden=false;assert.equal(action.textContent,'Continue with Google');assert.equal(panel.querySelector('a').getAttribute('href'),'/wiki/discussion-center/');
 action.click();await new Promise(r=>setTimeout(r,0));assert.equal(redirect.provider,'google');assert.equal(redirect.options.redirectTo,'https://reverendinsanity.com.ng/wiki/account/');
 authCallback('SIGNED_IN',{user:{id:'u1',user_metadata:{full_name:'<img src=x onerror=alert(1)>'}}});assert.equal(w.document.querySelector('#profile-name').textContent,'<img src=x onerror=alert(1)>');assert.equal(panel.querySelectorAll('img').length,0);assert.equal(action.textContent,'Sign out');assert.equal(w.document.querySelector('#profile-member-links').hidden,false);w.document.querySelector('#profile-display-name').value='The Omniarch';w.document.querySelector('#profile-edit-form').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,0));assert.equal(w.document.querySelector('#profile-name').textContent,'The Omniarch');assert.equal(w.document.querySelector('#profile-edit-status').textContent,'Name saved.');action.click();await new Promise(r=>setTimeout(r,0));assert.equal(signouts,1);assert.equal(action.textContent,'Continue with Google');
 w.history.replaceState(null,'','/');action.click();await new Promise(r=>setTimeout(r,0));assert.equal(redirect.options.redirectTo,'https://reverendinsanity.com.ng/wiki/discussion-center/');
 dom.window.close();console.log('PASS: account page sign-in, sign-out, routing and escaped identity');
})().catch(e=>{console.error(e);process.exitCode=1});
