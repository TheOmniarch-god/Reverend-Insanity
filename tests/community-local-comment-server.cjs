'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {makeServer}=require('../community/local-comment-server.cjs');
const token='synthetic-local-token-1234567890123456789';
const page='wiki-fang-yuan';
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'community-server-')),databasePath=path.join(dir,'test.sqlite');let server,base;
 async function start(writesEnabled=true){server=makeServer({databasePath,token,writesEnabled});await new Promise(r=>server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${server.address().port}`}
 async function stop(){await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));server=null}
 async function request(method,url,user='reader',body,override={}){let r=await fetch(base+url,{method,headers:{'x-local-token':token,'x-test-user':user,'content-type':'application/json',...override},...(body===undefined?{}:{body:JSON.stringify(body)})});return {status:r.status,data:await r.json()}}
 try{
  await start();
  assert.equal((await request('GET','/api/comments?page='+page,'reader',undefined,{'x-local-token':'wrong'})).status,403);
  assert.equal((await request('GET','/api/comments?page='+page,'constructor')).status,401);
  assert.equal((await request('GET','/api/comments?page=unknown')).status,400);
  let a=await request('POST','/api/comments','reader',{pageId:page,body:'A saved comment <script>',spoiler:true,author:'other'});assert.equal(a.status,201);const parent=a.data.id;
  let b=await request('POST','/api/comments','other',{pageId:page,body:'A reply',spoiler:false,parentId:parent});assert.equal(b.status,201);
  assert.equal((await request('POST','/api/comments','reader',{pageId:'wiki-spring-autumn-cicada',body:'Wrong page',spoiler:false,parentId:parent})).status,400);
  assert.equal((await request('POST','/api/comments','reader',{pageId:page,body:'Nested reply',spoiler:false,parentId:b.data.id})).status,400);
  assert.equal((await request('GET','/api/comments?page=wiki-spring-autumn-cicada')).data.comments.length,0);
  assert.equal((await request('POST','/api/reports','other',{commentId:parent,reason:'Please review'})).status,201);
  assert.equal((await request('GET','/api/reports','other')).status,403);
  assert.equal((await request('GET','/api/reports','moderator')).data.reports.length,1);
  assert.equal((await request('POST','/api/moderate','reader',{commentId:parent,visibility:'hidden'})).status,403);
  assert.equal((await request('POST','/api/moderate','moderator',{commentId:parent,visibility:'hidden'})).status,200);
  assert.equal((await request('GET','/api/comments?page='+page)).data.comments.length,0);
  await stop();await start();
  assert.equal((await request('GET','/api/comments?page='+page)).data.comments.length,0);
  assert.equal((await request('GET','/api/reports','moderator')).data.reports.length,1);
  assert.equal((await request('POST','/api/moderate','moderator',{commentId:parent,visibility:'visible'})).status,200);
  const comments=(await request('GET','/api/comments?page='+page)).data.comments;
  assert.equal(comments.length,2);assert.equal(comments[0].body,'A saved comment <script>');assert.equal(comments[0].spoiler,true);assert.equal(comments[0].displayName,'Test reader');
  await stop();await start(false);
  assert.equal((await request('GET','/api/comments?page='+page)).data.comments.length,2);
  assert.equal((await request('POST','/api/comments','reader',{pageId:page,body:'No writes',spoiler:false})).status,503);
  console.log('PASS: local HTTP comments, replies, reports, moderation, persistence and write switch');
 }finally{if(server)await stop();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
