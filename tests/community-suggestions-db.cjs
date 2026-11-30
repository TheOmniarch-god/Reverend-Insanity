'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon,authenticated;`);
 for(const f of ['001_read_only_pilot.sql','002_comment_actions.sql','008_edit_suggestions.sql'])await db.exec(fs.readFileSync('community/migrations/'+f,'utf8'));
 const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222',mod='33333333-3333-3333-3333-333333333333';
 await db.exec(`insert into auth.users values('${a}'),('${b}'),('${mod}'); set role authenticated; select set_config('request.jwt.claim.sub','${a}',false)`);
 await assert.rejects(db.query("select community_suggest_edit('/wiki/fang-yuan/','Name','Correction','Chapter 1')"),/unavailable/i);
 await db.exec(`reset role; update community_private.settings set suggestions_enabled=true; insert into community_private.moderators(user_id) values('${mod}'); set role authenticated; select set_config('request.jwt.claim.sub','${a}',false)`);
 const id=(await db.query("select community_suggest_edit('/wiki/fang-yuan/','Name','Correction','Chapter 1') as id")).rows[0].id;
 await assert.rejects(db.query("select community_suggest_edit('/wiki/fang-yuan/','Name','Again','Chapter 1')"),/limit/i);
 await assert.rejects(db.query('select * from community_review_suggestions()'),/authorized/i);
 await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);assert.equal((await db.query('select * from community_my_suggestions()')).rows.length,0);
 await db.exec(`select set_config('request.jwt.claim.sub','${mod}',false)`);assert.equal((await db.query('select * from community_review_suggestions()')).rows.length,1);await db.query(`select community_review_suggestion('${id}','accepted')`);assert.equal((await db.query('select * from community_review_suggestions()')).rows.length,0);
 await db.exec(`select set_config('request.jwt.claim.sub','${a}',false)`);assert.equal((await db.query('select * from community_my_suggestions()')).rows[0].status,'accepted');const notification=(await db.query('select * from community_my_notifications()')).rows[0];assert.equal(notification.status,'accepted');await db.query(`select community_notification_read('${notification.id}')`);assert.ok((await db.query('select * from community_my_notifications()')).rows[0].read_at);
 await db.exec('set role anon');await assert.rejects(db.query('select * from community_my_suggestions()'),/permission denied/i);
 console.log('PASS: private, gated suggestions and moderator review');
 }finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
