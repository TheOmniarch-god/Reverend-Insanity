import assert from 'node:assert/strict';
import {cleanup} from '../community/maintenance/cleanup.mjs';
const operations=[];
function client(failDelete=false){let first=true;return {
 rpc:async(name,args)=>{operations.push(name);if(name==='community_stale_image_candidates'){if(!first)return {data:[],error:null};first=false;return {data:[{owner_id:'owner',id:'upload'}],error:null}}if(name==='community_discard_image')return {data:'object.webp',error:null};if(name==='community_purge_image')return {data:null,error:null};throw Error('unexpected RPC')},
 storage:{from:()=>({remove:async()=>{operations.push('storage.remove');return {error:failDelete?new Error('storage unavailable'):null}}})}
}}
assert.deepEqual(await cleanup(client()),{removed:1,failed:0});assert.deepEqual(operations,['community_stale_image_candidates','community_discard_image','storage.remove','community_purge_image']);
operations.length=0;assert.deepEqual(await cleanup(client(true)),{removed:0,failed:1});assert(!operations.includes('community_purge_image'),'quota retained when storage deletion fails');
console.log('PASS: cleanup deletes storage before releasing reservations and retains quota on failure');
