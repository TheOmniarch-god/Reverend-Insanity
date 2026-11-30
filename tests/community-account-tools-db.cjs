'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon,authenticated; create schema community_private; revoke all on schema community_private from public,anon,authenticated;`);
 await db.exec(fs.readFileSync('community/migrations/007_account_tools.sql','utf8'));
 const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222';
 await db.exec(`insert into auth.users values('${a}'),('${b}'); set role authenticated; select set_config('request.jwt.claim.sub','${a}',false);`);
 assert.equal((await db.query("select community_sandbox_save('draft',0) as rev")).rows[0].rev,1);
 await assert.rejects(db.query("select community_sandbox_save('stale',0)"),/changed elsewhere/);
 await db.query("select community_watchlist_set('/wiki/fang-yuan/',true)");
 await assert.rejects(db.query("select community_watchlist_set('//evil/',true)"),/invalid/i);
 await assert.rejects(db.query('select * from community_private.sandboxes'),/permission denied/i);
 await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);
 assert.equal((await db.query('select * from community_sandbox_get()')).rows.length,0);assert.equal((await db.query('select * from community_watchlist_get()')).rows.length,0);
 await db.exec('set role anon');await assert.rejects(db.query('select * from community_sandbox_get()'),/permission denied/i);
 await db.exec(`reset role; delete from auth.users where id='${a}';`);assert.equal((await db.query('select count(*)::int n from community_private.sandboxes')).rows[0].n,0);assert.equal((await db.query('select count(*)::int n from community_private.watchlist')).rows[0].n,0);
 console.log('PASS: private account tools, conflict handling, isolation and account deletion');
 }finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
