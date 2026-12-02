// NOT DEPLOYED. Requires a PRIVATE `community-images` bucket and platform-provided
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY. Never ship the
// service-role key to the browser. See README for remaining cleanup/deployment gates.
import {createClient} from '@supabase/supabase-js';
import {initializeImageMagick} from '@imagemagick/magick-wasm';
import {configureImageLimits,processImage} from './processor.mjs';
const endpoint=Deno.env.get('SUPABASE_URL')!, anonKey=Deno.env.get('SUPABASE_ANON_KEY')!, serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const origins=new Set(['https://www.reverendinsanity.com.ng','https://reverendinsanity.com.ng']),bucket='community-images';
function allowedOrigin(request:Request){const value=request.headers.get('origin');return value&&origins.has(value)?value:null;}
const admin=createClient(endpoint,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
const authClient=createClient(endpoint,anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let imageRuntime:Promise<void>|undefined;
function init(){return imageRuntime??=(async()=>{const wasm=await Deno.readFile(new URL(import.meta.resolve('npm:@imagemagick/magick-wasm@0.0.46/magick.wasm')));await initializeImageMagick(wasm);configureImageLimits()})()}
function headers(request:Request){const h=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'});const origin=allowedOrigin(request);if(origin){h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Allow-Headers','authorization, apikey, x-client-info, content-type, x-draft-id, x-slot');h.set('Access-Control-Allow-Methods','GET, POST, DELETE, OPTIONS')}return h}
function json(request:Request,status:number,data:unknown){const h=headers(request);h.set('Content-Type','application/json');return new Response(JSON.stringify(data),{status,headers:h})}
async function limitedBytes(request:Request,max:number){
 const length=request.headers.get('content-length');if(length && Number(length)>max)throw Error('too large');
 if(!request.body)throw Error('empty');const reader=request.body.getReader();const parts:Uint8Array[]=[];let size=0;
 try{while(true){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>max){await reader.cancel();throw Error('too large')}parts.push(r.value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let at=0;for(const p of parts){bytes.set(p,at);at+=p.length}return bytes;
}
async function userId(request:Request){const match=/^Bearer\s+(.+)$/i.exec(request.headers.get('authorization')||'');if(!match)return null;const {data,error}=await authClient.auth.getUser(match[1]);return error?null:data.user?.id||null}
async function cleanup(owner:string,id:string){
 const x=await admin.rpc('community_discard_image',{p_owner:owner,p_upload:id});if(x.error||!x.data)return false;
 const deletion=await admin.storage.from(bucket).remove([x.data]);if(deletion.error)return false;
 const done=await admin.rpc('community_purge_image',{p_owner:owner,p_upload:id});return !done.error;
}
// Opportunistic cleanup helps recover abandoned drafts; a scheduled sweep and
// storage reconciliation are still required before public launch.
async function cleanupStale(){const stale=await admin.rpc('community_stale_image_candidates');if(!stale.error&&Array.isArray(stale.data)){for(const item of stale.data)await cleanup(item.owner_id,item.id)}}
Deno.serve(async request=>{
 const url=new URL(request.url),action=url.pathname.split('/').filter(Boolean).pop();
 if(request.method==='OPTIONS')return allowedOrigin(request)?new Response(null,{status:204,headers:headers(request)}):new Response(null,{status:403});
 try{
  // Anonymous delivery checks visibility in the database on every request. The private
  // bucket has no public-object policy; raw object keys never leave this server.
  if(request.method==='GET'&&action==='image'){
   const id=url.searchParams.get('id');if(!id||!uuid.test(id))return json(request,404,{error:'Image unavailable'});
   const location=await admin.rpc('community_image_location',{p_image:id});if(location.error||!location.data)return json(request,404,{error:'Image unavailable'});
   const file=await admin.storage.from(bucket).download(location.data);if(file.error||!file.data||file.data.size>512000)return json(request,404,{error:'Image unavailable'});
   const h=headers(request);h.set('Content-Type','image/webp');return new Response(file.data,{status:200,headers:h});
  }
  if(!allowedOrigin(request))return json(request,403,{error:'Request denied'});
  const owner=await userId(request);if(!owner)return json(request,401,{error:'Sign in required'});
  if(request.method==='POST'&&action==='upload'){
   const draft=request.headers.get('x-draft-id'),rawSlot=request.headers.get('x-slot'),slot=Number(rawSlot);
   if(!draft||!uuid.test(draft)||!rawSlot||!Number.isInteger(slot)||slot<1||slot>6)return json(request,400,{error:'Invalid upload'});
   const bytes=await limitedBytes(request,512000);if(!bytes.length)return json(request,400,{error:'Invalid image'});
   await cleanupStale();
   const reserved=await admin.rpc('community_reserve_image',{p_owner:owner,p_draft:draft,p_slot:slot});
   if(reserved.error||!reserved.data?.[0])return json(request,429,{error:'Uploads unavailable or limit reached'});
   const item=reserved.data[0];
   if(item.upload_state==='stored')return json(request,200,{id:item.upload_id});
   if(item.upload_state!=='new')return json(request,409,{error:'Upload is still being processed or has been removed'});
   try{
    await init();const image=processImage(bytes);
    const upload=await admin.storage.from(bucket).upload(item.object_key,image.bytes,{contentType:'image/webp',cacheControl:'0',upsert:false});if(upload.error)throw Error('storage');
    const stored=await admin.rpc('community_store_image',{p_owner:owner,p_upload:item.upload_id,p_bytes:image.bytes.length,p_width:image.width,p_height:image.height});if(stored.error)throw Error('metadata');
    return json(request,201,{id:item.upload_id});
   }catch{await cleanup(owner,item.upload_id);return json(request,400,{error:'Image could not be processed or saved'})}
  }
  if(request.method==='DELETE'&&action==='upload'){
   const id=url.searchParams.get('id');if(!id||!uuid.test(id))return json(request,400,{error:'Invalid upload'});
   return await cleanup(owner,id)?json(request,200,{ok:true}):json(request,409,{error:'Upload could not be removed'});
  }
  if(request.method==='POST'&&action==='publish'){
   const raw=await limitedBytes(request,16384);const input=JSON.parse(new TextDecoder().decode(raw));
   if(!input||typeof input.draftId!=='string'||!uuid.test(input.draftId)||typeof input.name!=='string'||typeof input.title!=='string'||typeof input.body!=='string'||typeof input.category!=='string'||typeof input.spoiler!=='boolean')return json(request,400,{error:'Invalid discussion'});
   const posted=await admin.rpc('community_publish_discussion',{p_owner:owner,p_draft:input.draftId,p_name:input.name,p_title:input.title,p_body:input.body,p_category:input.category,p_spoiler:input.spoiler});
   return posted.error?json(request,400,{error:'Could not publish discussion'}):json(request,201,{id:posted.data});
  }
  return json(request,404,{error:'Not found'});
 }catch{return json(request,400,{error:'Request could not be completed'})}
});
