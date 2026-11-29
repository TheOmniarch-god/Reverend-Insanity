// A single account menu backed by the same Supabase client as the discussions.
export function initProfile(client){
 const trigger=document.getElementById('rail-profile'),panel=document.getElementById('profile-panel');
 if(!trigger||!panel)return;
 const heading=document.getElementById('profile-name'),description=document.getElementById('profile-description'),action=document.getElementById('profile-auth'),status=document.getElementById('profile-status');
 let user=null,ready=false;
 function show(session){
  user=session?.user||null;ready=true;action.disabled=false;status.textContent='';
  if(user){const raw=user.user_metadata?.full_name||user.user_metadata?.name;heading.textContent=typeof raw==='string'&&raw.trim()?raw.trim().slice(0,80):'Signed in';description.textContent='Your Google account is connected.';action.textContent='Sign out';}
  else{heading.textContent='Welcome, reader';description.textContent='Sign in to join the community when posting opens.';action.textContent='Continue with Google';}
 }
 function close(){panel.hidden=true;trigger.setAttribute('aria-expanded','false')}
 trigger.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;trigger.setAttribute('aria-expanded',String(open));});
 document.addEventListener('click',event=>{if(!panel.hidden&&!panel.contains(event.target)&&!trigger.contains(event.target))close()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){close();trigger.focus()}});
 panel.querySelector('a').addEventListener('click',close);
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
