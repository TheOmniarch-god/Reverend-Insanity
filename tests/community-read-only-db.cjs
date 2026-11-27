'use strict';
// Install @electric-sql/pglite outside the repository or expose it via NODE_PATH.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {PGlite} = require('@electric-sql/pglite');
(async()=>{
  const db = new PGlite();
  try {
    await db.exec('create role anon nologin; create role authenticated nologin;');
    await db.exec(fs.readFileSync('community/migrations/001_read_only_pilot.sql','utf8'));
    await db.exec(`insert into public.community_pages (id, canonical_path, enabled) values
      ('wiki-fang-yuan','/wiki/fang-yuan/',true), ('wiki-qing-mao-mountain','/wiki/qing-mao-mountain/',false);
      insert into public.community_comments (id,page_id,author_id,display_name,body,spoiler,visibility) values
      ('00000000-0000-0000-0000-000000000001','wiki-fang-yuan','11111111-1111-1111-1111-111111111111','Example','Visible example',false,'visible'),
      ('00000000-0000-0000-0000-000000000002','wiki-fang-yuan','11111111-1111-1111-1111-111111111111','Example','Hidden example',false,'hidden'),
      ('00000000-0000-0000-0000-000000000003','wiki-qing-mao-mountain','11111111-1111-1111-1111-111111111111','Example','Disabled page example',true,'visible'),
      ('00000000-0000-0000-0000-000000000004','wiki-fang-yuan','11111111-1111-1111-1111-111111111111','Example','Deleted example',false,'deleted');`);
    for (const role of ['anon','authenticated']) {
      await db.exec(`set role ${role}`);
      const pages=await db.query('select id, canonical_path from public.community_pages');
      assert.deepEqual(pages.rows.map(r=>r.id),['wiki-fang-yuan']);
      const comments=await db.query('select id, page_id, display_name, body, spoiler, created_at from public.community_comments');
      assert.deepEqual(comments.rows.map(r=>r.body),['Visible example']);
      await assert.rejects(db.query('select author_id from public.community_comments'),/permission denied/i);
      await assert.rejects(db.query('select visibility from public.community_comments'),/permission denied/i);
      await assert.rejects(db.query('select * from public.community_comments'),/permission denied/i);
      await assert.rejects(db.query('select enabled from public.community_pages'),/permission denied/i);
      await assert.rejects(db.query("update public.community_comments set visibility='visible'"),/permission denied/i);
      await assert.rejects(db.query('delete from public.community_comments'),/permission denied/i);
      await assert.rejects(db.query("insert into public.community_comments (id,page_id,author_id,display_name,body) values ('00000000-0000-0000-0000-000000000005','wiki-fang-yuan','11111111-1111-1111-1111-111111111111','x','x')"),/permission denied/i);
      await assert.rejects(db.query('update public.community_pages set enabled=true'),/permission denied/i);
      await db.exec('reset role');
    }
    console.log('PASS: read-only RLS, hidden and disabled data, private columns, and denied writes');
  } finally { await db.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
