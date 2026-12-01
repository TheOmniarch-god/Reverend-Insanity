'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('../community/node_modules/esbuild'),{JSDOM}=require('jsdom');
(async()=>{
 const source=await esbuild.build({entryPoints:['community/site-profile-entry.js'],bundle:true,format:'iife',globalName:'Profile',write:false});
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'outside-only',url:'https://reverendinsanity.com.ng/wiki/account/'}),w=dom.window;
 w.eval(source.outputFiles[0].text);let callback,calls=[];
 const client={rpc:async()=>({data:null,error:null}),auth:{getSession:async()=>({data:{session:null},error:null}),onAuthStateChange(fn){callback=fn},signUp:async x=>(calls.push(['signup',x]),{data:{user:null,session:null},error:null}),signInWithPassword:async x=>(calls.push(['signin',x]),{data:{session:{user:{id:'test',user_metadata:{}}}},error:null}),resetPasswordForEmail:async (...x)=>(calls.push(['forgot',...x]),{data:{},error:null}),updateUser:async x=>(calls.push(['update',x]),{data:{user:{id:'test',user_metadata:{}}},error:null}),signOut:async()=>({error:null})}};
 w.Profile.initProfile(client);await new Promise(r=>setTimeout(r,0));const $=s=>w.document.querySelector(s),submit=async form=>{form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,0));};
 assert.equal($('#profile-email-auth').hidden,false);$('#profile-email').value='reader@example.test';
 $('[data-email-mode=signup]').click();$('#profile-email-password').value='long-test-password';await submit($('#profile-email-form'));
 assert.equal(calls[0][0],'signup');assert.equal(calls[0][1].options.emailRedirectTo,'https://reverendinsanity.com.ng/wiki/account/');assert.match($('#profile-email-status').textContent,/check your email/i);assert.equal($('#profile-email-password').value,'');
 $('[data-email-mode=forgot]').click();assert($('#profile-email-password-fields').hidden);await submit($('#profile-email-form'));assert.equal(calls[1][0],'forgot');assert.equal(calls[1][2].redirectTo,'https://reverendinsanity.com.ng/wiki/account/');assert.match($('#profile-email-status').textContent,/if an account exists/i);
 $('[data-email-mode=signin]').click();$('#profile-email-password').value='long-test-password';await submit($('#profile-email-form'));assert.equal(calls[2][0],'signin');assert($('#profile-email-auth').hidden);assert($('#profile-password-recovery').hidden);
 callback('PASSWORD_RECOVERY',{user:{id:'test',user_metadata:{}}});assert.equal($('#profile-password-recovery').hidden,false);$('#profile-new-password').value='new-test-password';await submit($('#profile-recovery-form'));assert.equal(calls[3][0],'update');assert.equal(calls[3][1].password,'new-test-password');assert($('#profile-password-recovery').hidden);assert.equal($('#profile-new-password').value,'');assert.match($('#profile-status').textContent,/updated/i);
 callback('SIGNED_OUT',null);assert.equal($('#profile-email-auth').hidden,false);assert($('#profile-password-recovery').hidden);
 client.auth.signInWithPassword=async()=>({error:new Error('sensitive provider detail')});$('[data-email-mode=signin]').click();$('#profile-email-password').value='wrong-password';await submit($('#profile-email-form'));assert.match($('#profile-email-status').textContent,/Could not sign in/);assert(!$('#profile-email-status').textContent.includes('sensitive provider detail'));
 console.log('PASS: email signup, sign-in, generic recovery, and password update flows (mock SDK)');dom.window.close();
})().catch(e=>{console.error(e);process.exitCode=1});
