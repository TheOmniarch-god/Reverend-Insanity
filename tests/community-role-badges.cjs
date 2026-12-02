'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{PGlite}=require('@electric-sql/pglite');
(async()=>{const db=new PGlite();try{
 await db.exec(`create role anon nologin;create role authenticated nologin;create role service_role nologin;create schema auth;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to anon,authenticated;`);
 for(const f of ['001_read_only_pilot.sql','002_comment_actions.sql','003_comment_replies.sql','004_discussion_center.sql','013_public_role_badges.sql'])await db.exec(fs.readFileSync('community/migrations/'+f,'utf8'));
 const mod='11111111-1111-1111-1111-111111111111',admin='22222222-2222-2222-2222-222222222222',post='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',hidden='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',reply='cccccccc-cccc-cccc-cccc-cccccccccccc';
 await db.exec(`insert into community_private.moderators(user_id) values('${mod}');insert into community_private.admins(user_id) values('${admin}');insert into public.community_discussions(id,author_id,display_name,title,body,category,visibility) values('${post}','${mod}','Reader','title','body','general','visible'),('${hidden}','${admin}','Reader','title','body','general','hidden');insert into public.community_discussion_replies(id,discussion_id,author_id,display_name,body,visibility) values('${reply}','${hidden}','${admin}','Reader','body','visible');set role anon;`);
 const result=await db.query(`select * from public.community_content_badges('discussion',array['${post}'::uuid,'${hidden}'::uuid])`);assert.deepEqual(result.rows,[{content_id:post,badge:'moderator'}]);
 assert.equal((await db.query(`select * from public.community_content_badges('reply',array['${reply}'::uuid])`)).rows.length,0);
 await assert.rejects(db.query('select * from community_private.admins'),/permission denied/i);
 await assert.rejects(db.query(`select * from public.community_content_badges('discussion',array_fill('${post}'::uuid,array[101]))`),/Invalid request/);
 await db.exec(`reset role;update public.community_discussions set visibility='visible' where id='${hidden}';set role anon;`);
 assert.equal((await db.query(`select * from public.community_content_badges('reply',array['${reply}'::uuid])`)).rows[0].badge,'admin');
 console.log('PASS: badges use private roles, ignore hidden content and enforce limits');
 }finally{await db.close()}})().catch(e=>{console.error(e);process.exitCode=1});
