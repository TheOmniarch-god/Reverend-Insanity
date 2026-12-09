// Profile images accompany visible public content; hidden content is excluded.
export async function addAvatars(client,kind,items,live){
 for(let i=0;i<items.length;i+=25){
  const batch=items.slice(i,i+25);try{
   const result=await client.rpc('community_content_avatars',{p_kind:kind,p_ids:batch.map(x=>x.id)});
   if(!live()||result.error||!Array.isArray(result.data))continue;
   const byId=new Map(batch.map(x=>[x.id,x.element]));
   for(const row of result.data){const target=byId.get(row.content_id);if(!target||typeof row.image!=='string'||row.image.length>87384||!/^[A-Za-z0-9+/]+={0,2}$/.test(row.image))continue;target.style.backgroundImage='url("data:image/webp;base64,'+row.image+'")';target.textContent='';}
  }catch{/* Keep the fallback initials. */}
 }
}
