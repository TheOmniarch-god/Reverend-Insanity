/* Existing credited gallery works used as the signup background. */
(function(){
  var works=[
    ['ordinary-abyss','Ren Zu in the Ordinary Abyss · Art: Ullasseu','/assets/community/signup-clean-ordinary-abyss-4k.webp','#ba913f','center center'],
    ['art-50a6a52eb38bb16b','Artwork · Ullasseu','/assets/community/signup-clean-art-50a6a52eb38bb16b-4k.webp','#901513','center top'],
    ['qin-bai-sheng','Qin Bai Sheng · Collection: 轮回画室丶不修','/assets/community/signup-clean-qin-bai-sheng-4k.webp','#9d9d9d','center top'],
    ['art-fe81d74cd67de1b6','Day 9: Changing Fate (Wide) · Art: Skiddy','/assets/community/signup-clean-art-fe81d74cd67de1b6-4k.webp','#6e151d','center top'],
    ['art-9c1ef178ae990f27','Day 7: Spectral Soul Demon Venerable · Art: Skiddy','/assets/community/signup-clean-art-9c1ef178ae990f27-4k.webp','#384558','center top'],
    ['art-6190ebdf48aa65a4','Day 6: Hu Immortal Blessed Land · Art: Skiddy','/assets/community/signup-clean-art-6190ebdf48aa65a4-4k.webp','#c7d27c','center top'],
    ['art-a6fdcd78c589307b','Day 8: Sword Immortal Bo Qing · Art: Skiddy','/assets/community/signup-clean-art-a6fdcd78c589307b-4k.webp','#486269','center top'],
    ['art-46db0bee44bb284e','Day 3: Fang Yuan & Bai Ning Bing · Art: Skiddy','/assets/community/signup-clean-art-46db0bee44bb284e-4k.webp','#9f9929','center 22%'],
    ['art-0ac02e21a25659c0','Man-Beast Life Burial Gu · Collection: 轮回画室丶不修','/assets/community/signup-clean-art-0ac02e21a25659c0-4k.webp','#922219','center top'],
    ['art-b3006c033e8c92b3','The Feathermen, Freedom, and Love · Art: Skiddy','/assets/community/signup-clean-art-b3006c033e8c92b3-4k.webp','#597982','center center'],
    ['art-eb6c200bb6b10d3c','Fang Yuan’s Perseverance · Art: Skiddy','/assets/community/signup-clean-art-eb6c200bb6b10d3c-4k.webp','#617984','center center']
  ];
  var panel=document.querySelector('.signup-welcome'),credit=document.getElementById('signup-art-credit');
  if(!panel||!credit)return;
  var profile=panel.closest('.profile-panel'),index=0,timer=null,sequence=0,motion=window.matchMedia('(prefers-reduced-motion: reduce)'),paused=motion.matches;
  function apply(work){document.documentElement.style.setProperty('--signup-current-accent',work[3]);document.documentElement.style.setProperty('--signup-current-art','url("'+work[2]+'")');document.documentElement.style.setProperty('--signup-current-position',work[4]);var c=work[3].slice(1),l=(parseInt(c.slice(0,2),16)*299+parseInt(c.slice(2,4),16)*587+parseInt(c.slice(4,6),16)*114)/1000;profile.style.setProperty('--signup-ink',l<150?'#fff':'#17120a');document.documentElement.style.setProperty('--signup-current-ink',l<150?'#fff':'#17120a');profile.style.setProperty('--signup-art-image','url("'+work[2]+'")');profile.style.setProperty('--signup-accent',work[3]);profile.style.setProperty('--signup-art-position',work[4]);credit.href='/wiki/gallery-file-'+work[0]+'/';credit.textContent=work[1]+' ↗';}
  function active(){return /^\/wiki\/(?:signup|account)\/?$/.test(location.pathname)&&!document.hidden&&profile.classList.contains('is-guest')}
  function stop(){if(timer!==null){clearInterval(timer);timer=null}sequence++;}
  function advance(){var next=(index+1)%works.length,work=works[next],token=++sequence,img=new Image();img.onload=function(){if(token!==sequence||!active()||paused)return;apply(work);index=next};img.onerror=function(){if(token===sequence)index=next};img.src=work[2];}
  function sync(){if(!active()||paused){stop();return}if(timer===null)timer=setInterval(advance,10000)}
  apply(works[0]);document.addEventListener('visibilitychange',sync);window.addEventListener('route',sync);
  new MutationObserver(sync).observe(profile,{attributes:true,attributeFilter:['class']});
  if(motion.addEventListener)motion.addEventListener('change',function(e){paused=e.matches;sync()});
  sync();
})();
