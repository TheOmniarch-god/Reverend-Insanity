/* Brief, local article previews. Normal links and touch navigation stay intact. */
(function(){
  'use strict';
  var articles=window.OMNIARCH_ARTICLES;if(!articles)return;
  var card=document.createElement('div');card.className='page-preview';card.id='page-preview';card.setAttribute('role','tooltip');card.hidden=true;document.body.appendChild(card);
  var current=null,openTimer,closeTimer,oldTitle,pointer=null;
  function clear(){clearTimeout(openTimer);clearTimeout(closeTimer)}
  function close(){clear();card.hidden=true;if(current){if(oldTitle!==null)current.setAttribute('title',oldTitle);var described=(current.getAttribute('aria-describedby')||'').split(/\s+/).filter(function(s){return s&&s!==card.id});if(described.length)current.setAttribute('aria-describedby',described.join(' '));else current.removeAttribute('aria-describedby');}current=null;oldTitle=null;}
  function data(anchor){
    if(!anchor||anchor.closest('.page-preview,[data-no-preview],.search-suggest,.house-quote')||anchor.hasAttribute('download')||anchor.target&&anchor.target!=='_self')return null;
    var url;try{url=new URL(anchor.href,location.href)}catch(e){return null}
    if(url.origin!==location.origin||url.search||url.hash||!/^\/wiki\/[a-z0-9-]+\/?$/.test(url.pathname)||url.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,''))return null;
    var slug=url.pathname.split('/')[2],a=articles[slug];if(!a||a.mature||a.k==='Category'||a.k==='Index'||a.k==='Information'||/^gallery-/.test(slug))return null;
    var summary=a.news?(a.news.spoiler?'This article contains spoilers.':(a.news.dek||a.news.excerpt)):(a.b&&a.b[0]);if(!summary)return null;
    var clean=document.createElement('div');clean.innerHTML=String(summary).replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1');
    var text=clean.textContent.replace(/\s*\(((?:(?:Chapter|Chp\.?|Ch\.)\s*\d+|Preface)(?:\s*,\s*(?:(?:Chapter|Chp\.?|Ch\.)\s*\d+|Preface))*)\)/gi,'').replace(/\s+/g,' ').trim();if(!text)return null;
    if(text.length>245){text=text.slice(0,242).replace(/\s+\S*$/,'')+'…'}
    var img=a.news?(a.news.spoiler?null:(a.news.coverThumb||a.news.cover)):a.img;if(img&&!/^\/assets\//.test(img))img=null;
    return {title:a.t,summary:text,image:img};
  }
  function position(){
    if(!current||card.hidden)return;
    var r=current.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight,m=10,gap=11;
    var x=pointer?pointer.x:Math.max(r.left,Math.min(r.right,(r.left+r.right)/2));
    var clamp=function(v,min,max){return Math.max(min,Math.min(v,Math.max(min,max)))};
    var left=clamp(x-24,m,window.innerWidth-w-m),top,placement;
    if(r.bottom+gap+h<=window.innerHeight-m){top=r.bottom+gap;placement='below';}
    else if(r.top-gap-h>=m){top=r.top-gap-h;placement='above';}
    else if(r.right+gap+w<=window.innerWidth-m){left=r.right+gap;top=clamp((pointer?pointer.y:r.top)-20,m,window.innerHeight-h-m);placement='right';}
    else if(r.left-gap-w>=m){left=r.left-gap-w;top=clamp((pointer?pointer.y:r.top)-20,m,window.innerHeight-h-m);placement='left';}
    else {top=clamp((pointer?pointer.y:r.bottom)+gap,m,window.innerHeight-h-m);placement='overlap';}
    card.dataset.placement=placement;card.style.left=left+'px';card.style.top=top+'px';card.style.setProperty('--preview-arrow-x',clamp(x-left,16,w-16)+'px');
  }
  function show(anchor,info){close();current=anchor;oldTitle=anchor.getAttribute('title');if(oldTitle!==null)anchor.removeAttribute('title');var d=(anchor.getAttribute('aria-describedby')||'').trim();anchor.setAttribute('aria-describedby',(d?d+' ':'')+card.id);card.replaceChildren();var body=document.createElement('div');body.className='page-preview-body';var title=document.createElement('strong'),summary=document.createElement('p');title.textContent=info.title;summary.textContent=info.summary;body.append(title,summary);card.appendChild(body);card.classList.toggle('has-image',!!info.image);if(info.image){var image=document.createElement('img');image.src=info.image;image.alt='';image.loading='lazy';card.appendChild(image);}card.hidden=false;position();}
  function schedule(anchor,delay){var info=data(anchor);if(!info)return;clear();openTimer=setTimeout(function(){if(anchor.isConnected)show(anchor,info)},delay)}
  function laterClose(){clearTimeout(openTimer);clearTimeout(closeTimer);closeTimer=setTimeout(close,180)}
  document.addEventListener('pointerover',function(e){if(e.pointerType==='touch')return;pointer={x:e.clientX,y:e.clientY};var a=e.target.closest&&e.target.closest('a[href]');if(a&&!a.contains(e.relatedTarget)&&a!==current)schedule(a,400)});
  document.addEventListener('pointerout',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&(!e.relatedTarget||!a.contains(e.relatedTarget))&&(!e.relatedTarget||!card.contains(e.relatedTarget)))laterClose()});
  card.addEventListener('pointerenter',function(){clearTimeout(closeTimer)});card.addEventListener('pointerleave',laterClose);
  document.addEventListener('pointermove',function(e){if(e.pointerType!=='touch')pointer={x:e.clientX,y:e.clientY}});
  document.addEventListener('focusin',function(e){pointer=null;var a=e.target.closest&&e.target.closest('a[href]');if(a)schedule(a,150)});
  document.addEventListener('focusout',function(e){if(e.target===current)laterClose()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  document.addEventListener('click',close);window.addEventListener('scroll',close,{passive:true});window.addEventListener('resize',close);window.addEventListener('route',close);
})();
