// Account page and compact sidebar card, backed by the same Supabase client as discussions.
export function initProfile(client){
 const trigger=document.getElementById('rail-profile'),panel=document.getElementById('profile-panel');
 if(!trigger||!panel)return;
 const heading=document.getElementById('profile-name'),description=document.getElementById('profile-description'),avatar=document.getElementById('profile-avatar'),action=document.getElementById('profile-auth'),status=document.getElementById('profile-status');
 const memberLinks=document.getElementById('profile-member-links'),signupInfo=document.getElementById('profile-signup-info'),editForm=document.getElementById('profile-edit-form'),nameInput=document.getElementById('profile-display-name'),editStatus=document.getElementById('profile-edit-status');
 const sandbox=document.getElementById('profile-sandbox'),draft=document.getElementById('profile-sandbox-text'),draftForm=document.getElementById('profile-sandbox-form'),draftStatus=document.getElementById('profile-sandbox-status'),watch=document.getElementById('profile-watchlist'),watchItems=document.getElementById('profile-watch-items'),watchStatus=document.getElementById('profile-watch-status'),watchCurrent=document.getElementById('profile-watch-current');
 const popup=document.getElementById('account-notifications-popup'),popupToggle=document.getElementById('account-notifications-toggle'),popupClose=document.getElementById('account-notifications-close'),popupItems=document.getElementById('account-notifications-items'),popupStatus=document.getElementById('account-notifications-status');
 const railBadge=document.getElementById('profile-unread-badge'),rowBadge=document.getElementById('account-unread-badge'),markAll=document.getElementById('notifications-read-all');
 const notifications=document.getElementById('profile-notifications'),notificationItems=document.getElementById('profile-notification-items'),notificationStatus=document.getElementById('profile-notification-status');
 const contributions=document.getElementById('profile-contributions'),contributionItems=document.getElementById('profile-contribution-items'),contributionStatus=document.getElementById('profile-contribution-status');
 let user=null,ready=false,draftRevision=0,toolGeneration=0,draftLoaded=false,recoveryActive=false,emailMode='signin',emailBusy=false;
 let recoveryRequested=new URLSearchParams(location.search).get('recovery')==='1'||new URLSearchParams(location.hash.slice(1)).get('type')==='recovery';
 const recoveryLinkError=new URLSearchParams(location.hash.slice(1)).get('error');
 const recoveryKey='gzr-password-recovery';
 function clearRecovery(){try{sessionStorage.removeItem(recoveryKey)}catch{}}
 function rememberRecovery(id){try{sessionStorage.setItem(recoveryKey,JSON.stringify({id,time:Date.now()}))}catch{}}
 function storedRecovery(id){try{const value=JSON.parse(sessionStorage.getItem(recoveryKey)||'null');return !!value&&value.id===id&&Date.now()-value.time<3600000&&Date.now()>=value.time}catch{return false}}
 const emailSection=document.getElementById('profile-email-auth'),emailForm=document.getElementById('profile-email-form'),emailInput=document.getElementById('profile-email'),emailPassword=document.getElementById('profile-email-password'),emailPasswordFields=document.getElementById('profile-email-password-fields'),emailHelp=document.getElementById('profile-email-password-help'),emailSubmit=document.getElementById('profile-email-submit'),emailStatus=document.getElementById('profile-email-status');
 const signupFields=document.getElementById('profile-signup-fields'),signupName=document.getElementById('profile-signup-display'),signupFirst=document.getElementById('profile-signup-first'),signupAgreement=document.getElementById('profile-signup-agreement'),signupTerms=document.getElementById('profile-signup-terms');
 const usernameLabel=document.getElementById('profile-username-label'),usernameSetup=document.getElementById('profile-username-setup'),usernameForm=document.getElementById('profile-username-form'),usernameInput=document.getElementById('profile-setup-username'),setupName=document.getElementById('profile-setup-name'),usernameStatus=document.getElementById('profile-username-status');
 let usernameGeneration=0,ownUsername=null;
 const usernameFormat='Use 3–24 letters, numbers, underscores (_) or periods (.). No spaces; start with a letter, number or underscore.';
 for(const field of [signupFirst,usernameInput]){field.addEventListener('input',()=>field.setCustomValidity(''));field.addEventListener('invalid',()=>{field.setCustomValidity('');if(field.validity.patternMismatch||field.validity.tooShort)field.setCustomValidity(usernameFormat)})}
 const recoverySection=document.getElementById('profile-password-recovery'),recoveryForm=document.getElementById('profile-recovery-form'),newPassword=document.getElementById('profile-new-password'),recoverySubmit=document.getElementById('profile-recovery-submit'),recoveryStatus=document.getElementById('profile-recovery-status');
 const quick=document.getElementById('account-quick'),quickName=document.getElementById('account-quick-name'),quickStatus=document.getElementById('account-quick-status'),quickAvatar=document.getElementById('account-quick-avatar'),imageInput=document.getElementById('profile-image'),removeImage=document.getElementById('profile-image-remove');
 const avatarPublic=document.getElementById('profile-avatar-public');
 const editShortcut=document.getElementById('profile-open-edit'),editDetails=document.getElementById('profile-edit'),preview=document.getElementById('profile-image-preview'),saveProfile=document.getElementById('profile-save');
 let avatarGeneration=0,previewGeneration=0,savedAvatar=null,pendingAvatar=null;
 function previewAvatar(encoded){const valid=typeof encoded==='string'&&encoded.length<=87384&&/^[A-Za-z0-9+/]+={0,2}$/.test(encoded);preview.style.backgroundImage=valid?'url("data:image/webp;base64,'+encoded+'")':'';preview.textContent=valid?'':(Array.from((nameInput.value||heading.textContent).trim())[0]?.toUpperCase()||'G');}
 function resetPreview(){previewGeneration++;pendingAvatar=null;imageInput.value='';previewAvatar(savedAvatar);}
 function paintAvatar(encoded){
  const valid=typeof encoded==='string'&&encoded.length<=87384&&/^[A-Za-z0-9+/]+={0,2}$/.test(encoded);
  const url=valid?'url("data:image/webp;base64,'+encoded+'")':'';
  avatar.style.backgroundImage=url;quickAvatar.style.backgroundImage=url;
  panel.style.setProperty('--account-cover',url||'none');
  panel.querySelector('.profile-panel-intro').style.setProperty('--account-cover',url||'none');
  const letter=user?Array.from(heading.textContent.trim())[0]?.toUpperCase()||'G':'G';
  avatar.textContent=valid?'':letter;quickAvatar.textContent=valid?'':letter;
 }
 async function refreshAvatar(){
  const generation=++avatarGeneration,id=user?.id;paintAvatar(null);if(!id)return;
  try{const r=await client.rpc('community_avatar_get');if(r.error)throw r.error;if(generation===avatarGeneration&&user?.id===id){savedAvatar=r.data;paintAvatar(savedAvatar);if(!pendingAvatar)previewAvatar(savedAvatar);removeImage.disabled=!savedAvatar;const visibility=await client.rpc('community_avatar_visibility_get');if(!visibility.error&&generation===avatarGeneration&&user?.id===id)avatarPublic.checked=visibility.data===true}}catch{if(generation===avatarGeneration&&user?.id===id)editStatus.textContent='Profile image could not be loaded.'}
 }
 async function prepareAvatar(file){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size===0||file.size>5*1024*1024)throw Error('Choose a JPG, PNG or WebP image under 5 MB.');
  const bitmap=await createImageBitmap(file);try{
   if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>20000000)throw Error('Image dimensions are too large.');
   const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image processing is unavailable.');
   const side=Math.min(bitmap.width,bitmap.height);ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,256,256);
   // Reduce quality if needed to meet the hard database limit; never upload the original.
   let blob=null;
   for(const quality of [.8,.65,.5,.35,.2]){blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));if(!blob||blob.type!=='image/webp')throw Error('Image processing is unavailable.');if(blob.size<=65536)break;}
   if(!blob||blob.size>65536)throw Error('Image could not be compressed.');
   const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)});
   return String(data).split(',')[1];
  }finally{bitmap.close()}
 }

 function show(session){
  const next=session?.user||null,accountChanged=user?.id!==next?.id;user=next;ready=true;action.disabled=false;status.textContent='';
  if(!user){recoveryActive=false;newPassword.value='';recoveryStatus.textContent=''}if(user)emailPassword.value='';
  panel.classList.toggle('is-guest',!user);panel.classList.toggle('is-recovering',!!user&&recoveryActive);setTimeout(updatePageWatch,0);memberLinks.hidden=!user;signupInfo.hidden=!!user;emailSection.hidden=!!user;recoverySection.hidden=!user||!recoveryActive;editShortcut.hidden=!user;if(accountChanged){savedAvatar=null;avatarPublic.checked=false;resetPreview();saveProfile.disabled=false;removeImage.disabled=true;imageInput.disabled=false;toolGeneration++;editForm.parentElement.open=false;editStatus.textContent='';sandbox.open=false;watch.open=false;contributions.open=false;notifications.open=false;notificationItems.replaceChildren();popupItems.replaceChildren();notificationStatus.textContent=popupStatus.textContent='';closePopup();contributionItems.replaceChildren();contributionStatus.textContent='';draftLoaded=false;draft.value='';draft.disabled=true;draftForm.querySelector('button').disabled=true;watchItems.replaceChildren();watchStatus.textContent='';watchCurrent.disabled=true}
  if(user){const raw=user.user_metadata?.display_name||user.user_metadata?.full_name||user.user_metadata?.name;if(accountChanged||!editDetails.open)nameInput.value=typeof raw==='string'?raw.slice(0,80):'';heading.textContent=typeof raw==='string'&&raw.trim()?raw.trim().slice(0,80):'Signed in';description.textContent='You are signed in to your account.';action.textContent='Sign out';}
  else{heading.textContent='Welcome, reader';description.textContent='Sign in or create an account to access your tools.';action.textContent='Sign in or sign up with Google';}
  quickName.textContent=heading.textContent;quickStatus.textContent=user?'Signed in':'Sign in or create an account';
  quick.querySelector('.account-quick-main').firstChild.nodeValue=user?'Open profile ':'Sign in or sign up ';
  if(accountChanged){refreshAvatar();setTimeout(refreshUsername,0)}else if(!user){paintAvatar(null);previewAvatar(null);}
  openSection();
  if(user)setTimeout(refreshUnread,0);else setUnread(0);
 }
 async function refreshUsername(){
  const id=user?.id,generation=++usernameGeneration;ownUsername=null;usernameLabel.hidden=true;usernameLabel.textContent='';usernameSetup.hidden=true;if(!id)return;
  try{const result=await client.rpc('community_my_username');if(result.error)throw result.error;if(user?.id!==id||generation!==usernameGeneration)return;
   ownUsername=typeof result.data==='string'?result.data:null;
   if(ownUsername){quickStatus.textContent='@'+ownUsername;usernameLabel.textContent='@'+ownUsername;usernameLabel.hidden=false;return}
   setupName.value=nameInput.value||'';usernameSetup.hidden=false;
  }catch{if(user?.id===id&&generation===usernameGeneration)usernameStatus.textContent='Username settings are unavailable. Please try again later.'}
 }
 usernameForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!user||!usernameForm.reportValidity())return;
  const id=user.id,name=setupName.value.trim(),username=usernameInput.value.trim(),button=usernameForm.querySelector('button');if(!name)return;
  button.disabled=true;usernameStatus.textContent='Saving…';
  try{const available=await client.rpc('community_username_available',{p_username:username});if(available.error)throw available.error;if(!available.data){usernameStatus.textContent='That username is unavailable. Please choose another.';return}if(user?.id!==id)return;
   const claimed=await client.rpc('community_claim_username',{p_username:username});if(claimed.error)throw claimed.error;if(user?.id!==id)return;
   ownUsername=claimed.data;const result=await client.auth.updateUser({data:{display_name:name}});if(result.error)throw result.error;if(user?.id!==id)return;
   user=result.data.user||user;nameInput.value=name;heading.textContent=name;quickName.textContent=name;quickStatus.textContent='@'+ownUsername;usernameLabel.textContent='@'+ownUsername;usernameLabel.hidden=false;usernameSetup.hidden=true;status.textContent='Account name saved.';returnAfterAuth();
  }catch{if(user?.id===id)usernameStatus.textContent=ownUsername?'Username saved. Please update your display name in Edit profile.':'Could not save that username. It may already be taken; please try another.'}
  finally{button.disabled=false}
 });
 // Remember the page the reader came from for the watchlist shortcut.
 let previousPath=null;try{previousPath=sessionStorage.getItem('account-previous-page')}catch{}
 if(!/^\/wiki\/(?!account\/)[a-z0-9-]{1,160}\/$/.test(previousPath||''))previousPath=null;
 function closePopup(){popup.hidden=true}
 function closeQuick(){closePopup();quick.hidden=true;trigger.setAttribute('aria-expanded','false')}
 popupClose.addEventListener('click',()=>{closePopup();popupToggle.focus()});
 trigger.addEventListener('click',()=>{const path=location.pathname;if(/^\/wiki\/[a-z0-9-]{1,160}\/?$/.test(path)&&!/^\/wiki\/(?:account(?:-[a-z-]+)?|signup)\/?$/.test(path)){previousPath=path.replace(/\/?$/,'/');try{sessionStorage.setItem('account-previous-page',previousPath)}catch{}} quick.hidden=!quick.hidden;trigger.setAttribute('aria-expanded',String(!quick.hidden));});
 document.addEventListener('click',event=>{if(!quick.hidden&&!quick.contains(event.target)&&!trigger.contains(event.target))closeQuick()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!quick.hidden){closeQuick();trigger.focus()}});
 quick.addEventListener('click',event=>{if(event.target.closest('a'))closeQuick()});
 function openSection(){const match=location.pathname.match(/^\/wiki\/account-(notifications|sandbox|watchlist|contributions|edit)\/?$/),name=match?.[1]||null;panel.dataset.accountTool=name||'';const header=panel.querySelector('.account-tool-header');header.hidden=!name||!user;const descriptions={notifications:'Replies and edit suggestion decisions.',sandbox:'A private place to draft and save your writing.',watchlist:'Keep the pages you want to revisit in one place.',contributions:'Your edit suggestions and their review status.',edit:'Update your display name and profile image.'};if(name){panel.querySelector('#account-tool-title').textContent=name==='edit'?'Edit profile':name.charAt(0).toUpperCase()+name.slice(1);panel.querySelector('#account-tool-description').textContent=descriptions[name]}for(const key of Object.keys(descriptions)){const section=document.getElementById('profile-'+key);section.open=!!user&&key===name}}
 window.addEventListener('route',openSection);

 document.getElementById('profile-preferences').addEventListener('click',event=>{event.stopPropagation();document.getElementById('rail-gear').click()});
 imageInput.addEventListener('change',async()=>{
  const file=imageInput.files[0],generation=++previewGeneration,id=user?.id;pendingAvatar=null;
  if(!file){previewAvatar(savedAvatar);return}
  saveProfile.disabled=true;editStatus.textContent='Preparing preview…';
  try{const image=await prepareAvatar(file);if(generation!==previewGeneration||!user||user.id!==id)return;pendingAvatar=image;previewAvatar(image);editStatus.textContent='Preview ready. Select Save to apply it.'}
  catch(error){if(generation===previewGeneration&&user?.id===id){imageInput.value='';previewAvatar(savedAvatar);editStatus.textContent=error?.message?.startsWith('Choose a ')||error?.message==='Image dimensions are too large.'?error.message:'Could not read this image. Please try another JPG, PNG or WebP.'}}
  finally{if(generation===previewGeneration&&user?.id===id)saveProfile.disabled=false}
 });

 editForm.addEventListener('submit',async event=>{
  event.preventDefault();const name=nameInput.value.trim();if(!user||!name||saveProfile.disabled)return;
  const accountId=user.id,image=pendingAvatar;let nameSaved=false;saveProfile.disabled=true;removeImage.disabled=true;imageInput.disabled=true;editStatus.textContent='Saving…';
  try{const result=await client.auth.updateUser({data:{display_name:name}});if(result.error)throw result.error;
   if(!user||user.id!==accountId)return;nameSaved=true;user=result.data.user||user;heading.textContent=name;quickName.textContent=name;
   if(image){const saved=await client.rpc('community_avatar_save',{p_image:image});if(saved.error)throw saved.error;if(!user||user.id!==accountId)return;avatarGeneration++;savedAvatar=image;resetPreview();paintAvatar(image)}
   else if(!savedAvatar){paintAvatar(null);previewAvatar(null)}
   const visibility=await client.rpc('community_avatar_visibility_set',{p_visible:!!avatarPublic.checked});if(visibility.error)throw visibility.error;
   editStatus.textContent='Profile saved.';
  }catch{if(user?.id===accountId)editStatus.textContent=nameSaved?'Name saved, but the image could not be saved. Please try again.':'Could not save your profile. Please try again.'}
  finally{if(user?.id===accountId){saveProfile.disabled=false;removeImage.disabled=!savedAvatar;imageInput.disabled=false}}
 });
 removeImage.addEventListener('click',async()=>{if(!user||!savedAvatar||saveProfile.disabled)return;const id=user.id;removeImage.disabled=true;saveProfile.disabled=true;imageInput.disabled=true;editStatus.textContent='Removing image…';try{const r=await client.rpc('community_avatar_save',{p_image:null});if(r.error)throw r.error;if(user?.id===id){savedAvatar=null;avatarPublic.checked=false;resetPreview();avatarGeneration++;paintAvatar(null);editStatus.textContent='Profile image removed.'}}catch{if(user?.id===id)editStatus.textContent='Could not remove image.'}finally{if(user?.id===id){removeImage.disabled=!savedAvatar;saveProfile.disabled=false;imageInput.disabled=false}}});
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
 function currentPath(){const match=location.pathname.match(/^\/wiki\/([a-z0-9-]{1,160})\/?$/);return match&&!/^account(?:-|$)/.test(match[1])&&match[1]!=='signup'?'/wiki/'+match[1]+'/':previousPath}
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
 const pageWatch=document.querySelector('#page-tools [data-act="watch"]');let watchRequest=0;
 async function updatePageWatch(){if(!pageWatch)return;const match=location.pathname.match(/^\/wiki\/([a-z0-9-]{1,160})\/?$/);const path=match&&!/^account(?:-|$)/.test(match[1])&&match[1]!=='signup'?'/wiki/'+match[1]+'/':null;const request=++watchRequest;pageWatch.hidden=!user||!path;if(pageWatch.hidden)return;pageWatch.dataset.path=path;pageWatch.querySelector('.lbl').textContent='☆ Save';try{const result=await client.rpc('community_watchlist_get');if(result.error)throw result.error;if(request!==watchRequest)return;const saved=(result.data||[]).some(row=>row.path===path);pageWatch.dataset.saved=String(saved);pageWatch.querySelector('.lbl').textContent=saved?'★ Saved':'☆ Save'}catch{if(request===watchRequest)pageWatch.querySelector('.lbl').textContent='☆ Save unavailable'}}
 if(pageWatch)pageWatch.addEventListener('click',async event=>{event.preventDefault();event.stopPropagation();if(!user||!pageWatch.dataset.path)return;const path=pageWatch.dataset.path;try{const r=await client.rpc('community_watchlist_set',{p_path:path,p_watch:pageWatch.dataset.saved!=='true'});if(r.error)throw r.error;await updatePageWatch()}catch{pageWatch.querySelector('.lbl').textContent='Could not save'}});
 window.addEventListener('route',()=>setTimeout(updatePageWatch,0));
 watch.addEventListener('toggle',()=>{if(watch.open)loadWatch()});
 watchCurrent.addEventListener('click',()=>setWatch(currentPath(),watchCurrent.dataset.watching!=='true'));
 window.addEventListener('route',()=>{if(watch.open&&user)loadWatch()});
 let inboxGeneration=0, visibleCutoff=null;
 function setUnread(count){const n=Math.max(0,Number(count)||0),label=n>99?'99+':String(n);for(const badge of [railBadge,rowBadge]){badge.hidden=!n;badge.textContent=label}trigger.setAttribute('aria-label',n?'Your account, '+n+' unread notifications':'Your account');popupToggle.setAttribute('aria-label',n?'Notifications, '+n+' unread':'Notifications')}
 async function refreshUnread(){if(!user)return;const id=user.id;try{const r=await client.rpc('community_unread_count');if(!r.error&&user?.id===id)setUnread(r.data)}catch{/* Keep the last known count; never invent a zero. */}}
 window.addEventListener('community-inbox-changed',()=>{refreshUnread();if(notifications.open)loadNotifications()});
 window.addEventListener('focus',refreshUnread);window.addEventListener('route',()=>setTimeout(refreshUnread,0));
 setInterval(()=>{if(!document.hidden)refreshUnread()},60000);
 async function loadNotifications(){
  if(!user)return;const id=user.id,request=++inboxGeneration;notificationStatus.textContent='Loading…';popupStatus.textContent='Loading…';markAll.hidden=true;
  try{const [result,activity,inbox]=await Promise.all([client.rpc('community_my_notifications'),client.rpc('community_my_activity'),client.rpc('community_inbox_events')]);if(result.error||activity.error||inbox.error)throw Error('unavailable');if(!user||user.id!==id||request!==inboxGeneration)return;
   const rows=[...(result.data||[]).map(row=>({...row,kind:'suggestion'})),...(activity.data||[]),...(inbox.data||[])].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
   visibleCutoff=rows[0]?.created_at||null;markAll.hidden=!rows.some(row=>!row.read_at);
   for(const target of [notificationItems,popupItems]){
    target.replaceChildren();if(!rows.length){const empty=document.createElement('p');empty.className='notification-empty';empty.textContent='You’re all caught up. No notifications yet.';target.append(empty)}
    for(const row of rows){const item=document.createElement('div'),content=document.createElement('div'),text=document.createElement('p'),time=document.createElement('time');item.className='notification-item'+(row.read_at?'':' is-unread');const safePath=/^\/wiki\/[a-z0-9-]+\/$/.test(row.path||'')||/^\/wiki\/discussion-center\/\?post=[a-f0-9-]{36}$/.test(row.path||'');const messages={welcome:'Welcome to the Gu Zhen Ren Encyclopedia',suggestion_received:'Your edit suggestion was received for private review.',suggestion_review_needed:'A new edit suggestion is waiting for review.',comment_reply:'Someone replied to your comment.',discussion_reply:'Someone replied to your discussion.'};text.textContent=row.kind==='suggestion'?'Your edit suggestion was '+row.status+'.':messages[row.kind]||'New notification';content.append(text);
     if(row.kind==='welcome'){const detail=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');summary.textContent='Read your welcome';body.textContent='Welcome, reader. This encyclopedia grows alongside The Omniarch Translation, beginning with the first twelve chapters. Explore its characters and Gu, open the Reader, or discover artwork and its credited creators. Your watchlist keeps pages close at hand; your profile lets you choose the name and image shown to the community. Join discussions and leave comments on informational pages. If an artwork title, artist credit or article needs attention, send a suggestion with a source for private review. A review decision does not automatically publish a change. Notifications keep you informed about replies and suggestion decisions; they remain unread until you choose to mark them as read. We are glad to have you here.';detail.append(summary,body);content.append(detail)}
     if(safePath){const link=document.createElement('a');link.href=row.path;link.textContent=row.kind==='suggestion_review_needed'?'Open page and review queue →':row.kind==='suggestion_received'?'View suggested page →':row.kind==='suggestion'?'View page →':'View conversation →';content.append(link)}const date=new Date(row.created_at);if(!Number.isNaN(date.getTime())){time.dateTime=date.toISOString();time.textContent=date.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});content.append(time)}item.append(content);if(!row.read_at){const mark=document.createElement('button');mark.type='button';mark.textContent='Mark read';mark.addEventListener('click',async()=>{mark.disabled=true;try{const fn=row.kind==='suggestion'?'community_notification_read':row.kind==='comment_reply'||row.kind==='discussion_reply'?'community_activity_read':'community_inbox_event_read';const r=await client.rpc(fn,{p_id:row.id});if(r.error)throw r.error;if(user&&user.id===id){await loadNotifications();await refreshUnread()}}catch{if(user&&user.id===id){notificationStatus.textContent=popupStatus.textContent='Could not update notification.';mark.disabled=false}}});item.append(mark)}target.append(item)}
   }notificationStatus.textContent=popupStatus.textContent='';await refreshUnread();
  }catch{if(user&&user.id===id&&request===inboxGeneration)notificationStatus.textContent=popupStatus.textContent='Notifications unavailable. Please try again later.'}
 }
 markAll.addEventListener('click',async()=>{if(!user||!visibleCutoff)return;const id=user.id;markAll.disabled=true;try{const r=await client.rpc('community_notifications_read_all',{p_before:visibleCutoff});if(r.error)throw r.error;if(user?.id===id){await loadNotifications();await refreshUnread()}}catch{notificationStatus.textContent='Could not mark notifications as read. Please try again.'}finally{markAll.disabled=false}});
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
    window.GZR_AUTH_RETURN?.mark();const result=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});if(result.error)throw result.error;
   }
  }catch{if(!user)window.GZR_AUTH_RETURN?.cancel();status.textContent=user?'Could not sign out. Please try again.':'Sign-in is unavailable right now. Please try again.';action.disabled=false}
 });
 function setEmailMode(mode){
  emailMode=mode;emailStatus.textContent='';emailPassword.value='';emailPasswordFields.hidden=mode==='forgot';emailPassword.required=mode!=='forgot';emailPassword.minLength=mode==='signup'?8:0;emailPassword.autocomplete=mode==='signup'?'new-password':'current-password';emailHelp.hidden=mode!=='signup';signupFields.hidden=mode!=='signup';signupAgreement.hidden=mode!=='signup';signupName.required=mode==='signup';signupFirst.required=mode==='signup';signupTerms.required=mode==='signup';
  emailSubmit.textContent=mode==='signup'?'Create account':mode==='forgot'?'Send recovery email':'Sign in with email';
  emailSection.querySelectorAll('[data-email-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.emailMode===mode)));
 }
 emailSection.querySelectorAll('[data-email-mode]').forEach(button=>button.addEventListener('click',()=>{if(!emailBusy)setEmailMode(button.dataset.emailMode)}));
 function offerExistingAccount(message){
  emailStatus.textContent=message+' If you already have an account, you can sign in or reset your password. ';
  const signIn=document.createElement('button');signIn.type='button';signIn.className='email-status-action';signIn.textContent='Sign in';signIn.addEventListener('click',()=>{if(emailBusy)return;setEmailMode('signin');emailStatus.textContent='Enter your existing password to sign in, or choose Forgot password.';emailPassword.focus()});emailStatus.append(signIn);
 }

 function syncAccountRoute(){const signup=/^\/wiki\/signup\/?$/.test(location.pathname);panel.classList.toggle('is-signup-route',signup||/^\/wiki\/account\/?$/.test(location.pathname));panel.classList.toggle('is-signup-only',signup);signupInfo.querySelector('h2').textContent=signup?'Create your account':'Sign in or create an account';if(!user&&!emailBusy&&signup)setEmailMode('signup')}
 window.addEventListener('route',syncAccountRoute);syncAccountRoute();
 emailForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!ready||user||emailBusy||!emailForm.reportValidity())return;
  const address=emailInput.value.trim(),password=emailPassword.value,mode=emailMode,redirectTo=location.origin+'/wiki/account/';
  if(mode==='signup'&&!signupName.value.trim()){emailStatus.textContent='Enter a display name.';signupName.focus();return}
  emailBusy=true;emailSubmit.disabled=true;emailSection.querySelectorAll('[data-email-mode]').forEach(button=>button.disabled=true);emailStatus.textContent=mode==='signin'?'Signing in…':'Sending request…';
  try{
   let result;if(mode==='signup'){const available=await client.rpc('community_username_available',{p_username:signupFirst.value.trim()});if(available.error)throw available.error;if(!available.data){emailStatus.textContent='That username is unavailable. Please choose another.';return}result=await client.auth.signUp({email:address,password,options:{emailRedirectTo:redirectTo,data:{display_name:signupName.value.trim(),gzr_username:signupFirst.value.trim()}}});}
   else if(mode==='forgot')result=await client.auth.resetPasswordForEmail(address,{redirectTo:redirectTo+'?recovery=1'});
   else {window.GZR_AUTH_RETURN?.mark();result=await client.auth.signInWithPassword({email:address,password});}
   if(result.error)throw result.error;emailPassword.value='';
   if(mode==='signup')window.GZR_AUTH_RETURN?.mark();
   if(mode==='signin'){if(result.data?.session){show(result.data.session);returnAfterAuth()} else emailStatus.textContent='Sign-in could not be completed. Please try again.'}
   else if(mode==='signup'&&result.data?.session){show(result.data.session);returnAfterAuth()}
   else if(mode==='signup')offerExistingAccount('If this address can be registered, check your inbox or spam folder for a confirmation link.');
   else emailStatus.textContent='If an account exists for this address, check your inbox or spam folder for a password recovery link.';
  }catch{if(mode==='signin'){window.GZR_AUTH_RETURN?.cancel();emailStatus.textContent='Could not sign in. Check your details and confirm your email, then try again.'}else if(mode==='signup')offerExistingAccount('We could not complete signup. Please try again later.');else emailStatus.textContent='Could not send the recovery request. Please try again later.'}
  finally{emailBusy=false;emailSubmit.disabled=false;emailSection.querySelectorAll('[data-email-mode]').forEach(button=>button.disabled=false)}
 });
 recoveryForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!recoveryActive||!user||recoverySubmit.disabled||!recoveryForm.reportValidity())return;
  const id=user.id,password=newPassword.value;recoverySubmit.disabled=true;recoveryStatus.textContent='Saving…';
  try{const result=await client.auth.updateUser({password});if(result.error)throw result.error;if(user?.id!==id)return;newPassword.value='';recoveryActive=false;recoveryRequested=false;clearRecovery();const cleanUrl=new URL(location.href);cleanUrl.searchParams.delete('recovery');history.replaceState(history.state,'',cleanUrl.pathname+cleanUrl.search+cleanUrl.hash);panel.classList.remove('is-recovering');recoverySection.hidden=true;status.textContent='Password updated.'}
  catch{if(user?.id===id)recoveryStatus.textContent='Could not update your password. Request a new recovery link and try again.'}
  finally{recoverySubmit.disabled=false}
 });
 function returnAfterAuth(){if(recoveryRequested||recoveryActive||!user)return;setTimeout(async()=>{if(!user||recoveryRequested||recoveryActive)return;const id=user.id;try{const r=await client.rpc('community_my_username');if(!r.error&&!r.data&&user?.id===id){if(!/^\/wiki\/account\/?$/.test(location.pathname))location.assign('/wiki/account/');return}}catch{}if(!user||user.id!==id||recoveryActive)return;const destination=window.GZR_AUTH_RETURN?.take();if(destination)location.assign(destination)},50)}
 client.auth.getSession().then(result=>{if(result.error)throw result.error;const session=result.data.session;if(session?.user&&storedRecovery(session.user.id))recoveryActive=true;show(session);if(recoveryRequested&&(!session||recoveryLinkError)){if(!session)setEmailMode('forgot');status.textContent='This recovery link is invalid or expired. Request a new one.';if(!session)emailStatus.textContent=status.textContent}returnAfterAuth()}).catch(()=>{heading.textContent='Account unavailable';description.textContent='Please try again later.';status.textContent='Could not check your sign-in.';action.disabled=true});
 if(typeof client.auth.onAuthStateChange==='function')client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'&&session?.user){recoveryActive=true;rememberRecovery(session.user.id);window.GZR_AUTH_RETURN?.cancel()}else if(event==='SIGNED_OUT'){recoveryActive=false;clearRecovery()}show(session);if(event==='SIGNED_IN')returnAfterAuth()});
}
