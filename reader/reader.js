(function(){
  'use strict';
  var chapters=window.READER_DATA&&window.READER_DATA.chapters;
  if(!Array.isArray(chapters)||!chapters.length)return;
  var $=function(id){return document.getElementById(id);};
  var prefsKey='gzr-reading-room-settings', progressKey='gzr-reading-room-progress';
  var defaults={theme:'paper',font:'serif',size:20,width:68,leading:1.9};
  function get(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch(e){return fallback;}}
  function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}}
  var stored=get(prefsKey,{}), sitePrefs=get('omniarch-prefs',{});
  var siteDark=sitePrefs.color==='dark'||((!sitePrefs.color||sitePrefs.color==='auto')&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);
  // Only honor a stored theme if the reader was explicitly set by hand in the
  // settings panel; otherwise keep following the main site's dark/light mode
  // on every visit, so switching the site to dark doesn't leave old reader
  // visits stranded on the red "paper" accent from a prior light-mode session.
  var prefs={
    theme:(stored.themeExplicit && ['paper','light','night'].includes(stored.theme))?stored.theme:(siteDark?'night':defaults.theme),
    font:['serif','sans'].includes(stored.font)?stored.font:defaults.font,
    size:Math.min(28,Math.max(16,Number(stored.size)||defaults.size)),
    width:Math.min(80,Math.max(48,Number(stored.width)||defaults.width)),
    leading:Math.min(2.3,Math.max(1.5,Number(stored.leading)||defaults.leading))
  };
  var pathMatch=location.pathname.match(/^\/reader\/chapter-(\d+)\/?$/);
  // Existing shared query links remain valid; clean chapter paths take priority.
  var raw=pathMatch?pathMatch[1]:new URLSearchParams(location.search).get('chapter');
  var isPreface=/^\/reader\/preface\/?$/.test(location.pathname);
  var isLibrary=!isPreface && !pathMatch && raw===null;
  document.body.classList.toggle('is-library',isLibrary);
  document.body.classList.toggle('is-preface',isPreface);
  $('reader-library').hidden=!isLibrary; $('chapter-layout').hidden=isLibrary;
  var number=/^\d+$/.test(raw||'')?Number(raw):1;
  var preface=window.READER_PREFACE;
  // Legacy query links still open the same chapter, but replace the address so
  // future visits and copies use one clean URL without adding a history entry.
  if(!pathMatch && !isPreface && raw!==null && /^\d+$/.test(raw) && chapters.some(function(c){return c.number===number;})){
    var params=new URLSearchParams(location.search);params.delete('chapter');
    history.replaceState(history.state,'','/reader/chapter-'+number+'/'+(params.toString()?'?'+params.toString():'')+location.hash);
  }
  var chapter=isPreface ? (preface || {title:'Either Towards Success or Towards Destruction',paragraphs:[{html:'The preface could not be loaded. <a href="https://ri.theomniarch.com.ng/preface">Read it on the original reader</a>.'}]}) : (chapters.find(function(c){return c.number===number;})||chapters[0]);
  $('reader-comments').dataset.wikiSlug=isLibrary?'':isPreface?'authors-preface':'chapter-'+chapter.number;
  var canonical=document.querySelector('link[rel="canonical"]');
  if(canonical && !isLibrary) canonical.href=location.origin+(isPreface?'/reader/preface/':'/reader/chapter-'+chapter.number+'/');
  var progressId=isPreface?'preface':chapter.number;
  var index=chapters.indexOf(chapter),words=['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE'];
  function pad(n){return String(n).padStart(2,'0');}
  var railRange=$('.rail-label span');if(railRange)railRange.textContent='01–'+pad(chapters.length);
  function chapterUrl(n){return '/reader/chapter-'+n+'/';}
  function makeLink(c){var a=document.createElement('a'),b=document.createElement('b'),t=document.createElement('span');a.className='chapter-link';a.href=chapterUrl(c.number);if(c.number===chapter.number)a.setAttribute('aria-current','page');b.textContent=pad(c.number);t.textContent=c.title;a.append(b,t);return a;}
  function makePrefaceLink(){var a=document.createElement('a'),b=document.createElement('b'),t=document.createElement('span');a.className='chapter-link';a.href='/reader/preface/';if(isPreface)a.setAttribute('aria-current','page');b.textContent='✦';t.textContent='Author’s Preface';a.append(b,t);return a;}
  $('chapter-rail').appendChild(makePrefaceLink());$('mobile-chapters').appendChild(makePrefaceLink());
  chapters.forEach(function(c){$('chapter-rail').appendChild(makeLink(c));$('mobile-chapters').appendChild(makeLink(c));});
  if(isPreface){$('chapter-number').hidden=true;document.querySelector('.hero-overline').textContent='GU ZHEN REN';$('chapter-label').textContent='AUTHOR’S PREFACE';$('bar-chapter').textContent='AUTHOR’S PREFACE';$('chapter-count').textContent='BEFORE CHAPTER 01';document.title='Author’s Preface: '+chapter.title+' · Reader';}
  else{$('chapter-number').textContent=pad(chapter.number);$('hero-chapter').textContent=words[index]||pad(chapter.number);$('bar-chapter').textContent='CHAPTER '+pad(chapter.number);$('chapter-count').textContent=pad(chapter.number)+' / '+pad(chapters.length);document.title='Chapter '+chapter.number+': '+chapter.title+' · Reader';}
  $('chapter-title').textContent=chapter.title;
  $('reader-share').addEventListener('click',function(){
    var status=$('reader-share-status'),canonical=document.querySelector('link[rel="canonical"]');
    var url=canonical&&canonical.href?canonical.href:location.href;
    var payload={title:document.title,text:(document.querySelector('meta[name="description"]')||{}).content||'Read Gu Zhen Ren in The Omniarch Reader.',url:url};
    function copied(){status.textContent='Link copied.';}
    function manual(){status.textContent='Copy the link from the dialog.';window.prompt('Copy this link:',url);}
    function fallback(){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(copied,manual);else manual();}
    if(navigator.share)navigator.share(payload).then(function(){status.textContent='Link shared.';}).catch(function(error){if(error&&error.name==='AbortError')return;fallback();});
    else fallback();
  });
  var prose=$('chapter-prose');
  prose.replaceChildren(); // Replace the crawlable static text rather than duplicating it.
  chapter.paragraphs.forEach(function(p,i){var el=document.createElement('p');el.id='passage-'+(i+1);if(p.scene)el.classList.add('scene-break');if(p.poem)el.classList.add('prose-poem');el.innerHTML=p.html;prose.appendChild(el);});
  if(!isLibrary && /^#passage-\d+$/.test(location.hash)){var passage=document.getElementById(location.hash.slice(1));if(passage){passage.classList.add('linked-passage');setTimeout(function(){if(passage.scrollIntoView)passage.scrollIntoView({block:'center'});},0);}}
  var note=!isLibrary&&!isPreface&&Array.isArray(window.READER_AUTHOR_NOTES)&&window.READER_AUTHOR_NOTES.find(function(n){return n.chapter===chapter.number;});
  if(note){
    var post=$('author-postscript'), details=document.createElement('details'), summary=document.createElement('summary'), content=document.createElement('div'), label=document.createElement('p'), body=document.createElement('p'), attribution=document.createElement('p'), link=document.createElement('a');
    post.hidden=false;summary.id='postscript-heading';summary.textContent='Show author’s postscript';
    details.addEventListener('toggle',function(){summary.textContent=details.open?'Hide author’s postscript':'Show author’s postscript';});
    label.className='postscript-label';label.textContent=note.status;body.className='postscript-text';body.textContent=note.quote;
    attribution.className='postscript-attribution';attribution.textContent='Attributed to Gu Zhen Ren · Translated from Chinese';
    link.href='/wiki/authors-archive/#chapter-'+chapter.number;link.textContent='Source and version notes →';
    content.className='postscript-content';content.append(label,body,attribution,link);details.append(summary,content);post.append(details);
  }
  var count=(prose.textContent.trim().match(/\S+/g)||[]).length;$('reading-words').textContent=count.toLocaleString()+' WORDS';$('reading-estimate').textContent='~'+Math.max(1,Math.ceil(count/220))+' MIN READ';
  $('wiki-guide').href=isPreface?'/wiki/authors-preface/':'/wiki/chapter-'+chapter.number+'/';
  if(isPreface) $('wiki-guide').textContent='Explore the preface in the encyclopedia ↗';
  $('source-chapter').href=isPreface?'https://ri.theomniarch.com.ng/preface':'https://ri.theomniarch.com.ng/chapter-'+chapter.number;$('rail-source').href=$('source-chapter').href;
  function nav(id,offset){var el=$(id),next=chapters[index+offset];if(!next){el.setAttribute('aria-disabled','true');el.removeAttribute('href');el.querySelector('strong').textContent=offset<0?'Beginning of Volume I':'You’re caught up';return;}el.href=chapterUrl(next.number);el.querySelector('strong').textContent=next.title;}
  if(isPreface){var prev=$('previous-chapter'),next=$('next-chapter');prev.href='/reader/';prev.querySelector('small').textContent='← READER';prev.querySelector('strong').textContent='All chapters';next.href=chapterUrl(chapters[0].number);next.querySelector('strong').textContent=chapters[0].title;}
  else{nav('previous-chapter',-1);nav('next-chapter',1);if(index===0){var previous=$('previous-chapter');previous.removeAttribute('aria-disabled');previous.href='/reader/preface/';previous.querySelector('small').textContent='← BEFORE CHAPTER 1';previous.querySelector('strong').textContent='Author’s Preface';}}
  function apply(){var root=document.documentElement;root.dataset.readerTheme=prefs.theme;root.dataset.readerFont=prefs.font;root.style.setProperty('--reader-size',prefs.size+'px');root.style.setProperty('--reader-width',prefs.width+'ch');root.style.setProperty('--reader-leading',prefs.leading);$('size-output').textContent=prefs.size+' px';$('width-output').textContent=prefs.width+' ch';$('leading-output').textContent=Number(prefs.leading).toFixed(1);$('font-size').value=prefs.size;$('line-width').value=prefs.width;$('line-height').value=prefs.leading;document.querySelectorAll('[data-theme]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.theme===prefs.theme));});document.querySelectorAll('[data-font]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.font===prefs.font));});save(prefsKey,prefs);}
  document.querySelectorAll('[data-theme]').forEach(function(b){b.addEventListener('click',function(){prefs.theme=b.dataset.theme;prefs.themeExplicit=true;apply();});});
  document.querySelectorAll('[data-font]').forEach(function(b){b.addEventListener('click',function(){prefs.font=b.dataset.font;apply();});});
  [['font-size','size'],['line-width','width'],['line-height','leading']].forEach(function(pair){$(pair[0]).addEventListener('input',function(e){prefs[pair[1]]=Number(e.target.value);apply();});});
  $('settings-reset').addEventListener('click',function(){prefs=Object.assign({},defaults);apply();});
  function openSettings(open){$('reader-settings').hidden=!open;$('settings-toggle').setAttribute('aria-expanded',String(open));if(open)$('settings-close').focus();else $('settings-toggle').focus();}
  $('settings-toggle').addEventListener('click',function(){openSettings($('reader-settings').hidden);});$('settings-close').addEventListener('click',function(){openSettings(false);});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('reader-settings').hidden)openSettings(false);});
  var savedProgress=get(progressKey,{});
  if(isLibrary){
    document.title='Reader · Gu Zhen Ren Encyclopaedia';
    $('library-count').textContent=chapters.length+' chapters available · Translation in progress';
    $('library-chapter-list').replaceChildren();
    chapters.forEach(function(c){var a=document.createElement('a'), num=document.createElement('span'), title=document.createElement('strong'), arrow=document.createElement('span');a.className='library-chapter';a.href=chapterUrl(c.number);num.textContent=pad(c.number);title.textContent=c.title;arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');a.append(num,title,arrow);$('library-chapter-list').appendChild(a);});
    var savedChapter=chapters.find(function(c){return c.number===savedProgress.chapter;});
    if(savedChapter || savedProgress.chapter==='preface'){var resume=$('library-resume');resume.href=savedChapter?chapterUrl(savedChapter.number):'/reader/preface/';resume.textContent=savedChapter?'Continue chapter '+savedChapter.number+' →':'Continue the preface →';resume.hidden=false;}
    function selectLibrary(guide){$('library-chapters').hidden=guide;$('library-guide').hidden=!guide;$('show-chapters').setAttribute('aria-pressed',String(!guide));$('show-guide').setAttribute('aria-pressed',String(guide));}
    $('volume-read').addEventListener('click',function(){selectLibrary(false);});
    $('show-chapters').addEventListener('click',function(){selectLibrary(false);});$('show-guide').addEventListener('click',function(){selectLibrary(true);});
  }

  if(savedProgress.chapter===progressId && savedProgress.percent>2){$('resume-reading').hidden=false;$('resume-reading').textContent='Resume · '+savedProgress.percent+'%';$('resume-reading').addEventListener('click',function(){var top=prose.getBoundingClientRect().top+window.scrollY;var range=Math.max(0,prose.offsetHeight-window.innerHeight);window.scrollTo({top:top+range*Math.min(100,Math.max(0,savedProgress.percent))/100,behavior:'smooth'});$('resume-reading').hidden=true;});}
  function progress(){var rect=prose.getBoundingClientRect(), total=Math.max(1,prose.offsetHeight-window.innerHeight), traversed=Math.max(0,Math.min(1,-rect.top/total)),percent=Math.round(traversed*100);$('progress-bar').style.width=percent+'%';document.querySelector('.reading-progress').setAttribute('aria-valuenow',percent);if(rect.top<window.innerHeight && rect.bottom>0)save(progressKey,{chapter:progressId,percent:percent});}
  if(!isLibrary) window.addEventListener('scroll',progress,{passive:true});apply();
})();
