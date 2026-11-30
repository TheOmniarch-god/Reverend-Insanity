// Operational cleanup of stale image reservations. Requires a server-only Supabase
// service-role key; never expose it in the site bundle, logs, or public artifacts.
import {createClient} from '@supabase/supabase-js';
import {pathToFileURL} from 'node:url';

export async function cleanup(client, maxBatches=10) {
 let removed=0,failed=0;
 for(let batch=0;batch<maxBatches;batch++) {
  const candidates=await client.rpc('community_stale_image_candidates');
  if(candidates.error||!Array.isArray(candidates.data))throw Error('Could not list stale images');
  if(!candidates.data.length)break;
  for(const image of candidates.data) {
   const marked=await client.rpc('community_discard_image',{p_owner:image.owner_id,p_upload:image.id});
   if(marked.error||!marked.data){failed++;continue}
   const deleted=await client.storage.from('community-images').remove([marked.data]);
   if(deleted.error){failed++;continue}
   const purged=await client.rpc('community_purge_image',{p_owner:image.owner_id,p_upload:image.id});
   if(purged.error){failed++;continue}
   removed++;
  }
  // Failures remain counted against quota and will be retried on the next run.
  if(failed||candidates.data.length<3)break;
 }
 return {removed,failed};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const url=process.env.COMMUNITY_SUPABASE_URL,key=process.env.COMMUNITY_SERVICE_ROLE_KEY;
 if(!url||!key||!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)){
  console.error('Community cleanup is not configured.');process.exitCode=1;
 }else{
  try{const result=await cleanup(createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}));console.log(`Image cleanup: ${result.removed} removed, ${result.failed} failed.`);if(result.failed)process.exitCode=1}
  catch{console.error('Image cleanup failed; retained reservations will be retried.');process.exitCode=1}
 }
}
