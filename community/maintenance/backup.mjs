// Create an encrypted, bounded backup for private offsite storage. Only the
// encrypted file is an artifact; the runner's plaintext working directory is
// removed on exit. Production restores must be rehearsed on an isolated project.
import {createClient} from '@supabase/supabase-js';
import {spawn} from 'node:child_process';
import {createCipheriv,createDecipheriv,createHash,pbkdf2Sync,randomBytes} from 'node:crypto';
import {createReadStream,createWriteStream,promises as fs} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const MAGIC=Buffer.from('RICOMMUNITY1');
const LIMIT=35*1024*1024;
// Never print raw subprocess diagnostics: they may contain connection credentials.
export function classifyDumpError(stderr){
 if(/password authentication failed|authentication failed|wrong password|invalid password|no password supplied|password is required/i.test(stderr))return 'database authentication failed or password missing';
 if(/invalid (?:percent-encoded|connection|URI|integer)|invalid uri|missing "="|extra key-value separator|invalid port number|could not parse|invalid connection option/i.test(stderr))return 'database connection URL is invalid';
 if(/server version mismatch|aborting because of server version mismatch/i.test(stderr))return 'database server version is newer than pg_dump';
 if(/permission denied|must be owner/i.test(stderr))return 'database permission denied';
 if(/tenant or user not found/i.test(stderr))return 'pooler tenant or database user not found';
 if(/could not translate host name/i.test(stderr))return 'database hostname lookup failed';
 if(/connection refused/i.test(stderr))return 'database connection refused';
 if(/connection timed out|timeout expired/i.test(stderr))return 'database connection timed out';
 if(/network is unreachable/i.test(stderr))return 'database network unreachable';
 if(/ssl/i.test(stderr))return 'database SSL connection failed';
 if(/connection to server .* failed|could not connect to server/i.test(stderr))return 'database connection failed (other reason)';
 if(/no matching schemas/i.test(stderr))return 'database schemas not found';
 if(/does not exist/i.test(stderr))return 'database or object does not exist';
 if(/could not open|could not write|no space left/i.test(stderr))return 'backup file operation failed';
 const flags=['password','authentication','connection','uri','port','schema','query','server','ssl','fatal','error'].filter(word=>new RegExp('\\b'+word+'\\b','i').test(stderr));
 return 'pg_dump failed (diagnostic keywords: '+(flags.join(', ')||'none')+'; raw output withheld)';
}
function command(name,args,env){return new Promise((resolve,reject)=>{const p=spawn(name,args,{env,stdio:['ignore','ignore','pipe']});let stderr='';p.stderr.on('data',chunk=>{if(stderr.length<65536)stderr+=chunk.toString().slice(0,65536-stderr.length)});p.on('error',()=>reject(Error(name+' unavailable')));p.on('close',code=>{if(code===0)return resolve();const message=name==='pg_dump'?classifyDumpError(stderr):name+' failed';if(name==='pg_dump'&&process.env.GITHUB_ACTIONS==='true')console.error('::error::'+message);reject(Error(message));});})}
function safeName(name){return typeof name==='string' && name!=='.' && name!=='..' && !name.includes('/') && !name.includes('\\') && !name.includes('\0') && name.length>0}
async function objects(client,root){
 const bucket=client.storage.from('community-images'),manifest=[];
 async function walk(prefix,depth){
  if(depth>20)throw Error('Storage nesting limit exceeded');
  for(let offset=0;;offset+=100){
   const page=await bucket.list(prefix,{limit:100,offset,sortBy:{column:'name',order:'asc'}});if(page.error||!Array.isArray(page.data))throw Error('Storage listing failed');
   for(const item of page.data){
    if(!safeName(item.name))throw Error('Unsafe storage name');
    const key=prefix?prefix+'/'+item.name:item.name;
    if(item.id===null){await walk(key,depth+1);continue}
    if(typeof item.id!=='string')throw Error('Invalid storage listing');
    const file=await bucket.download(key);if(file.error||!file.data)throw Error('Storage download failed');
    if(file.data.size>512000)throw Error('Unexpected image size');
    const bytes=Buffer.from(await file.data.arrayBuffer());const dest=path.join(root,'objects',...key.split('/'));
    await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,bytes,{mode:0o600});
    manifest.push({key,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
   }
   if(page.data.length<100)break;
  }
 }
 await walk('',0);return manifest;
}
export async function encryptFile(input,output,passphrase){
 if(typeof passphrase!=='string'||Buffer.byteLength(passphrase)<32)throw Error('Backup passphrase must be at least 32 bytes');
 const salt=randomBytes(16),iv=randomBytes(12),key=pbkdf2Sync(passphrase,salt,600000,32,'sha256');const cipher=createCipheriv('aes-256-gcm',key,iv);
 await fs.writeFile(output,Buffer.concat([MAGIC,salt,iv]),{mode:0o600,flag:'wx'});
 await pipeline(createReadStream(input),cipher,createWriteStream(output,{flags:'a',mode:0o600}));await fs.appendFile(output,cipher.getAuthTag());
}
// Integrity is checked before any plaintext file is made available for restore.
export async function decryptFile(input,output,passphrase){
 const encrypted=await fs.readFile(input);const start=MAGIC.length+16+12;
 if(encrypted.length<start+16||!encrypted.subarray(0,MAGIC.length).equals(MAGIC))throw Error('Invalid backup format');
 const salt=encrypted.subarray(MAGIC.length,MAGIC.length+16),iv=encrypted.subarray(MAGIC.length+16,start),tag=encrypted.subarray(-16);
 const decipher=createDecipheriv('aes-256-gcm',pbkdf2Sync(passphrase,salt,600000,32,'sha256'),iv);decipher.setAuthTag(tag);
 const data=Buffer.concat([decipher.update(encrypted.subarray(start,-16)),decipher.final()]);await fs.writeFile(output,data,{mode:0o600,flag:'wx'});
}
export async function backup({url,key,dbUrl,passphrase,output}){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url||'')||!key||!/^postgres(?:ql)?:\/\//.test(dbUrl||'')||!output)throw Error('Backup configuration missing');
 if(!passphrase||Buffer.byteLength(passphrase)<32)throw Error('Backup passphrase must be at least 32 bytes');
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'ri-backup-'));try{
  const root=path.join(tmp,'data');await fs.mkdir(root,{mode:0o700});
  // libpq does not expand a connection URI supplied through PGDATABASE; pass it
  // as dbname so pg_dump parses it as a connection string. Do not log arguments.
  await command('pg_dump',['--dbname='+dbUrl,'--format=custom','--no-owner','--no-acl','--schema=public','--schema=community_private','--schema=auth','--schema=storage','--file='+path.join(root,'database.dump')],process.env);
  const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});const images=await objects(client,root);
  await fs.writeFile(path.join(root,'manifest.json'),JSON.stringify({format:1,createdAt:new Date().toISOString(),bucket:'community-images',objects:images},null,2),{mode:0o600});
  const archive=path.join(tmp,'backup.tar.gz');await command('tar',['-czf',archive,'-C',root,'.'],process.env);
  if((await fs.stat(archive)).size>LIMIT)throw Error('Backup exceeds the 35 MiB free-tier safety limit');
  await encryptFile(archive,output,passphrase);return {images:images.length,bytes:(await fs.stat(output)).size};
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const mode=process.argv[2];
 try{
  if(mode==='restore-archive'){if(!process.argv[3]||!process.argv[4])throw Error('Specify encrypted input and output archive');await decryptFile(process.argv[3],process.argv[4],process.env.COMMUNITY_BACKUP_PASSPHRASE||'');console.log('Archive authenticated and decrypted. Restore only to an isolated project.');}
  else{const result=await backup({url:process.env.COMMUNITY_SUPABASE_URL,key:process.env.COMMUNITY_SERVICE_ROLE_KEY,dbUrl:process.env.COMMUNITY_DATABASE_URL,passphrase:process.env.COMMUNITY_BACKUP_PASSPHRASE,output:process.argv[2]});console.log(`Encrypted backup prepared: ${result.images} images, ${result.bytes} bytes.`)}
 }catch(error){console.error('Backup operation failed: '+error.message);process.exitCode=1}
}
