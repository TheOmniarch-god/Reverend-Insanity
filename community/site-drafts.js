// Drafts stay on this device, separated by account and destination. Images are not persisted.
export function draftStore(userId, destination){
 const key='gzr-draft-v1:'+encodeURIComponent(userId)+':'+encodeURIComponent(destination), maxAge=30*24*60*60*1000;
 return {
  read(){try{const data=JSON.parse(localStorage.getItem(key)||'null');if(!data||typeof data!=='object')return null;if(Date.now()-data.savedAt>maxAge){localStorage.removeItem(key);return null}return data}catch{return null}},
  save(data){try{if(!String(data.body||'').trim()&&!String(data.title||'').trim()){localStorage.removeItem(key);return false}localStorage.setItem(key,JSON.stringify({...data,savedAt:Date.now()}));return true}catch{return false}},
  clear(){try{localStorage.removeItem(key)}catch{}}
 };
}
