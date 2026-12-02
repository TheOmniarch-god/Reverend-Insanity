import {openDialog} from './site-dialog.js';
// References stay plain text in storage; only local wiki routes become links.
const citation=/〔wiki:(\/wiki\/[a-z0-9]+(?:-[a-z0-9]+)*\/)〕|\bwiki\/([a-z0-9]+(?:-[a-z0-9]+)*)\b/g;
export function renderCitations(node,text){
 const value=String(text||'');let last=0,match;citation.lastIndex=0;
 while((match=citation.exec(value))){node.append(document.createTextNode(value.slice(last,match.index)));const link=document.createElement('a'),slug=match[1]?match[1].slice(6,-1):match[2];link.href='/wiki/'+slug+'/';link.className='community-citation';link.textContent='❖ '+(window.OMNIARCH_ARTICLES?.[slug]?.t||slug.replace(/-/g,' '));node.append(link);last=citation.lastIndex;}
 node.append(document.createTextNode(value.slice(last)));
}
export function citationControl(field){
 const button=document.createElement('button');button.type='button';button.className='community-cite-button';button.textContent='❖ Cite a wiki page';
 button.addEventListener('click',()=>{
  const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;
  const modal=openDialog({title:'Cite a wiki page',description:'Search for a page or paste its link to add a reference to your message.',trigger:button});
  const form=document.createElement('form'),label=document.createElement('label'),input=document.createElement('input'),results=document.createElement('div'),error=document.createElement('p'),actions=document.createElement('div'),cancel=document.createElement('button'),submit=document.createElement('button');
  form.className='community-citation-form';label.textContent='Page name or link';label.htmlFor='community-citation-input';input.id='community-citation-input';input.type='search';input.autocomplete='off';input.placeholder='Try Fang Yuan or Moonlight Gu';results.className='community-citation-results';results.setAttribute('aria-label','Matching pages');error.className='community-dialog-error';error.setAttribute('role','status');actions.className='community-dialog-actions';cancel.type='button';cancel.className='community-dialog-secondary';cancel.textContent='Cancel';cancel.addEventListener('click',modal.close);submit.type='submit';submit.className='community-dialog-primary';submit.textContent='Insert citation';actions.append(cancel,submit);form.append(label,input,results,error,actions);modal.content.append(form);
  const pages=Object.entries(window.OMNIARCH_ARTICLES||{}).filter(([slug,a])=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)&&a?.t&&!/^(account|signup)(-|$)/.test(slug));
  function resolve(value){let path=value.trim();if(!path)return null;try{if(/^https?:\/\//i.test(path)){const url=new URL(path);if(url.origin!==location.origin&&!['reverendinsanity.com.ng','www.reverendinsanity.com.ng'].includes(url.hostname))return null;path=url.pathname}if(path.startsWith('/wiki/'))path=path.slice(6).replace(/\/$/,'');else if(path.startsWith('/'))return null;else{const name=path.toLowerCase();const exact=pages.find(([slug,a])=>slug===name||a.t.toLowerCase()===name);if(exact)return exact[0];path=name.replace(/\s+/g,'-')}return pages.some(([slug])=>slug===path)?path:null}catch{return null}}
  function insert(slug){modal.close();field.setRangeText('wiki/'+slug,start,end,'end');field.dispatchEvent(new Event('input',{bubbles:true}));field.focus()}
  input.addEventListener('input',()=>{error.textContent='';results.replaceChildren();const query=input.value.trim().toLowerCase();if(query.length<2||query.includes('/'))return;pages.filter(([slug,a])=>a.t.toLowerCase().includes(query)||slug.includes(query.replace(/\s+/g,'-'))).sort((a,b)=>Number(!a[1].t.toLowerCase().startsWith(query))-Number(!b[1].t.toLowerCase().startsWith(query))).slice(0,6).forEach(([slug,a])=>{const result=document.createElement('button'),name=document.createElement('strong'),path=document.createElement('small');result.type='button';name.textContent=a.t;path.textContent='/wiki/'+slug+'/';result.append(name,path);result.addEventListener('click',()=>insert(slug));results.append(result)})});
  form.addEventListener('submit',event=>{event.preventDefault();const slug=resolve(input.value);if(!slug){error.textContent='Choose a matching page or enter a valid encyclopedia link.';input.focus();return}insert(slug)});input.focus();
 });return button;
}
