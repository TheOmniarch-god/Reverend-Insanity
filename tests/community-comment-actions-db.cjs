'use strict';
// Local Postgres-compatible permission checks; actual Supabase must be verified separately.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
(async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to anon, authenticated;`);
  for(const file of ['001_read_only_pilot.sql','002_comment_actions.sql'])await db.exec(fs.readFileSync('community/migrations/'+file,'utf8'));
  const user='11111111-1111-1111-1111-111111111111',other='22222222-2222-2222-2222-222222222222',mod='33333333-3333-3333-3333-333333333333';
  await db.exec("insert into community_pages(id,canonical_path,enabled) values ('wiki-fang-yuan','/wiki/fang-yuan/',true),('wiki-spring-autumn-cicada','/wiki/spring-autumn-cicada/',false)");
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${user}',false);`);
  await assert.rejects(db.query("select community_post_comment('wiki-fang-yuan','Reader','hello',false)"),/unavailable/i);
  await assert.rejects(db.query('select * from community_private.reports'),/permission denied/i);
  await assert.rejects(db.query("update community_comments set visibility='visible'"),/permission denied/i);
  await db.exec('reset role; update community_private.settings set writes_enabled=true;');
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${user}',false);`);
  await assert.rejects(db.query("select community_post_comment('wiki-spring-autumn-cicada','Reader','hello',false)"),/unavailable/i);
  await assert.rejects(db.query("select community_post_comment('wiki-fang-yuan','Reader','   ',false)"),/invalid/i);
  const id=(await db.query("select community_post_comment('wiki-fang-yuan','Reader','hello',true) as id")).rows[0].id;
  await assert.rejects(db.query("select community_post_comment('wiki-fang-yuan','Reader','again',false)"),/limit/i);
  await assert.rejects(db.query('select * from community_moderator_reports()'),/authorized/i);
  await assert.rejects(db.query(`select community_moderate_comment('${id}','hidden')`),/authorized/i);
  await db.exec(`select set_config('request.jwt.claim.sub','${other}',false)`);
  await db.query(`select community_report_comment('${id}','please review')`);
  await assert.rejects(db.query(`select community_report_comment('${id}','another')`),/limit/i);
  await db.exec(`reset role; insert into community_private.moderators(user_id) values('${mod}'); update community_private.settings set writes_enabled=false; set role authenticated; select set_config('request.jwt.claim.sub','${mod}',false);`);
  const reports=(await db.query('select * from community_moderator_reports()')).rows; assert.equal(reports.length,1);assert.equal(reports[0].body,'hello');
  await db.query(`select community_resolve_report('${reports[0].id}')`);assert.equal((await db.query('select * from community_moderator_reports()')).rows[0].status,'resolved');
  await db.query(`select community_moderate_comment('${id}','hidden')`);
  await db.exec('set role anon');
  assert.equal((await db.query('select id,body from community_comments')).rows.length,0);
  await assert.rejects(db.query("select community_post_comment('wiki-fang-yuan','X','bad',false)"),/permission denied/i);
  await db.exec('reset role');
  assert.equal((await db.query('select count(*)::int as n from community_private.moderation_log')).rows[0].n,1);
  await db.exec(`insert into community_private.restricted_users(user_id) values('${user}'); update community_private.settings set writes_enabled=true; set role authenticated; select set_config('request.jwt.claim.sub','${user}',false);`);
  await assert.rejects(db.query("select community_post_comment('wiki-fang-yuan','Reader','blocked',false)"),/unavailable/i);
  console.log('PASS: gated real-backend comment/report functions, RLS and moderator boundaries');
 }finally{await db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
