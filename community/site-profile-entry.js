// A single account menu backed by the same Supabase client as the discussions.
export function initProfile(client){
 const trigger=document.getElementById('rail-profile'),panel=document.getElementById('profile-panel');
 if(!trigger||!panel)return;
 const heading=document.getElementById('profile-name'),description=document.getElementById('profile-description'),avatar=document.getElementById('profile-avatar'),action=document.getElementById('profile-auth'),status=document.getElementById('profile-status');
 const memberLinks=document.getElementById('profile-member-links'),editForm=document.getElementById('profile-edit-form'),nameInput=document.getElementById('profile-display-name'),editStatus=document.getElementById('profile-edit-status');
 const sandbox=document.getElementById('profile-sandbox'),draft=document.getElementById('profile-sandbox-text'),draftForm=document.getElementById('profile-sandbox-form'),draftStatus=document.getElementById('profile-sandbox-status'),watch=document.getElementById('profile-watchlist'),watchItems=document.getElementById('profile-watch-items'),watchStatus=document.getElementById('profile-watch-status'),watchCurrent=document.getElementById('profile-watch-current');
 const notifications=document.getElementById('profile-notifications'),notificationItems=document.getElementById('profile-notification-items'),notificationStatus=document.getElementById('profile-notification-status');
 const contributions=document.getElementById('profile-contributions'),contributionItems=document.getElementById('profile-contribution-items'),contributionStatus=document.getElementById('profile-contribution-status');
 let user=null,ready=false,draftRevision=0,toolGeneration=0,draftLoaded=false;
 function show(session){
  const next=session?.user||null,accountChanged=user?.id!==next?.id;user=next;ready=true;action.disabled=false;status.textContent='';
  memberLinks.hidden=!user;if(accountChanged){toolGeneration++;editForm.parentElement.open=false;editStatus.textContent='';sandbox.open=false;watch.open=false;contributions.open=false;notifications.open=false;notificationItems.replaceChildren();notificationStatus.textContent='';contributionItems.replaceChildren();contributionStatus.textContent='';draftLoaded=false;draft.value='';draft.disabled=true;draftForm.querySelector('button').disabled=true;watchItems.replaceChildren();watchStatus.textContent='';watchCurrent.disabled=true}
  if(user){const raw=user.user_metadata?.display_name||user.user_metadata?.full_name||user.user_metadata?.name;nameInput.value=typeof raw==='string'?raw.slice(0,80):'';heading.textContent=typeof raw==='string'&&raw.trim()?raw.trim().slice(0,80):'Signed in';description.textContent='Your Google account is connected.';action.textContent='Sign out';}
  else{heading.textContent='Welcome, reader';description.textContent='Sign in to access your account tools.';action.textContent='Continue with Google';}
  avatar.textContent=user?Array.from(heading.textContent.trim())[0]?.toUpperCase()||'G':'G';
 }
 // Remember the page the reader came from for the watchlist shortcut.
 let previousPath=null;try{previousPath=sessionStorage.getItem('account-previous-page')}catch{}
 if(!/^\/wiki\/(?!account\/)[a-z0-9-]{1,160}\/$/.test(previousPath||''))previousPath=null;
 trigger.addEventListener('click',()=>{const path=location.pathname;if(/^\/wiki\/[a-z0-9-]{1,160}\/?$/.test(path)&&!/^\/wiki\/account\/?$/.test(path)){previousPath=path.replace(/\/?$/,'/');try{sessionStorage.setItem('account-previous-page',previousPath)}catch{}};});
 document.getElementById('profile-preferences').addEventListener('click',event=>{event.stopPropagation();document.getElementById('rail-gear').click()});
 editForm.addEventListener('submit',async event=>{
  event.preventDefault();const name=nameInput.value.trim();if(!user||!name)return;
  const accountId=user.id,save=editForm.querySelector('button');save.disabled=true;editStatus.textContent='Saving…';
  try{const result=await client.auth.updateUser({data:{display_name:name}});if(result.error)throw result.error;
   if(!user||user.id!==accountId)return;user=result.data.user||user;heading.textContent=name;avatar.textContent=Array.from(name)[0].toUpperCase();editStatus.textContent='Name saved.';
  }catch{editStatus.textContent='Could not save your name. Please try again.'}finally{save.disabled=false}
 });
 sandbox.addEventListener('toggle',async()=>{
  if(!sandbox.open||!user||draftLoaded)return;const generation=++toolGeneration;draft.disabled=true;draftForm.querySelector('button').disabled=true;draftStatus.textContent='Loading draft…';
  try{const result=await client.rpc('community_sandbox_get');if(result.error)throw result.error;if(generation!==toolGeneration||!user)return;
   draft.value=result.data?.[0]?.body||'';draftRevision=result.data?.[0]?.revision||0;draftLoaded=true;draft.disabled=false;draftForm.querySelector('button').disabled=false;draftStatus.textContent='';
  }catch{if(generation===toolGeneration)draftStatus.textContent='Draft unavailable. Please try again later.'}
 });
 draftForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!user||draft.disabled)return;const accountId=user.id,text=draft.value,save=draftForm.querySelector('button');save.disabled=true;draftStatus.textContent='Saving…';
  try{const result=await client.rpc('community_sandbox_save',{p_body:text,p_revision:draftRevision});if(result.error)throw result.error;if(!user||user.id!==accountId)return;draftRevision=result.data;draftStatus.textContent=draft.value===text?'Draft saved.':'Saved earlier text; save again for your latest changes.'}
  catch{if(user&&user.id===accountId)draftStatus.textContent='Could not save. If another device changed this draft, copy your text before reloading this page.'}
  finally{if(user&&user.id===accountId)save.disabled=false}
 });
 function currentPath(){const match=location.pathname.match(/^\/wiki\/([a-z0-9-]{1,160})\/?$/);return match&&match[1]!=='account'?'/wiki/'+match[1]+'/':previousPath}
 async function loadWatch(){
  if(!user)return;const id=user.id;watchCurrent.disabled=true;watchStatus.textContent='Loading watchlist…';
  try{const result=await client.rpc('community_watchlist_get');if(result.error)throw result.error;if(!user||user.id!==id)return;
   watchItems.replaceChildren();const rows=result.data||[],path=currentPath();watchCurrent.disabled=!path;watchCurrent.textContent=rows.some(row=>row.path===path)?'Remove previous page':'Save previous page';watchCurrent.dataset.watching=String(rows.some(row=>row.path===path));
   if(!rows.length)watchItems.textContent='No saved pages yet.';
   for(const row of rows){if(!/^\/wiki\/[a-z0-9-]{1,160}\/$/.test(row.path))continue;const line=document.createElement('div'),link=document.createElement('a'),remove=document.createElement('button');link.href=row.path;link.textContent=row.path.split('/')[2].replace(/-/g,' ');remove.type='button';remove.textContent='Remove';remove.addEventListener('click',()=>setWatch(row.path,false));line.append(link,remove);watchItems.append(line)}
   watchStatus.textContent='';
  }catch{if(user&&user.id===id)watchStatus.textContent='Watchlist unavailable. Please try again later.'}
 }
 async function setWatch(path,value){if(!user||!path)return;const id=user.id;watchCurrent.disabled=true;watchStatus.textContent='Saving…';try{const result=await client.rpc('community_watchlist_set',{p_path:path,p_watch:value});if(result.error)throw result.error;if(user&&user.id===id)await loadWatch()}catch{if(user&&user.id===id){watchStatus.textContent='Could not save. The watchlist holds up to 200 pages.';watchCurrent.disabled=false}}}
 watch.addEventListener('toggle',()=>{if(watch.open)loadWatch()});
 watchCurrent.addEventListener('click',()=>setWatch(currentPath(),watchCurrent.dataset.watching!=='true'));
 window.addEventListener('route',()=>{if(watch.open&&user)loadWatch()});
 async function loadNotifications(){
  if(!user)return;const id=user.id;notificationStatus.textContent='Loading…';
  try{const result=await client.rpc('community_my_notifications');if(result.error)throw result.error;if(!user||user.id!==id)return;notificationItems.replaceChildren();
   if(!result.data?.length)notificationItems.textContent='No notifications yet.';
   for(const row of result.data||[]){const item=document.createElement('div'),text=document.createElement('p');text.textContent=(row.read_at?'':'New · ')+'Your suggestion for '+row.path+' ('+row.section+') was '+row.status+'.';item.append(text);if(!row.read_at){const mark=document.createElement('button');mark.type='button';mark.textContent='Mark read';mark.addEventListener('click',async()=>{mark.disabled=true;try{const r=await client.rpc('community_notification_read',{p_id:row.id});if(r.error)throw r.error;if(user&&user.id===id)await loadNotifications()}catch{if(user&&user.id===id){notificationStatus.textContent='Could not update notification.';mark.disabled=false}}});item.append(mark)}notificationItems.append(item)}notificationStatus.textContent='';
  }catch{if(user&&user.id===id)notificationStatus.textContent='Notifications unavailable. Please try again later.'}
 }
 notifications.addEventListener('toggle',()=>{if(notifications.open)loadNotifications()});
 contributions.addEventListener('toggle',async()=>{
  if(!contributions.open||!user)return;const id=user.id;contributionStatus.textContent='Loading…';
  try{const result=await client.rpc('community_my_suggestions');if(result.error)throw result.error;if(!user||user.id!==id)return;contributionItems.replaceChildren();
   if(!result.data?.length)contributionItems.textContent='No edit suggestions yet.';
   for(const row of result.data||[]){const item=document.createElement('div'),title=document.createElement('strong'),text=document.createElement('p');title.textContent=row.path+' · '+row.status;text.textContent=row.section+': '+row.proposal;item.append(title,text);contributionItems.append(item)}
   contributionStatus.textContent='';
  }catch{if(user&&user.id===id)contributionStatus.textContent='Contributions unavailable. Please try again later.'}
 });
 action.addEventListener('click',async()=>{
  if(!ready)return;action.disabled=true;status.textContent=user?'Signing out…':'Opening Google sign-in…';
  try{
   if(user){const result=await client.auth.signOut();if(result.error)throw result.error;show(null);window.dispatchEvent(new Event('route'));}
   else{
    // The root page is not on the OAuth callback allow-list; start there by
    // returning to Discussion Center. Wiki pages return to the current article.
    const path=/^\/wiki\/[a-z0-9-]+\/?$/i.test(location.pathname)?location.pathname:'/wiki/discussion-center/';
    const redirectTo=location.origin+path;
    const result=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});if(result.error)throw result.error;
   }
  }catch{status.textContent=user?'Could not sign out. Please try again.':'Sign-in is unavailable right now. Please try again.';action.disabled=false}
 });
 client.auth.getSession().then(result=>{if(result.error)throw result.error;show(result.data.session)}).catch(()=>{heading.textContent='Account unavailable';description.textContent='Please try again later.';status.textContent='Could not check your sign-in.';action.disabled=true});
 if(typeof client.auth.onAuthStateChange==='function')client.auth.onAuthStateChange((_event,session)=>show(session));
}
