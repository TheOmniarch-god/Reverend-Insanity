'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;`);
 for(const f of ['001_read_only_pilot.sql','002_comment_actions.sql','003_comment_replies.sql','004_discussion_center.sql','005_image_reservations.sql'])await db.exec(fs.readFileSync('community/migrations/'+f,'utf8'));
 const user='11111111-1111-1111-1111-111111111111',other='22222222-2222-2222-2222-222222222222',draft='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
 await db.exec('set role authenticated');await assert.rejects(db.query(`select * from community_reserve_image('${user}','${draft}',1::smallint)`),/permission denied/i);await assert.rejects(db.query('select * from community_private.image_uploads'),/permission denied/i);
 await db.exec('reset role;set role service_role');await assert.rejects(db.query(`select * from community_reserve_image('${user}','${draft}',1::smallint)`),/unavailable/i);
 await db.exec('reset role');await assert.rejects(db.query('update community_private.settings set forum_enabled=true'),/check constraint/i);
 await db.exec('update community_private.settings set writes_enabled=true,forum_enabled=true,images_enabled=true;set role service_role');
 const saved=(await db.query(`select * from community_reserve_image('${user}','${draft}',1::smallint)`)).rows[0];assert(saved.object_key.endsWith('.webp'));
 await assert.rejects(db.query(`select * from community_reserve_image('${other}','${draft}',2::smallint)`),/invalid draft/i);
 await assert.rejects(db.query(`select * from community_reserve_image('${user}','${draft}',7::smallint)`),/invalid upload/i);
 const retry=(await db.query(`select * from community_reserve_image('${user}','${draft}',1::smallint)`)).rows[0];assert.equal(retry.upload_id,saved.upload_id);assert.equal(retry.upload_state,'reserved');
 await db.exec('reset role');assert.equal((await db.query("select sum(reserved_bytes)::int as n from community_private.image_uploads where state<>'purged'")).rows[0].n,512000);
 console.log('PASS: service-only image reservations, gating, ownership and quota accounting');
 }finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
