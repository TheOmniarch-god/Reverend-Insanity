/* Signup illustrations: existing gallery works, with per-image source links.
   The 4K files are Lanczos-resized from the published gallery images. */
(function(){
  var works=[
    ['ordinary-abyss','Ren Zu in the Ordinary Abyss · Art: Ullasseu'],
    ['snowy-encounter','An encounter in the snow · Art: Ullasseu'],
    ['art-50a6a52eb38bb16b','Artwork · Ullasseu'],
    ['art-72b9d65344526586','Artwork · Ullasseu'],
    ['qin-bai-sheng','Qin Bai Sheng · Collection: 轮回画室丶不修'],
    ['limitless','Limitless · Collection: 轮回画室丶不修'],
    ['footless-bird','The Footless Bird · Collection: OSOT'],
    ['art-b2ad05fea3aa20f5','Artwork · Collection: 瑞光Pro'],
    ['art-b1956d7919d985d7','Artwork · Collection: 瑞光Pro']
  ];
  var panel=document.querySelector('.signup-welcome'),credit=document.getElementById('signup-art-credit'),control=document.getElementById('signup-art-pause');
  if(!panel||!credit||!control)return;
  var index=0,timer=null,sequence=0,motion=window.matchMedia('(prefers-reduced-motion: reduce)'),paused=motion.matches;
  function active(){return /^\/wiki\/(?:signup|account)\/?$/.test(location.pathname)&&!document.hidden&&panel.closest('.profile-panel').classList.contains('is-guest')}
  function label(){control.textContent=paused?'Play artwork':'Pause artwork';control.setAttribute('aria-pressed',String(paused));}
  function stop(){if(timer!==null){clearInterval(timer);timer=null}sequence++;}
  function advance(){var next=(index+1)%works.length,work=works[next],token=++sequence,img=new Image();img.onload=function(){if(token!==sequence||!active()||paused)return;panel.style.backgroundImage='linear-gradient(180deg,rgba(15,10,8,.5),rgba(15,10,8,.12) 45%,rgba(15,10,8,.82)),url("/assets/community/signup-'+work[0]+'-4k.webp")';credit.href='/wiki/gallery-file-'+work[0]+'/';credit.textContent=work[1]+' ↗';index=next};img.onerror=function(){if(token===sequence)index=next};img.src='/assets/community/signup-'+work[0]+'-4k.webp';}
  function sync(){if(!active()||paused){stop();return}if(timer===null)timer=setInterval(advance,30000)}
  control.addEventListener('click',function(){paused=!paused;label();sync()});
  document.addEventListener('visibilitychange',sync);window.addEventListener('route',sync);
  new MutationObserver(sync).observe(panel.closest('.profile-panel'),{attributes:true,attributeFilter:['class']});
  if(motion.addEventListener)motion.addEventListener('change',function(e){if(e.matches){paused=true;label();sync()}});
  label();sync();
})();
