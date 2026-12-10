// Production client under construction. No network access unless configured with a public key.
import {createClient} from '@supabase/supabase-js';
import {initForum} from './site-discussions-entry.js';
import {initProfile} from './site-profile-entry.js';
import {initSuggestions} from './site-suggestions-entry.js';
import manifest from './page-identities.json';
import {addRoleBadges} from './site-role-badges.js';
import {addAvatars} from './site-avatars.js';
import {renderCitations,citationControl} from './site-citations.js';
import {confirmDialog} from './site-dialog.js';
import {draftStore} from './site-drafts.js';
const config=window.OMNIARCH_COMMUNITY_CONFIG;
const pages=Object.fromEntries(manifest.pages.flatMap(page=>[page.canonicalPath,...page.aliases].map(path=>[path.slice(6,-1),page.id])));
if(config && config.enabled===true && config.projectUrl==='https://tvnbntywyqhudtxqzwke.supabase.co' && typeof config.publishableKey==='string' && config.publishableKey.startsWith('sb_publishable_')){
 const client=createClient(config.projectUrl,config.publishableKey);
 if(!document.getElementById('reader-comments')){initForum(client);initProfile(client);initSuggestions(client);}else if(!window.OMNIARCH_ARTICLES){window.OMNIARCH_ARTICLES=Object.fromEntries(manifest.pages.map(p=>{const slug=p.canonicalPath.slice(6,-1);return [slug,{t:slug.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}]}));}
 let generation=0;
 const el=(tag,text,className)=>{let node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node};
 const button=(text,action)=>{const b=el('button',text,'live-community-button');b.type='button';b.addEventListener('click',action);return b};
 async function setupModerator(section,live){
  try{
   const check=await client.rpc('community_moderator_reports');if(!live()||check.error)return;
   const box=el('details',undefined,'live-community-moderation');box.append(el('summary','Private moderation queue'));
   const list=el('div'),status=el('p','','live-community-status');status.setAttribute('role','status');box.append(list,status);section.append(box);
   const show=(rows)=>{
    list.replaceChildren();if(!rows.length){list.append(el('p','No reports.','live-community-muted'));return}
    for(const report of rows){
     const card=el('article',undefined,'live-community-comment');
     card.append(el('strong',report.status==='resolved'?'Resolved report':'Open report'),el('p','Article: '+report.page_id),el('p','Reason: '+report.reason));
     const detail=el('details');detail.append(el('summary',report.spoiler?'Reported comment · spoiler':'View reported comment'),el('p',report.display_name+': '+report.body,'live-community-body'));card.append(detail);
     card.append(el('p','Comment: '+report.visibility,'live-community-muted'));
     const moderate=button(report.visibility==='hidden'?'Restore comment':'Hide comment',()=>act('community_moderate_comment',{p_comment_id:report.comment_id,p_visibility:report.visibility==='hidden'?'visible':'hidden'},moderate));
     if(report.visibility==='visible'||report.visibility==='hidden')card.append(moderate);
     if(report.status==='open'){const resolve=button('Resolve report',()=>act('community_resolve_report',{p_report_id:report.id},resolve));card.append(resolve)}
     list.append(card);
    }
   };
   async function act(fn,args,control){control.disabled=true;status.textContent='Saving…';try{const result=await client.rpc(fn,args);if(result.error)throw result.error;const refreshed=await client.rpc('community_moderator_reports');if(refreshed.error)throw refreshed.error;if(live()){status.textContent='Saved.';show(refreshed.data||[])}}catch{if(live()){status.textContent='Could not save. Please try again.';control.disabled=false}}}
   show(check.data||[]);
  }catch{/* Non-moderators and unavailable moderation receive no private queue. */}
 }
 async function mount(){
  const n=++generation,match=location.pathname.match(/^\/wiki\/([^/]+)\/?$/),reader=document.getElementById('reader-comments'),slug=reader?.dataset.wikiSlug||(match&&match[1]),id=slug&&pages[slug],article=reader||document.querySelector('#wiki-article');
  if(!article)return;
  article.querySelectorAll('.live-community:not(.live-suggestions)').forEach(node=>node.remove());
  // Category pages are navigation directories, not informational articles.
  if(!id||(!reader&&(slug.startsWith('category-')||window.OMNIARCH_ARTICLES?.[slug]?.k==='Category')))return;
  const section=el('section',undefined,'live-community');section.setAttribute('aria-label','Comments');
  section.append(el('h2','Comments'),el('p','Loading comments…','live-community-status'));article.append(section);
  const live=()=>n===generation&&section.isConnected;
  try{
   const page=await client.from('community_pages').select('id').eq('id',id).maybeSingle();
   if(!live())return;if(page.error)throw page.error;if(!page.data){section.replaceChildren(el('h2','Comments'),el('p','Comments are not available for this page yet.','live-community-status'));return}
   const [result,status,session]=await Promise.all([
     client.from('community_comments').select('id,parent_id,display_name,body,spoiler,created_at').eq('page_id',id).order('created_at',{ascending:true}).order('id',{ascending:true}).limit(100),
     client.rpc('community_write_status'),client.auth.getSession()
   ]);
   if(!live())return;if(result.error||status.error||session.error)throw Error('unavailable');
   const user=session.data.session?.user;section.replaceChildren();section.append(el('h2','Comments'));
   if(!result.data.length)section.append(el('p','No comments yet. Start the conversation.','live-community-empty'));
   let replyTarget=null,replyInfo=null,bodyField=null,cancelReply=null,switchDraft=()=>{};
   const roots=result.data.filter(item=>!item.parent_id), ordered=roots.flatMap(root=>[root,...result.data.filter(item=>item.parent_id===root.id)]);
   let owned=new Set();if(user&&ordered.length){try{const mine=await client.rpc('community_my_comment_ids',{p_ids:ordered.map(c=>c.id)});if(!live())return;if(!mine.error&&Array.isArray(mine.data))owned=new Set(mine.data)}catch{/* Ownership controls are optional when unavailable. */}}
   const badgeCards=[],avatarCards=[],commentList=el('div',undefined,'live-community-list');section.append(commentList);
   for(const comment of ordered){
    const card=el('article',undefined,'live-community-comment'+(comment.parent_id?' live-community-reply':'')),head=el('div',undefined,'live-comment-header'),avatar=el('span',Array.from((comment.display_name||'?').trim())[0]?.toUpperCase()||'?', 'live-comment-avatar'),name=el('strong',comment.display_name);avatar.setAttribute('aria-hidden','true');head.append(avatar,name);const date=new Date(comment.created_at);if(comment.created_at&&!Number.isNaN(date.getTime())){const time=el('time',date.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}),'live-comment-date');time.dateTime=date.toISOString();head.append(time)}card.append(head);badgeCards.push({id:comment.id,element:name});avatarCards.push({id:comment.id,element:avatar});
    const content=el('p',undefined,'live-community-body');renderCitations(content,comment.body);
    if(comment.spoiler){let d=el('details');d.append(el('summary','Spoiler · reveal comment'),content);card.append(d)}else card.append(content);
    const actions=el('div',undefined,'live-comment-actions');if(user && status.data===true && !comment.parent_id)actions.append(button('Reply',()=>{switchDraft(comment.id);replyInfo.textContent='Replying to '+comment.display_name;cancelReply.hidden=false;bodyField.focus()}));
    if(owned.has(comment.id)){
     const edit=button('Edit',()=>{if(card.querySelector('.live-comment-edit'))return;const form=el('form',undefined,'live-community-form live-comment-edit'),label=el('label','Edit your comment'),field=el('textarea'),sp=el('label',' Mark as a spoiler','live-community-check'),check=el('input'),save=el('button','Save changes','live-community-button'),cancel=button('Cancel',()=>form.remove()),message=el('p','','live-community-status');field.value=comment.body;field.maxLength=2000;field.required=true;check.type='checkbox';check.checked=comment.spoiler;label.append(field);sp.prepend(check);save.type='submit';message.setAttribute('role','status');form.append(label,sp,save,cancel,message);card.append(form);field.focus();form.onsubmit=async e=>{e.preventDefault();if(!field.value.trim())return;save.disabled=true;try{const r=await client.rpc('community_edit_my_comment',{p_id:comment.id,p_body:field.value.trim(),p_spoiler:check.checked});if(r.error)throw r.error;if(live())mount()}catch{message.textContent='Could not save your changes. Please try again.';save.disabled=false}}}),remove=button('Delete',async()=>{if(!await confirmDialog({title:'Delete comment?',description:'This comment will be removed and its replies will no longer be visible. This cannot be undone.',trigger:remove,confirmLabel:'Delete comment'})||!live())return;remove.disabled=true;try{const r=await client.rpc('community_delete_my_comment',{p_id:comment.id});if(r.error)throw r.error;if(live())mount()}catch{remove.disabled=false;remove.textContent='Could not delete. Try again';}});actions.append(edit,remove);
    }
    if(user && status.data===true){let report=button('Report',()=>{
      if(card.querySelector('form'))return;
      const form=el('form');const label=el('label','Why are you reporting this comment?');const input=el('textarea');input.maxLength=1000;input.required=true;label.append(input);const submit=el('button','Send report','live-community-button');submit.type='submit';const info=el('p','','live-community-status');info.setAttribute('role','status');form.append(label,submit,info);card.append(form);
      form.addEventListener('submit',async e=>{e.preventDefault();if(!input.value.trim())return;submit.disabled=true;try{const response=await client.rpc('community_report_comment',{p_comment_id:comment.id,p_reason:input.value.trim()});if(response.error)throw response.error;form.replaceChildren(el('p','Report sent privately to the moderators.'))}catch{info.textContent='Could not send the report. Please try again later.';submit.disabled=false}});
    });actions.append(report)}
    if(actions.childNodes.length)card.append(actions);commentList.append(card);
   }
   addRoleBadges(client,'comment',badgeCards,live);addAvatars(client,'comment',avatarCards,live);
   // Your own saved image can be previewed on your comments without making it public.
   if(user&&owned.size){try{const ownAvatar=await client.rpc('community_avatar_get');if(live()&&!ownAvatar.error&&typeof ownAvatar.data==='string'&&ownAvatar.data.length<=87384&&/^[A-Za-z0-9+/]+={0,2}$/.test(ownAvatar.data)){for(const item of avatarCards)if(owned.has(item.id)){item.element.style.backgroundImage='url("data:image/webp;base64,'+ownAvatar.data+'")';item.element.textContent=''}}}catch{/* Keep initials when the private avatar is unavailable. */}}
   if(result.data.length===100)section.append(el('p','Showing the first 100 comments.','live-community-muted'));
   if(user) setupModerator(section,live);
   if(status.data!==true){section.append(el('p','Posting is currently unavailable.','live-community-muted'));return}
   if(!user){const prompt=el('div',undefined,'live-community-signin');prompt.append(el('p','Join the conversation','live-community-signin-title'),el('p','Sign in to leave a comment or reply.','live-community-muted'));const link=el('a','Sign in or create an account','live-community-button');link.href='/wiki/account/';prompt.append(link);section.append(prompt);return}
   const profileName=(user.user_metadata?.display_name||user.user_metadata?.full_name||user.user_metadata?.name||'').trim().slice(0,80);
   if(!profileName){const notice=el('p','Choose a profile name before commenting. ','live-community-muted'),link=el('a','Open profile settings');link.href='/wiki/account/';notice.append(link);section.append(notice);return}
   section.append(el('p','Your email is never shown with your comment.','live-community-muted'));
   const form=el('form',undefined,'live-community-form'),nameLabel=el('label','Display name'),name=el('input'),bodyLabel=el('label','Your comment'),body=el('textarea'),spoilerLabel=el('label',' Mark as a spoiler','live-community-check'),spoiler=el('input'),submit=el('button','Post comment','live-community-button'),info=el('p','','live-community-status');
   name.value=profileName;name.maxLength=80;name.required=true;body.maxLength=2000;body.required=true;bodyField=body;replyInfo=el('p','','live-community-status');replyInfo.setAttribute('role','status');cancelReply=button('Cancel reply',()=>{switchDraft(null);replyInfo.textContent='';cancelReply.hidden=true;body.focus()});cancelReply.hidden=true;spoiler.type='checkbox';submit.type='submit';info.setAttribute('role','status');nameLabel.append(name);bodyLabel.append(body);spoilerLabel.prepend(spoiler);name.placeholder='How should we call you?';body.placeholder='Add to the conversation…';form.append(el('h3','Write a comment'),el('p','Posting as '+profileName,'live-community-muted'),replyInfo,cancelReply,bodyLabel,citationControl(body),spoilerLabel,submit,info);section.append(form);
   const draftNotice=el('p','','live-community-muted'),discard=button('Discard draft',()=>{draftStore(user.id,'comment:'+id+':'+(replyTarget||'root')).clear();body.value='';spoiler.checked=false;draftNotice.textContent='';discard.hidden=true});discard.hidden=true;form.insertBefore(draftNotice,submit);form.insertBefore(discard,submit);
   const currentDraft=()=>draftStore(user.id,'comment:'+id+':'+(replyTarget||'root'));
   function saveDraft(){const saved=currentDraft().save({body:body.value,spoiler:spoiler.checked});draftNotice.textContent=saved?'Draft saved on this device.':'';discard.hidden=!saved}
   function restoreDraft(){const data=currentDraft().read();body.value=typeof data?.body==='string'?data.body:'';spoiler.checked=!!data?.spoiler;draftNotice.textContent=data?'Draft saved on this device.':'';discard.hidden=!data}
   switchDraft=target=>{saveDraft();replyTarget=target;restoreDraft()};body.addEventListener('input',saveDraft);spoiler.addEventListener('change',saveDraft);restoreDraft();
   form.addEventListener('submit',async e=>{e.preventDefault();if(!name.value.trim()||!body.value.trim())return;submit.disabled=true;info.textContent='Posting…';const submittedTarget=replyTarget,submittedDraft=currentDraft();try{const args={p_display_name:name.value.trim(),p_body:body.value.trim(),p_spoiler:spoiler.checked};const r=submittedTarget?await client.rpc('community_post_reply',{p_parent_id:submittedTarget,...args}):await client.rpc('community_post_comment',{p_page_id:id,...args});if(r.error)throw r.error;submittedDraft.clear();if(live())mount()}catch{if(live()){info.textContent='Could not post. Posting may be paused or a rate limit may apply; please try again later.';submit.disabled=false}}});
  }catch{if(live()){section.replaceChildren(el('h2','Comments'),el('p','Comments are temporarily unavailable. The page is still available to read.','live-community-status'))}}
 }
 window.addEventListener('route',()=>setTimeout(mount,0));
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(mount,0));else setTimeout(mount,0);
}
