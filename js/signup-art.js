/* Existing credited gallery works used as the signup background. */
(function(){
  var works=[
    ['ordinary-abyss','Ren Zu in the Ordinary Abyss · Art: Ullasseu','/assets/community/signup-ordinary-abyss-4k.webp','#d5ad70','center center'],
    ['art-50a6a52eb38bb16b','Artwork · Ullasseu','/assets/community/signup-art-50a6a52eb38bb16b-4k.webp','#ef9d9d','center top'],
    ['qin-bai-sheng','Qin Bai Sheng · Collection: 轮回画室丶不修','/assets/community/signup-qin-bai-sheng-4k.webp','#b9cbec','center top'],
    ['art-fe81d74cd67de1b6','Day 9: Changing Fate (Wide) · Art: Skiddy','/assets/collection/art-fe81d74cd67de1b6.webp','#dfaa78','center top'],
    ['art-9c1ef178ae990f27','Day 7: Spectral Soul Demon Venerable · Art: Skiddy','/assets/collection/art-9c1ef178ae990f27.webp','#c9a4db','center top'],
    ['art-6190ebdf48aa65a4','Day 6: Hu Immortal Blessed Land · Art: Skiddy','/assets/collection/art-6190ebdf48aa65a4.webp','#a6d4b0','center top'],
    ['art-a6fdcd78c589307b','Day 8: Sword Immortal Bo Qing · Art: Skiddy','/assets/collection/art-a6fdcd78c589307b.webp','#acc7e0','center top'],
    ['art-46db0bee44bb284e','Day 3: Fang Yuan & Bai Ning Bing · Art: Skiddy','/assets/collection/art-46db0bee44bb284e.webp','#d6d074','center 22%'],
    ['art-0ac02e21a25659c0','Man-Beast Life Burial Gu · Collection: 轮回画室丶不修','/assets/collection/art-0ac02e21a25659c0.webp','#f29b86','center top']
  ];
  var panel=document.querySelector('.signup-welcome'),credit=document.getElementById('signup-art-credit');
  if(!panel||!credit)return;
  var profile=panel.closest('.profile-panel'),index=0,timer=null,sequence=0,motion=window.matchMedia('(prefers-reduced-motion: reduce)'),paused=motion.matches;
  function apply(work){profile.style.setProperty('--signup-art-image','url("'+work[2]+'")');profile.style.setProperty('--signup-accent',work[3]);profile.style.setProperty('--signup-art-position',work[4]);credit.href='/wiki/gallery-file-'+work[0]+'/';credit.textContent=work[1]+' ↗';}
  function active(){return /^\/wiki\/(?:signup|account)\/?$/.test(location.pathname)&&!document.hidden&&profile.classList.contains('is-guest')}
  function stop(){if(timer!==null){clearInterval(timer);timer=null}sequence++;}
  function advance(){var next=(index+1)%works.length,work=works[next],token=++sequence,img=new Image();img.onload=function(){if(token!==sequence||!active()||paused)return;apply(work);index=next};img.onerror=function(){if(token===sequence)index=next};img.src=work[2];}
  function sync(){if(!active()||paused){stop();return}if(timer===null)timer=setInterval(advance,10000)}
  apply(works[0]);document.addEventListener('visibilitychange',sync);window.addEventListener('route',sync);
  new MutationObserver(sync).observe(profile,{attributes:true,attributeFilter:['class']});
  if(motion.addEventListener)motion.addEventListener('change',function(e){paused=e.matches;sync()});
  sync();
})();
