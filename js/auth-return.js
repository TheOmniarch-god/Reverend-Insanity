/* Remember the local page that opened sign-in. Never redirect to external URLs. */
(function(){
 const key='gzr-auth-return-v1',ttl=24*60*60*1000;
 function safe(value){try{if(typeof value!=='string'||value.length>2048||!value.startsWith('/')||value.startsWith('//'))return null;const u=new URL(value,location.origin);if(u.origin!==location.origin||!/^\/(?:$|wiki(?:\/|$)|reader(?:\/|$))/.test(u.pathname)||/^\/wiki\/(?:account(?:-[a-z-]+)?|signup)\/?$/.test(u.pathname))return null;if(/(?:access_token|refresh_token|code|token_hash)=/i.test(u.search+u.hash))return null;return u.pathname+u.search+u.hash}catch{return null}}
 function read(){try{const entry=JSON.parse(localStorage.getItem(key)||'null');return entry&&Date.now()-entry.time<ttl&&safe(entry.path)?entry:null}catch{return null}}
 function write(entry){try{localStorage.setItem(key,JSON.stringify(entry))}catch{}}
 function capture(){const path=safe(location.pathname+location.search+location.hash);if(path)write({path,time:Date.now(),pending:false})}
 document.addEventListener('click',event=>{const link=event.target.closest?.('a[href]');if(!link||link.target&&link.target!=='_self'||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;let url;try{url=new URL(link.href,location.href)}catch{return}if(url.origin===location.origin&&/^\/wiki\/(?:account|signup)\/?$/.test(url.pathname))capture()},true);
 window.GZR_AUTH_RETURN={mark(){const entry=read();if(entry){entry.pending=true;entry.time=Date.now();write(entry)}},cancel(){const entry=read();if(entry){entry.pending=false;write(entry)}},take(){const entry=read();if(!entry||!entry.pending)return null;try{localStorage.removeItem(key)}catch{}return safe(entry.path)}};
})();
