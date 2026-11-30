'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon,authenticated; create schema community_private; revoke all on schema community_private from public,anon,authenticated;`);
 await db.exec(fs.readFileSync('community/migrations/009_profile_avatar.sql','utf8'));
 await db.exec(fs.readFileSync('community/migrations/010_profile_avatar_quota.sql','utf8'));
 const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222',image=Buffer.from('RIFF0000WEBPmore').toString('base64');
 await db.exec(`insert into auth.users values('${a}'),('${b}'); set role authenticated; select set_config('request.jwt.claim.sub','${a}',false);`);
 await db.query('select public.community_avatar_save($1)',[image]);assert.equal((await db.query('select public.community_avatar_get() as image')).rows[0].image,image);
 await assert.rejects(db.query('select public.community_avatar_save($1)',[Buffer.from('not an image').toString('base64')]),/Invalid avatar/);
 await assert.rejects(db.query('select public.community_avatar_save($1)',['a'.repeat(87385)]),/too large/);
 await assert.rejects(db.query('select * from community_private.profile_avatars'),/permission denied/);
 await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);assert.equal((await db.query('select public.community_avatar_get() as image')).rows[0].image,null);
 await db.exec('set role anon');await assert.rejects(db.query('select public.community_avatar_get()'),/permission denied/);
 await db.exec(`reset role; delete from auth.users where id='${a}'`);assert.equal((await db.query('select count(*)::int n from community_private.profile_avatars')).rows[0].n,0);
 console.log('PASS: bounded profile avatar, private access and account deletion');
 }finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
