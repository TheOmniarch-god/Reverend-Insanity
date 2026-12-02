'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;`);
 for(const f of ['001_read_only_pilot.sql','002_comment_actions.sql','003_comment_replies.sql','004_discussion_center.sql','009_profile_avatar.sql','010_profile_avatar_quota.sql','016_comment_owner_actions.sql','017_public_avatars.sql'])await db.exec(fs.readFileSync('community/migrations/'+f,'utf8'));
 const a='11111111-1111-1111-1111-111111111111',b='22222222-2222-2222-2222-222222222222',image=Buffer.from('RIFF0000WEBPmore').toString('base64');
 await db.exec(`insert into auth.users values('${a}'),('${b}');insert into public.community_pages values('wiki-test','/wiki/test/',true);update community_private.settings set writes_enabled=true;set role authenticated;select set_config('request.jwt.claim.sub','${a}',false)`);
 const id=(await db.query("select community_post_comment('wiki-test','reader','hello',false) id")).rows[0].id;
 await db.query('select community_avatar_save($1)',[image]);
 assert.equal((await db.query('select community_avatar_visibility_get() as visible')).rows[0].visible,false);
 assert.equal((await db.query("select * from community_content_avatars('comment',array[$1]::uuid[])",[id])).rows.length,0);
 await db.query('select community_avatar_visibility_set(true)');assert.equal((await db.query("select * from community_content_avatars('comment',array[$1]::uuid[])",[id])).rows[0].image,image);
 await db.query("select community_edit_my_comment($1,'revised',true)",[id]);assert.equal((await db.query('select body from community_comments where id=$1',[id])).rows[0].body,'revised');
 await db.exec(`select set_config('request.jwt.claim.sub','${b}',false)`);assert.equal((await db.query('select * from community_my_comment_ids(array[$1]::uuid[])',[id])).rows.length,0);await assert.rejects(db.query("select community_edit_my_comment($1,'steal',false)",[id]),/unavailable/);await assert.rejects(db.query('select community_delete_my_comment($1)',[id]),/unavailable/);
 await db.exec(`select set_config('request.jwt.claim.sub','${a}',false)`);await db.query('select community_delete_my_comment($1)',[id]);assert.equal((await db.query("select * from community_content_avatars('comment',array[$1]::uuid[])",[id])).rows.length,0);assert.equal((await db.query('select id from community_comments')).rows.length,0);
 console.log('PASS: owner-only comment editing/deletion; private-by-default avatars visible only on eligible public content');
 }finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
