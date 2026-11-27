'use strict';
// Offline integration experiment: fake server calls and synthetic identities only.
// Its privileged writes and test-only report table are NOT a production API or migration.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {PGlite} = require('@electric-sql/pglite');
const policy = require('../community/moderation-policy-reference.cjs');
const env = {writesEnabled:true,newReportId:'synthetic-report'};
const alice = {id:'11111111-1111-1111-1111-111111111111',role:'member',active:true,restricted:false};
const bob = {id:'22222222-2222-2222-2222-222222222222',role:'member',active:true,restricted:false};
const mod = {id:'33333333-3333-3333-3333-333333333333',role:'moderator',active:true,restricted:false};
const commentId='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'community-flow-'));
  let db;
  try {
    db=new PGlite(dir);
    await db.exec('create role anon nologin; create role authenticated nologin;');
    await db.exec(fs.readFileSync('community/migrations/001_read_only_pilot.sql','utf8'));
    // Deliberately isolated fixture, not a proposed production schema or permissions model.
    await db.exec(`create table local_test_reports (id text primary key, content_id uuid not null, reporter_id uuid not null, reason text not null, status text not null);
      revoke all on local_test_reports from public, anon, authenticated;
      insert into community_pages(id,canonical_path,enabled) values ('wiki-fang-yuan','/wiki/fang-yuan/',true), ('wiki-spring-autumn-cicada','/wiki/spring-autumn-cicada/',true);`);
    assert(policy.canParticipate(alice,env));
    // Simulate a trusted local service persisting a synthetic comment; public roles still cannot write.
    await db.query('insert into community_comments(id,page_id,author_id,display_name,body,spoiler,visibility) values ($1,$2,$3,$4,$5,$6,$7)',[commentId,'wiki-fang-yuan',alice.id,'Fictional reader','A fictional comment',true,'visible']);
    await db.close(); db=new PGlite(dir);
    await db.exec('set role anon');
    let result=await db.query('select page_id,body,spoiler from community_comments where page_id=$1',['wiki-fang-yuan']);
    assert.deepEqual(result.rows,[{page_id:'wiki-fang-yuan',body:'A fictional comment',spoiler:true}]);
    assert.equal((await db.query('select id from community_comments where page_id=$1',['wiki-spring-autumn-cicada'])).rows.length,0);
    await assert.rejects(db.query('select * from local_test_reports'),/permission denied/i);
    await assert.rejects(db.query("update community_comments set visibility='hidden'"),/permission denied/i);
    await db.exec('reset role');
    const report=policy.createReport(bob,{id:commentId,visibility:'visible'},{reason:'Example report'},env);
    assert(policy.canViewReport(bob,report)); assert(policy.canViewReport(mod,report)); assert(!policy.canViewReport(alice,report));
    await db.query('insert into local_test_reports values ($1,$2,$3,$4,$5)',[report.id,report.contentId,report.reporterId,report.reason,report.status]);
    assert.throws(()=>policy.setVisibility(alice,{id:commentId,visibility:'visible'},'hidden',env));
    const hidden=policy.setVisibility(mod,{id:commentId,visibility:'visible'},'hidden',env);
    await db.query('update community_comments set visibility=$1 where id=$2',[hidden.visibility,commentId]);
    await db.close(); db=new PGlite(dir);
    await db.exec('set role anon');
    assert.equal((await db.query('select id from community_comments')).rows.length,0);
    await assert.rejects(db.query('select reason from local_test_reports'),/permission denied/i);
    await db.exec('reset role');
    assert.equal((await db.query('select status from local_test_reports where id=$1',[report.id])).rows[0].status,'open');
    const resolved=policy.resolveReport(mod,report,env);
    await db.query('update local_test_reports set status=$1 where id=$2',[resolved.status,report.id]);
    const restored=policy.setVisibility(mod,hidden,'visible',env);
    await db.query('update community_comments set visibility=$1 where id=$2',[restored.visibility,commentId]);
    assert(!policy.canParticipate(alice,{...env,writesEnabled:false}));
    assert.throws(()=>policy.createReport(bob,{id:commentId,visibility:'visible'},{reason:'Another'},{...env,writesEnabled:false}));
    await db.exec('set role anon');
    assert.equal((await db.query('select body from community_comments')).rows[0].body,'A fictional comment');
    await db.exec('reset role');
    console.log('PASS: offline synthetic comment persistence, isolated page reads, report, hide, restore, and write-switch model');
  } finally {
    if(db) await db.close();
    fs.rmSync(dir,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1});
