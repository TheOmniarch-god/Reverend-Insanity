// Suggestions are private to the author and moderators; acceptance does not publish an edit.
export function initSuggestions(client){
 let generation=0;
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const btn=(label,fn)=>{const b=node('button',label,'live-community-button');b.type='button';b.addEventListener('click',fn);return b};
 async function mount(){
  const n=++generation,match=location.pathname.match(/^\/wiki\/([a-z0-9-]{1,160})\/?$/),article=document.getElementById('wiki-article');
  if(!match||!article||!window.OMNIARCH_ARTICLES?.[match[1]])return;
  article.querySelectorAll('.live-suggestions').forEach(x=>x.remove());
  const path='/wiki/'+match[1]+'/',box=node('section',undefined,'live-suggestions live-community');
  article.append(box);const live=()=>n===generation&&box.isConnected;
  try{
   const [status,session]=await Promise.all([client.rpc('community_suggestions_status'),client.auth.getSession()]);
   if(!live())return;if(status.error||session.error||status.data!==true){box.remove();return}
   const disclosure=node('details'),summary=node('summary','Suggest an edit');disclosure.append(summary,node('p','Send a correction and source for private review. An accepted suggestion does not automatically change the article.','live-community-muted'));box.append(disclosure);
   if(!session.data.session?.user){const link=node('a','Sign in or create an account','live-community-button');link.href='/wiki/account/';disclosure.append(link);return}
   const form=node('form',undefined,'live-community-form'),fields=[];
   for(const [label,max,tag] of [['Section',100,'input'],['What should change?',3000,'textarea'],['Source or explanation',1500,'textarea']]){const l=node('label',label),input=node(tag);input.maxLength=max;input.required=true;l.append(input);form.append(l);fields.push(input)}
   const submit=node('button','Send suggestion','live-community-button'),info=node('p','','live-community-status');submit.type='submit';info.setAttribute('role','status');form.append(submit,info);disclosure.append(form);
   form.addEventListener('submit',async e=>{e.preventDefault();const values=fields.map(x=>x.value.trim());if(values.some(x=>!x))return;submit.disabled=true;info.textContent='Sending…';try{const result=await client.rpc('community_suggest_edit',{p_path:path,p_section:values[0],p_proposal:values[1],p_source:values[2]});if(result.error)throw result.error;if(live()){form.reset();info.textContent='Sent privately for review. You can follow its status in Contributions.';window.dispatchEvent(new Event('community-inbox-changed'))}}catch{if(live())info.textContent='Could not send. Suggestions may be paused or a rate limit may apply.'}finally{if(live())submit.disabled=false}});
   const [review,history]=await Promise.all([client.rpc('community_review_suggestions'),client.rpc('community_review_suggestion_history')]);if(!live()||review.error)return;
   const queue=node('details',undefined,'live-community-moderation');queue.append(node('summary','Private edit review queue'));const list=node('div'),past=node('details'),pastList=node('div'),message=node('p','','live-community-status');past.append(node('summary','Recent decisions'),pastList);queue.append(node('p','Accepted means reviewed, not necessarily published. An editor must still make and publish the change. Decisions are visible to the moderation team.','live-community-muted'),list,past,message);box.append(queue);
   function showHistory(rows){pastList.replaceChildren();if(!rows.length)pastList.append(node('p','No recent decisions.','live-community-muted'));for(const row of rows){const card=node('article',undefined,'live-community-comment');card.append(node('strong',(row.status==='accepted'?'Accepted · edit may still be needed':'Declined')+' — '+row.path+' · '+row.section),node('p',row.proposal,'live-community-body'),node('p','Source: '+row.source,'live-community-body'));if(row.reviewed_at)card.append(node('p','Reviewed '+new Date(row.reviewed_at).toLocaleString(),'live-community-muted'));pastList.append(card)}}
   function show(rows){list.replaceChildren();if(!rows.length)list.append(node('p','No pending suggestions.','live-community-muted'));for(const row of rows){const card=node('article',undefined,'live-community-comment');card.append(node('strong','Pending — '+row.path+' · '+row.section),node('p',row.proposal,'live-community-body'),node('p','Source: '+row.source,'live-community-body'));for(const decision of ['accepted','declined']){const control=btn(decision==='accepted'?'Accept':'Decline',async()=>{control.disabled=true;message.textContent='Saving…';try{const r=await client.rpc('community_review_suggestion',{p_id:row.id,p_status:decision});if(r.error)throw r.error;const [refreshed,decisions]=await Promise.all([client.rpc('community_review_suggestions'),client.rpc('community_review_suggestion_history')]);if(refreshed.error)throw refreshed.error;if(live()){show(refreshed.data||[]);if(!decisions.error)showHistory(decisions.data||[]);message.textContent='Decision saved.'}}catch{if(live()){message.textContent='Could not save decision.';control.disabled=false}}});card.append(control)}list.append(card)}}show(review.data||[]);if(history.error)pastList.append(node('p','Recent decisions are temporarily unavailable.','live-community-status'));else showHistory(history.data||[]);
  }catch{if(live())box.remove()}
 }
 window.addEventListener('route',()=>setTimeout(mount,0));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(mount,0));else setTimeout(mount,0);
}
