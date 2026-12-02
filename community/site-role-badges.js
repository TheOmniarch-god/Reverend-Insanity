// Only the server decides roles; failed lookups leave content unbadged.
export async function addRoleBadges(client,kind,cards,live){
 if(!cards.length)return;
 try{
  const result=await client.rpc('community_content_badges',{p_kind:kind,p_ids:cards.map(x=>x.id)});
  if(!live()||result.error||!Array.isArray(result.data))return;
  const badges=new Map(result.data.filter(x=>x.badge==='admin'||x.badge==='moderator').map(x=>[x.content_id,x.badge]));
  for(const {id,element} of cards){const role=badges.get(id);if(!role)continue;const badge=document.createElement('span');badge.className='live-community-role';badge.textContent=role==='admin'?'Admin':'Moderator';element.append(' ',badge)}
 }catch{/* unavailable badges must not block reading */}
}
