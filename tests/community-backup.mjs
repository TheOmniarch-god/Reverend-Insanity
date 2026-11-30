import assert from 'node:assert/strict';
import {promises as fs} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {encryptFile,decryptFile} from '../community/maintenance/backup.mjs';
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'ri-backup-test-'));
try{
 const passphrase='example-only-passphrase-more-than-32-bytes',plain=path.join(tmp,'in'),encrypted=path.join(tmp,'enc'),out=path.join(tmp,'out');
 await fs.writeFile(plain,'synthetic backup');await encryptFile(plain,encrypted,passphrase);assert(!(await fs.readFile(encrypted)).includes(Buffer.from('synthetic backup')));
 await decryptFile(encrypted,out,passphrase);assert.equal(await fs.readFile(out,'utf8'),'synthetic backup');
 const broken=await fs.readFile(encrypted);broken[broken.length-18]^=1;await fs.writeFile(encrypted,broken);await assert.rejects(decryptFile(encrypted,path.join(tmp,'tampered'),passphrase));await assert.rejects(fs.access(path.join(tmp,'tampered')));
 await assert.rejects(encryptFile(plain,path.join(tmp,'bad'),'short'));
 console.log('PASS: encrypted backup round-trip and tamper detection');
}finally{await fs.rm(tmp,{recursive:true,force:true})}
