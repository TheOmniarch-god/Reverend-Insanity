'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const {validCache} = require('../scripts/share-card-cache.cjs');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'share-cache-'));
try {
  const dir = path.join(root, 'cache'); fs.mkdirSync(dir);
  fs.writeFileSync(path.join(root, 'art.webp'), 'art');
  const catalogue = {files:[{id:'one', image:'/art.webp'}, {id:'private', image:'/art.webp', mature:true}]};
  const jpg = Buffer.alloc(120); jpg[0]=0xff; jpg[1]=0xd8; jpg[118]=0xff; jpg[119]=0xd9;
  fs.writeFileSync(path.join(dir,'one.jpg'),jpg);
  assert(validCache(root,dir,catalogue));
  fs.writeFileSync(path.join(dir,'extra.jpg'),jpg); assert(!validCache(root,dir,catalogue));
  fs.rmSync(path.join(dir,'extra.jpg')); fs.writeFileSync(path.join(dir,'one.jpg'),'broken');
  assert(!validCache(root,dir,catalogue));
  fs.rmSync(path.join(dir,'one.jpg')); assert(!validCache(root,dir,catalogue));
  console.log('PASS: share-card cache accepts complete public cards and rejects extra, damaged or missing files');
} finally {fs.rmSync(root,{recursive:true,force:true});}
