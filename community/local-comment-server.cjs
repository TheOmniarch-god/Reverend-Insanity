'use strict';
// LOCAL DEVELOPMENT ONLY. Synthetic identities are client-selectable, not authentication.
// This server has no production security, OAuth, rate limiting, backups, or image uploads.
const http=require('node:http');
const crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const {pages}=require('./page-identities.json');
const allowed=new Set(pages.map(p=>p.id));
const actors={reader:{id:'reader',name:'Test reader'},other:{id:'other',name:'Other test reader'},moderator:{id:'moderator',name:'Test moderator',moderator:true}};
function makeServer({databasePath,token,writesEnabled=true}){
  if(!databasePath || typeof token!=='string' || token.length<32)throw Error('Local database path and strong test token required');
  const db=new DatabaseSync(databasePath);
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS comments(id TEXT PRIMARY KEY, page_id TEXT NOT NULL, parent_id TEXT REFERENCES comments(id), author TEXT NOT NULL, display_name TEXT NOT NULL, body TEXT NOT NULL, spoiler INTEGER NOT NULL, visibility TEXT NOT NULL DEFAULT 'visible', created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY, comment_id TEXT NOT NULL REFERENCES comments(id), reporter TEXT NOT NULL, reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL);`);
  function reply(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value))}
  function readJson(req){return new Promise((resolve,reject)=>{let chunks=[],size=0;req.on('data',chunk=>{size+=chunk.length;if(size>16384){reject(Error('too large'));req.destroy()}else chunks.push(chunk)});req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))}catch{reject(Error('invalid json'))}});req.on('error',reject)})}
  const server=http.createServer(async(req,res)=>{
    if(req.headers['x-local-token']!==token)return reply(res,403,{error:'Local test token required'});
    const actor=Object.hasOwn(actors,req.headers['x-test-user']) ? actors[req.headers['x-test-user']] : null;
    if(!actor)return reply(res,401,{error:'Choose a local test identity'});
    const url=new URL(req.url,'http://localhost');
    try{
      if(req.method==='GET' && url.pathname==='/api/comments'){
        const page=url.searchParams.get('page');if(!allowed.has(page))return reply(res,400,{error:'Unknown pilot page'});
        const rows=db.prepare(`SELECT c.id,c.page_id AS pageId,c.parent_id AS parentId,c.display_name AS displayName,c.body,c.spoiler,c.created_at AS createdAt FROM comments c LEFT JOIN comments p ON c.parent_id=p.id WHERE c.page_id=? AND c.visibility='visible' AND (c.parent_id IS NULL OR p.visibility='visible') ORDER BY c.created_at,c.rowid LIMIT 100`).all(page);
        return reply(res,200,{comments:rows.map(row=>({...row,spoiler:!!row.spoiler}))});
      }
      if(req.method==='GET' && url.pathname==='/api/reports'){
        if(!actor.moderator)return reply(res,403,{error:'Test moderator only'});
        return reply(res,200,{reports:db.prepare('SELECT id,comment_id AS commentId,reporter,reason,status,created_at AS createdAt FROM reports ORDER BY created_at,rowid LIMIT 100').all()});
      }
      if(req.method==='POST' && ['/api/comments','/api/reports','/api/moderate'].includes(url.pathname)){
        if(!writesEnabled)return reply(res,503,{error:'Local test writes disabled'});
        const input=await readJson(req);if(!input || typeof input!=='object' || Array.isArray(input))return reply(res,400,{error:'Invalid request'});
        const id=crypto.randomUUID(),now=new Date().toISOString();
        if(url.pathname==='/api/comments'){
          if(!allowed.has(input.pageId) || typeof input.body!=='string' || !input.body.trim() || input.body.length>2000 || typeof input.spoiler!=='boolean' || !(input.parentId==null || typeof input.parentId==='string'))return reply(res,400,{error:'Invalid comment'});
          if(input.parentId!=null){const parent=db.prepare('SELECT page_id,parent_id,visibility FROM comments WHERE id=?').get(input.parentId);if(!parent || parent.page_id!==input.pageId || parent.parent_id!==null || parent.visibility!=='visible')return reply(res,400,{error:'Invalid reply parent'});}
          db.prepare('INSERT INTO comments(id,page_id,parent_id,author,display_name,body,spoiler,created_at) VALUES(?,?,?,?,?,?,?,?)').run(id,input.pageId,input.parentId??null,actor.id,actor.name,input.body.trim(),Number(input.spoiler),now);
          return reply(res,201,{id});
        }
        if(url.pathname==='/api/reports'){
          if(typeof input.commentId!=='string' || typeof input.reason!=='string' || !input.reason.trim() || input.reason.length>1000)return reply(res,400,{error:'Invalid report'});
          const comment=db.prepare(`SELECT c.id FROM comments c LEFT JOIN comments p ON c.parent_id=p.id WHERE c.id=? AND c.visibility='visible' AND (c.parent_id IS NULL OR p.visibility='visible')`).get(input.commentId);
          if(!comment)return reply(res,404,{error:'Comment unavailable'});
          db.prepare('INSERT INTO reports(id,comment_id,reporter,reason,created_at) VALUES(?,?,?,?,?)').run(id,input.commentId,actor.id,input.reason.trim(),now);
          return reply(res,201,{id});
        }
        if(!actor.moderator)return reply(res,403,{error:'Test moderator only'});
        if(typeof input.commentId!=='string' || !['visible','hidden'].includes(input.visibility))return reply(res,400,{error:'Invalid moderation action'});
        const result=db.prepare('UPDATE comments SET visibility=? WHERE id=?').run(input.visibility,input.commentId);
        return result.changes?reply(res,200,{ok:true}):reply(res,404,{error:'Comment unavailable'});
      }
      return reply(res,404,{error:'Not found'});
    }catch(error){if(!res.headersSent)reply(res,400,{error:'Invalid local request'});}
  });
  server.on('close',()=>db.close());return server;
}
if(require.main===module){
  const token=process.env.LOCAL_COMMUNITY_TOKEN;
  if(!token || token.length<32){console.error('Set LOCAL_COMMUNITY_TOKEN to a random value of at least 32 characters. Local test only; never use a real secret.');process.exit(1)}
  const port=Number(process.env.LOCAL_COMMUNITY_PORT||8787),databasePath=process.env.LOCAL_COMMUNITY_DB||'.local-community.sqlite';
  makeServer({databasePath,token}).listen(port,'127.0.0.1',()=>console.log(`Local synthetic community API listening on 127.0.0.1:${port}; never use real user data.`));
}
module.exports={makeServer};
