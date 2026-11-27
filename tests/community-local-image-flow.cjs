'use strict';
// Offline experiment only: a privileged test fixture, not a real storage gateway.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {PGlite}=require('@electric-sql/pglite');
const moderation=require('../community/moderation-policy-reference.cjs');
const env={writesEnabled:true};
const moderator={id:'moderator',role:'moderator',active:true,restricted:false};
const post='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
const author='11111111-1111-1111-1111-111111111111';
// This fixture simulates a guarded server response; no real API, cache, or authentication exists.
async function readAttachment(db,id,reveal=false){
  const {rows}=await db.query(`select c.visibility, c.spoiler as post_spoiler, i.hidden, i.spoiler as image_spoiler, i.bytes
    from local_test_images i join community_comments c on c.id=i.content_id where i.id=$1`,[id]);
  const row=rows[0];
  if(!row || row.visibility!=='visible' || row.hidden) return {state:'unavailable'};
  if((row.post_spoiler || row.image_spoiler) && !reveal) return {state:'spoiler'};
  return {state:'visible',bytes:Buffer.from(row.bytes)};
}
(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'community-image-flow-'));let db;
  try{
    db=new PGlite(dir);
    await db.exec('create role anon nologin; create role authenticated nologin;');
    await db.exec(fs.readFileSync('community/migrations/001_read_only_pilot.sql','utf8'));
    await db.exec(`create table local_test_images(id text primary key, content_id uuid not null references community_comments(id), bytes bytea not null, hidden boolean not null default false, spoiler boolean not null default false);
      revoke all on local_test_images from public, anon, authenticated;
      insert into community_pages(id,canonical_path,enabled) values ('wiki-fang-yuan','/wiki/fang-yuan/',true);
      insert into community_comments(id,page_id,author_id,display_name,body,visibility) values ('${post}','wiki-fang-yuan','${author}','Fictional reader','Synthetic post','visible');`);
    // Real image bytes in a synthetic scenario; processing and format validation are not tested here.
    const image=fs.readFileSync('assets/inline/ri-cover.jpg');
    await db.query('insert into local_test_images(id,content_id,bytes,spoiler) values ($1,$2,$3,$4),($5,$2,$3,$6)', ['image-a',post,image,false,'image-b',true]);
    await db.close();db=new PGlite(dir);
    assert((await readAttachment(db,'image-a')).bytes.equals(image));
    assert.deepEqual(await readAttachment(db,'image-b'),{state:'spoiler'});
    assert((await readAttachment(db,'image-b',true)).bytes.equals(image));
    await db.exec('set role anon');
    await assert.rejects(db.query('select bytes from local_test_images'),/permission denied/i);
    await db.exec('reset role');
    const hidden=moderation.setVisibility(moderator,{id:post,visibility:'visible'},'hidden',env);
    await db.query('update community_comments set visibility=$1 where id=$2',[hidden.visibility,post]);
    assert.deepEqual(await readAttachment(db,'image-a',true),{state:'unavailable'});
    assert.deepEqual(await readAttachment(db,'image-b',true),{state:'unavailable'});
    await db.close();db=new PGlite(dir);
    assert.deepEqual(await readAttachment(db,'image-a',true),{state:'unavailable'});
    const restored=moderation.setVisibility(moderator,hidden,'visible',env);
    await db.query('update community_comments set visibility=$1 where id=$2',[restored.visibility,post]);
    await db.query('update local_test_images set hidden=true where id=$1',['image-a']);
    assert.deepEqual(await readAttachment(db,'image-a',true),{state:'unavailable'});
    assert((await readAttachment(db,'image-b',true)).bytes.equals(image));
    await db.query('update community_comments set spoiler=true where id=$1',[post]);
    assert.deepEqual(await readAttachment(db,'image-b'),{state:'spoiler'});
    await db.query('delete from local_test_images where id=$1',['image-b']);
    await db.close();db=new PGlite(dir);
    assert.deepEqual(await readAttachment(db,'image-b',true),{state:'unavailable'});
    assert.equal((await db.query('select id from local_test_images where id=$1',['image-b'])).rows.length,0);
    console.log('PASS: local image bytes persist, spoiler gating, hidden parent, attachment hide and deletion');
  }finally{if(db)await db.close();fs.rmSync(dir,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1});
