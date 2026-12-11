import {openDialog} from './site-dialog.js';
// References stay plain text in storage; only local wiki routes become links.
const citation=/〔wiki:(\/wiki\/[a-z0-9]+(?:-[a-z0-9]+)*\/)〕|\bwiki\/([a-z0-9]+(?:-[a-z0-9]+)*)\b/g;
export function renderCitations(node,text){
 const value=String(text||'');let last=0,match;citation.lastIndex=0;
 while((match=citation.exec(value))){node.append(document.createTextNode(value.slice(last,match.index)));const link=document.createElement('a'),slug=match[1]?match[1].slice(6,-1):match[2];link.href='/wiki/'+slug+'/';link.className='community-citation';link.textContent='❖ '+(window.OMNIARCH_ARTICLES?.[slug]?.t||slug.replace(/-/g,' '));node.append(link);last=citation.lastIndex;}
 node.append(document.createTextNode(value.slice(last)));
}
// Typing * followed by a page name offers an optional inline shortcut.
// Nothing is replaced until the reader chooses a suggestion.
function inlinePageSuggestions(field){
 const list=document.createElement('div');list.className='community-page-suggestions';list.hidden=true;list.setAttribute('role','listbox');list.setAttribute('aria-label','Matching encyclopedia pages');
 const id='page-suggestions-'+Math.random().toString(36).slice(2);list.id=id;let matches=[],range=null,selected=0,dismissed=false;
 function hide(){list.hidden=true;list.replaceChildren();field.removeAttribute('aria-activedescendant');field.removeAttribute('aria-controls');field.removeAttribute('aria-autocomplete');range=null;matches=[]}
 function choose(index){const item=matches[index],r=range;if(!item||!r)return;hide();field.focus();field.setRangeText('wiki/'+item[0]+' ',r.start,r.end,'end');field.dispatchEvent(new Event('input',{bubbles:true}));}
 function paint(){list.replaceChildren();matches.forEach(([slug,a],i)=>{const option=document.createElement('button'),name=document.createElement('strong'),kind=document.createElement('small');option.type='button';option.id=id+'-'+i;option.setAttribute('role','option');option.setAttribute('aria-selected',String(i===selected));name.textContent=a.t;kind.textContent=a.k||'Page';option.append(name,kind);option.addEventListener('mousedown',e=>e.preventDefault());option.addEventListener('click',()=>choose(i));list.append(option)});field.setAttribute('aria-activedescendant',id+'-'+selected)}
 function update(){
  if(dismissed){hide();return}const pos=field.selectionStart??field.value.length;if(pos!==field.selectionEnd){hide();return}
  const found=field.value.slice(0,pos).match(/(?:^|\s)\*([^*\n]{2,70})$/);if(!found){hide();return}const query=found[1].trim().toLowerCase();if(query.length<2){hide();return}
  const parent=field.closest('label')||field;if(!parent.isConnected){hide();return}if(!list.isConnected)parent.insertAdjacentElement('afterend',list);
  matches=Object.entries(window.OMNIARCH_ARTICLES||{}).filter(([slug,a])=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)&&a?.t&&!/^(account|signup)(-|$)/.test(slug)&&(a.t.toLowerCase().includes(query)||slug.includes(query.replace(/\s+/g,'-')))).sort((a,b)=>Number(!a[1].t.toLowerCase().startsWith(query))-Number(!b[1].t.toLowerCase().startsWith(query))).slice(0,6);
  if(!matches.length){hide();return}range={start:pos-found[1].length-1,end:pos};selected=0;list.hidden=false;field.setAttribute('aria-controls',id);field.setAttribute('aria-autocomplete','list');paint();
 }
 field.addEventListener('input',()=>{dismissed=false;update()});field.addEventListener('click',()=>{dismissed=false;update()});field.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){dismissed=false;update()}});
 field.addEventListener('keydown',e=>{if(list.hidden)return;if(e.key==='Escape'){e.preventDefault();dismissed=true;hide()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;paint()}else if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();choose(selected)}});
 field.addEventListener('blur',()=>setTimeout(()=>{if(!list.contains(document.activeElement))hide()},150));
}
export function citationControl(field){
 inlinePageSuggestions(field);
 const button=document.createElement('button');button.type='button';button.className='community-cite-button';button.textContent='❖ Cite a wiki page';button.title='Or type * followed by a page name';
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
