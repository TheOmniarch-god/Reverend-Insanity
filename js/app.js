/* ---- clean URLs: real paths like /wiki/chapter-9 (no #). Legacy /wiki/... links are rewritten on load. ---- */
function hashOf(){
  var p = location.pathname;
  if(p && p !== '/' && p !== '/index.html' && !/^\/mainpage\/?$/.test(p)) return '#' + p.replace(/\/+$/,'');
  return location.hash || '';
}
function goTo(h){
  var path = (!h || h === '#main' || h === '#') ? '/mainpage/' : (h.charAt(0) === '#' ? h.slice(1) : h);
  if(path !== location.pathname) history.pushState(null, '', path);
  window.dispatchEvent(new Event('route'));
}
if('scrollRestoration' in history) history.scrollRestoration = 'manual';
(function(){
  if(location.hash.indexOf('#/') === 0){ history.replaceState(null, '', location.hash.slice(1)); }
  document.addEventListener('click', function(e){
    if(e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if(!a) return;
    var h = a.getAttribute('href');
    if(h === '#main' || h.indexOf('#/') === 0 || h.indexOf('/wiki/') === 0){ e.preventDefault(); goTo(h); window.scrollTo(0,0); }
  });
  window.addEventListener('popstate', function(){ window.dispatchEvent(new Event('route')); });
  window.addEventListener('hashchange', function(){ if(location.hash.indexOf('#/')===0){ history.replaceState(null, '', location.hash.slice(1)); window.dispatchEvent(new Event('route')); } });
})();
(function(){
  var S = window.OMNIARCH_STATE, A = window.OMNIARCH_ARTICLES;
  var fmt = function(n){ return n.toLocaleString('en-US'); };
  var esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };

  /* spoiler-free narrator briefs, one per typeset chapter; the bench adds new entries as chapters are typeset */
  var BRIEFS = {
    1:'Fang Yuan faces a siege as the Gu Yue Clan prepares for the Aperture Opening Ceremony (Ch. 1).',
    2:'Fang Yuan considers his situation, his memories and the family that raised him (Ch. 2).',
    3:'On the morning of the ceremony, Fang Yuan encounters Shen Cui and Fang Zheng in their uncle and aunt’s household (Ch. 3).',
    4:'The Gu Yue Clan gathers its fifteen-year-olds for the Aperture Opening Ceremony (Ch. 4).',
    5:'The ceremony continues alongside a legend of Ren Zu and the Gu he encounters (Ch. 5).',
    6:'The Gu Yue elders respond to the results of the brothers’ aptitude tests (Ch. 6).',
    7:'At the academy, Gu Yue Shi teaches the students about cultivation and recounts the clan’s story of the Flower-Wine Monk (Ch. 7).',
    8:'Academy students enter the Gu chamber to choose their first Gu (Ch. 8).',
    9:'Gu Yue Dong Tu and his wife discuss the future of their nephews, Fang Yuan and Fang Zheng (Ch. 9).',
    10:'Rain interrupts Fang Yuan’s search as he begins the work of refining a Gu (Ch. 10).',
    11:'Shen Cui visits Fang Yuan, who later goes to the Gu Yue Village inn (Ch. 11).',
    12:'At the inn, an encounter over Green Bamboo Wine reveals tensions between a Gu Master and a group of hunters (Ch. 12).',
    13:'Fang Yuan searches a moonlit bamboo grove for the Liquor Worm, weighing the costs and uncertainties of his gamble (Ch. 13).',
    14:'Fang Yuan follows the Liquor Worm through a waterfall into a hidden chamber, where he finds remains—and an unexpected threat (Ch. 14).',
    15:'A scene in the hidden chamber draws Fang Yuan into the Gu Yue Clan’s history (Ch. 15).',
    16:'Fang Yuan examines what the hidden chamber reveals about Flower-Wine Monk and the Gu Yue Clan’s history (Ch. 16).',
    17:'Fang Yuan begins refining the Liquor Worm and faces the effort and resources the task demands (Ch. 17).'
  };
  // Chapter-by-chapter notes are confined to the sourced translation available here.
  var CHAPTER_SUMMARIES = {
    1:'Surrounded by enemies who demand the Spring Autumn Cicada, Fang Yuan faces death without regret. The narrative then turns to the Gu Yue clan preparing for its Aperture Opening Ceremony. Fang Yuan awakens in his younger body and realises the Cicada has carried him five hundred years into the past (Ch. 1).',
    2:'Fang Yuan considers the price and consequences of the Spring Autumn Cicada and the advantage his memories give him. Back in Gu Yue Village, he reflects on his orphaned childhood, his brother Fang Zheng, and the aunt and uncle who control their inheritance (Ch. 2).',
    3:'On the morning of the ceremony, Fang Yuan dismisses Shen Cui and observes how differently the household treats the two brothers. With the perspective of his former life, he recognises the discord fostered between them, but chooses to focus on his own aims rather than merely settling old grievances (Ch. 3).',
    4:'The clan gathers its fifteen-year-olds for the Aperture Opening Ceremony. As candidates are tested, Fang Yuan watches the results and considers the clan’s rival Chi and Mo lineages, including what he remembers about Chi Cheng’s concealed aptitude (Ch. 4).',
    5:'The ceremony is interwoven with a tale of Ren Zu and the Gu of Strength, Wisdom and Hope. Fang Yuan walks through the field of Hope Gu; at his twenty-seventh step his aperture opens, a first step toward cultivation (Ch. 5).',
    6:'The elders react with disappointment to Fang Yuan’s Grade C aptitude. Fang Zheng, long overshadowed by his brother, reaches Grade A instead, and the clan’s leading figures compete to claim and nurture him (Ch. 6).',
    7:'At the academy the elder introduces the nine revolutions of Gu Masters and recounts the clan’s version of the Flower-Wine Monk’s story. Fang Yuan searches for the Liquor Worm associated with the Monk’s hidden inheritance; the students are then tasked with choosing and refining their vital Gu (Ch. 7).',
    8:'The students visit the Gu chamber to select their first Gu. Fang Yuan continues spending on wine for his search while Fang Zheng adjusts to his new status and struggles with the changing balance between the brothers (Ch. 8).',
    9:'Gu Yue Dong Tu and his wife favour their nephew Fang Zheng, giving him resources and drawing him closer to the household. Their conversation reveals their concern over the inheritance left by Fang Yuan and Fang Zheng’s parents, while Fang Yuan’s distance from the family grows (Ch. 9).',
    10:'With his search delayed by rain, Fang Yuan begins refining the Moonlight Gu. The effort shows how aptitude and primeval stones affect refinement: his Grade C reserves and limited money put him at a disadvantage in the academy’s contest. Shen Cui arrives at his door as the rain eases (Ch. 10).',
    11:'Fang Yuan recognises Shen Cui’s visit as a trap and confronts her before leaving the household. At the inn he weighs the cost of refining Gu against his dwindling stones and decides to continue searching for the Liquor Worm and the Flower-Wine Monk’s trove (Ch. 11).',
    12:'At the inn, a Gu Master named Jiang Ya humiliates a group of hunters over an expensive jar of Green Bamboo Wine. Fang Yuan orders the same wine despite Jiang Ya’s warning, revealing his own status before leaving with the jar (Ch. 12).',
    13:'Fang Yuan questions the Academy Elder’s account and the inheritance story he remembers, and wonders whether the Flower-Wine Monk’s trove conceals other truths. He has too few reliable clues to settle his doubts. He pours out his jar of Green Bamboo Wine in a bamboo grove to attract the Liquor Worm. With only two primeval stones left, he decides he cannot afford another gamble. As he is about to leave, the moon emerges from behind clouds and he sees the Liquor Worm clinging to a bamboo stalk (Ch. 13).',
    14:'Fang Yuan lures the wary Liquor Worm with Green Bamboo Wine, waits until it is drunk, and follows it through the bamboo grove and a concealed crevice behind a waterfall. In a dry chamber inside the boulder, he finds dead Wine-sack Flower Gu and Rice-bag Grass Gu vines, captures the sleeping worm and uncovers a skeleton he identifies as the Flower-Wine Monk. Before he can remove the remaining vines, an unidentified voice behind him orders him not to move (Ch. 14).',
    15:'The hidden chamber shows Fang Yuan a scene from the past: the fourth Gu Yue clan leader, Gu Yue Ying Xiong, tries to poison Flower-Wine Monk and later uses Moon Shadow Gu to suppress the Monk’s primeval essence. The Monk kills Ying Xiong, fights the clan elders and escapes after clutching his abdomen. The scene conflicts with the clan account in Chapter 7, which says the fourth leader killed the Monk; it does not show what happened after the Monk fled (Ch. 15).',
    16:'Fang Yuan finds fifteen primeval stones and an Audiovisual Recording Gu in the hidden chamber. The recording shows Flower-Wine Monk’s death from the lingering effects of Moon Shadow Gu and explains how the clan’s elders concealed his defeat. Fang Yuan decides to take the recording and the trove’s other contents (Ch. 16).',
    17:'At the inn, Fang Yuan begins refining the Liquor Worm. After more than half a night of effort, less than one percent of its body has changed. He concludes that the resistance comes from Flower-Wine Monk’s lingering will and estimates that he will need at least thirty primeval stones to finish the refinement. He has seventeen, but resolves to continue (Ch. 17).'
  };

  /* ---- generate chapter articles + chapter index from the ledger ---- */
  S.chapters.forEach(function(c,i){
    var prev = S.chapters[i-1], next = S.chapters[i+1];
    var rows = [["Volume","Volume 1: Demonic Nature Never Changes"],["Number","Chapter "+c.n],["Position",(prev?"After Chapter "+prev.n:"Opens the volume")+(next?" · before Chapter "+next.n:"")]];
    var body;
    body = BRIEFS[c.n] ? [BRIEFS[c.n]] : ["A summary for this chapter is not yet available."];
    A["chapter-"+c.n] = { t:"Chapter "+c.n+": "+c.title, k:"Chapter", ib:rows, b:body,
      see:[ prev?"chapter-"+prev.n:"volume-1", next?"chapter-"+next.n:"chapters", "chapters" ],
      cat:["Chapters","Volume 1"] };
  });
  A.chapters.indexList = S.chapters.map(function(c){ return "chapter-"+c.n; });

  /* ---- category pages: every category used by an article gets its own page, with a description and its members ---- */
  function catKey(c){ return 'category-'+String(c).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }
  var CATDESC = {
    'Gu': 'Gu are the true essence of heaven and earth, refined, cultivated and used by Gu Masters. Articles here cover individual Gu and how they are used.',
    'Legendary': 'Legendary Gu are the rarest and most storied Gu of the novel, whose names carry weight across the world.',
    'Myth': 'Myth gathers the legends, mythic figures and parables of the Gu world, including the companion scripture The Legends of Ren Zu.',
    'Concepts': 'Abstract ideas and systems in the story. This is a cross-cutting classification, not a glossary or a catch-all for every subject; cultivation is one of its branches.',
    'Cultivation': 'Cultivation covers the ranks, methods and paths by which Gu Masters grow in power.',
    'Characters': 'Characters are the people of the story: protagonists, clan members, masters and others.',
    'Men': 'Male characters identified in the story. This is not a category for all humans.',
    'Gu Yue Clan': 'Characters identified with the Gu Yue Clan. Household service or marriage alone does not establish clan membership.',
    'Gu Masters': 'Characters identified as Gu Masters in the chapters covered by the encyclopedia.',
    'Objects': 'Physical objects and collections of property, including food and drink, possessions and treasures. Resources and inheritances overlap with this category but are not always physical objects.',
    'Materials and resources': 'Materials and resources found in the Gu world.',
    'Inheritances': 'Legacies and property passed on or left for discovery, including hidden inheritances. An inheritance may contain more than physical objects.',
    'Treasures': 'Individual treasures and caches, distinct from the general idea of an inheritance.',
    'Food and drink': 'Foods and drinks documented in the story.',
    'Organizations': 'Clans, factions and other organised groups in the story.',
    'Living world': 'Plants and creatures of the story. Gu and people have their own main categories.',
    'Creatures': 'Animals and other creatures documented in the story, separate from Gu.',
    'Plants': 'Plants documented in the story.',
    'Cultivation anatomy': 'Apertures, primeval essence and related foundations of cultivation.',
    'Cultivation practices': 'Practices used in cultivation, including the refinement of Gu.',
    'Cultivation ranks': 'The ranks and stages of cultivation.',
    'Social paths': 'Broad social paths described in the story, distinct from named organizations or specialized cultivation disciplines.',
    'Buildings and institutions': 'Buildings and institutions documented as places in the story.',
    'Settlements': 'Villages and other settlements documented in the story.',
    'Natural places': 'Mountains, fields, springs and other natural places.',
    'Mythic figures': 'Figures appearing in the legends of the Gu world.',
    'Property': 'Property and estates documented in the encyclopedia.',
    'Hidden inheritances': 'Concealed legacies documented in the encyclopedia; individual caches may also be categorised as treasures.',
    'Demonic Path': 'The Demonic Path is the road the protagonist walks without compromise.',
    'Bai Clan': 'The Bai clan is one of the clans of the Gu world, with its own members and history.',
    'Locations': 'Locations are the places of the Gu world, from clan lands to regions, mountains and cosmic realms.',
    'Cosmology': 'Cosmology covers the structure of the heavens, the world and the origins of things.',
    'Clans': 'Clans are the families and organisations of the Gu world, each with its own lineage and inheritance.',
    'Factions': 'Factions are the powers and alliances that shape the politics of the Gu world.',
    'Paths': 'Paths are the cultivation roads followed by Gu Masters, each with its own philosophy and rules.',
    'Works': 'Books and related texts, including 《Gu Zhen Ren》 and The Legends of Ren Zu.',
    'Volumes': 'The volumes of 《Gu Zhen Ren》 and their chapters.',
    'Volume 1': 'Demonic Nature Never Changes is the first volume of 《Gu Zhen Ren》.',
    'Gu Zhen Ren': '《Gu Zhen Ren》 is the novel by Gu Zhen Ren.',
    'Front matter': 'Front matter is the material that opens the book: prefaces and the author’s own words.',
    'Timeline': 'Events in the story and milestones in the novel’s publication.',
    'Glossary': 'The glossary gathers the terms and names of the Gu world, with short explanations.',
    'Community': 'Community covers the readers’ spaces: the Discord clan hall, the channels and the discussion.',
    'People': 'People covers the people behind the work and the wider world of the story.',
    'Translators': 'Translators are the people who put the novel into English.',
    'Authors': 'Authors are the people who wrote the novel and its companion works.',
    'Indexes': 'Indexes are lists that help readers find articles by topic.',
    'Events': 'Events in the story and the novel’s publication history.',
    'Rites': 'Rites are the ceremonies and rituals of the Gu world.',
    'Chapters': 'Chapter guides, listed in reading order.'
  };
  // Membership is evidence-based and independent of the category tree.
  // Keep broad direct memberships for legacy portals; add precise categories
  // only where the opening translation supports them.
  var CATEGORY_ADDITIONS = {
    'Cultivation anatomy':['aperture','primeval-sea','primeval-essence','aptitude-grades'],
    'Cultivation practices':['gu-refinement'],
    'Cultivation ranks':['nine-ranks'],
    'Materials and resources':['primeval-stones','moon-orchid'],
    'Social paths':['righteous-path','demonic-path'],
    'Food and drink':['green-bamboo-wine'],
    'Inheritances':['hidden-inheritances','fang-lineage-inheritance'],
    'Hidden inheritances':['flower-wine-monk-treasure'],
    'Treasures':['flower-wine-monk-treasure'],
    'Organizations':['gu-yue-clan','bai-clan'],
    'Buildings and institutions':['gu-yue-village-inn','gu-yue-academy','gu-chamber','gu-yue-clan-leaders-pavilion'],
    'Settlements':['gu-yue-village','xiong-village','bai-village'],
    'Natural places':['qing-mao-mountain','flower-field','spirit-spring'],
    'Mythic figures':['ren-zu'],
    'Myth':['hope-gu'],
    'Men':['fang-yuan','fang-zheng','gu-yue-dong-tu','ren-zu']
  };
  Object.keys(CATEGORY_ADDITIONS).forEach(function(category){CATEGORY_ADDITIONS[category].forEach(function(k){
    if(A[k] && (A[k].cat||[]).indexOf(category)<0) (A[k].cat=A[k].cat||[]).push(category);
  });});
  // Household service or marriage alone does not establish clan membership.
  ['shen-cui','granny-shen','gu-yue-aunt'].forEach(function(k){if(A[k]) A[k].cat=(A[k].cat||[]).filter(function(c){return c!=='Gu Yue Clan';});});
  // In the legend the Predicaments are allegorical; do not assume they are
  // an actual animal species. The spring is a place, not a cultivation system.
  if(A.predicaments) A.predicaments.cat=A.predicaments.cat.filter(function(c){return c!=='Creatures';});
  if(A['spirit-spring']) A['spirit-spring'].cat=A['spirit-spring'].cat.filter(function(c){return c!=='Cultivation';});
  ['righteous-path','demonic-path'].forEach(function(k){if(A[k]) A[k].cat=A[k].cat.filter(function(c){return c!=='Factions';});});
  // Preserve the existing Factions route even before group articles are filed.
  var catMembers = {'Factions':[]};
  Object.keys(A).forEach(function(k){
    (A[k].cat||[]).forEach(function(c){ (catMembers[c] = catMembers[c] || []).push(k); });
  });
  // Multiple parents are allowed, but only when each is a true broader class.
  // Pages are not recursively copied into parents; direct members remain distinct.
  var CATEGORY_PARENTS = {
    'Gu Masters':['Characters'], 'Men':['Characters'], 'Mythic figures':['Characters','Myth'],
    'Gu Yue Clan':['Characters'], 'Bai Clan':['Characters'],
    'Cultivation anatomy':['Cultivation'], 'Cultivation practices':['Cultivation'], 'Cultivation ranks':['Cultivation'],
    'Paths':['Cultivation'], 'Social paths':['Concepts'], 'Cultivation':['Concepts'], 'Cosmology':['Concepts'],
    'Buildings and institutions':['Locations'], 'Settlements':['Locations'], 'Natural places':['Locations'],
    'Clans':['Organizations'], 'Factions':['Organizations'],
    'Creatures':['Living world'], 'Plants':['Living world'],
    'Food and drink':['Objects'], 'Property':['Objects'],
    'Treasures':['Objects'], 'Hidden inheritances':['Inheritances'],
    'Volumes':['Works'], 'Chapters':['Works'], 'Front matter':['Works'],
    'Volume 1':['Chapters'], 'Authors':['People']
  };
  // Parents with no direct members still have meaningful, navigable children.
  Object.keys(CATEGORY_PARENTS).forEach(function(child){ if(catMembers[child]) CATEGORY_PARENTS[child].forEach(function(parent){catMembers[parent]=catMembers[parent]||[];}); });
  Object.keys(catMembers).forEach(function(c){
    var key = catKey(c), mem = catMembers[c].filter(function(k){ return k !== key; });
    var desc = CATDESC[c] || ('Pages filed under '+c+'.');
    var parents=(CATEGORY_PARENTS[c]||[]).filter(function(parent){return !!catMembers[parent];});
    var children=Object.keys(CATEGORY_PARENTS).filter(function(child){return catMembers[child] && CATEGORY_PARENTS[child].indexOf(c)>=0;}).map(catKey);
    A[key] = { t:'Category: '+c, k:'Category', b:[desc],
      ib:[['Pages', String(mem.length)], ['Name', c]], members: mem, subcategories:children, see: [], cat: parents };
  });

  // Preserve old links to the former category without exposing outdated terminology.
  if(A['category-indexes']) A['category-portals']=Object.assign({},A['category-indexes'],{t:'Browse indexes'});

  // Private account tools have their own route, not a popover.
  A.account={t:'Your account',k:'Index',index:'account',b:['Manage your account and community tools.'],ib:[],see:[],cat:[]};
  A.signup={t:'Create an account',k:'Index',index:'account',b:['Join the Gu Zhen Ren community.'],ib:[],see:[],cat:[]};
  ['notifications','sandbox','watchlist','contributions','edit'].forEach(function(name){A['account-'+name]={t:name.charAt(0).toUpperCase()+name.slice(1),k:'Index',index:'account',b:['Your private account tools.'],ib:[],see:[],cat:[]};});
  function isAccountRoute(slug){return slug==='account'||slug==='signup'||/^account-(notifications|sandbox|watchlist|contributions|edit)$/.test(slug);}

  // Community profiles are registered before export so each has a real, shareable route.
  var COMMUNITY_PROFILES = {
    'community-webnovel': {title:'Webnovel', type:'Books & comics', image:'/assets/community/webnovel-logo.png', site:'https://www.webnovel.com/', description:'Read Reverend Insanity on Webnovel.', projects:[
      {title:'Reverend Insanity', type:'COMIC · RANHUI CULTURE', image:'/assets/inline/ranhui-webnovel-cover.webp', url:'https://www.webnovel.com/comic/reverend-insanity_16914029906866101'},
      {title:'Reverend Insanity', type:'ENGLISH NOVEL', image:'/assets/inline/ri-cover.jpg', url:'https://www.webnovel.com/book/7996858406002505/'},
      {title:'Reverend Insanity', type:'GERMAN EDITION', image:'/assets/inline/ri-cover.jpg', url:'https://en.webnovel.com/book/31307176808182105'}]},
    'community-omniarch': {title:'The Omniarch', type:'Archive & projects', image:'/assets/inline/omniarch-logo-gold.webp', site:'https://theomniarch.com.ng/', description:'A personal archive for fiction, translation and creative projects.', projects:[
      {title:'The Omniarch', type:'PERSONAL WEBSITE', image:'/assets/inline/omniarch-spotlight.webp', url:'https://theomniarch.com.ng/'},
      {title:'Reverend Insanity', type:'TRANSLATION READER', image:'/assets/inline/ri-cover.jpg', url:'https://ri.theomniarch.com.ng/'},
      {title:'The Legends of Ren Zu', type:'COMPANION READER', image:'/assets/inline/art-the-legends-of-ren-zu.webp', url:'https://thelegendsofrenzu.theomniarch.com.ng/', credit:'Artwork: Kodoku Studio'},
      {title:'Fan-Made Donghua', type:'VIDEO · 纵横AIGC', image:'https://i.ytimg.com/vi/e8SkqCzoqDs/maxresdefault.jpg', url:'https://www.youtube.com/watch?v=e8SkqCzoqDs'}], socials:[['YouTube','https://www.youtube.com/@GodofPeakFiction'],['TikTok','https://www.tiktok.com/@GodOfPeakFiction'],['X','https://x.com/GodofPeakFic'],['Discord','https://discord.gg/UgwTKn4sQf']]},
    'community-kodoku': {title:'Kodoku Studio', type:'Fan manhua', image:'/assets/collection/art-5c74a5ce3b04e09d.webp', site:'https://kodokustudio.com/manhua/reverend-insanity-manhwa-en/', description:'A fan-led Reverend Insanity adaptation.', projects:[{title:'Reverend Insanity', type:'FAN MANHUA', image:'/assets/collection/art-5c74a5ce3b04e09d.webp', url:'https://kodokustudio.com/manhua/reverend-insanity-manhwa-en/',credit:'Artwork: Kodoku Studio'}]},
    'community-reddit': {title:'Reddit', type:'Discussion', image:'/assets/community/reddit-logo.png', site:'https://www.reddit.com/r/ReverendInsanity/', description:'Community discussion and fan creations.', projects:[{title:'r/ReverendInsanity', type:'COMMUNITY', image:'/assets/community/reddit-logo.png', url:'https://www.reddit.com/r/ReverendInsanity/'},{title:'r/NeverEndInsanity', type:'COMMUNITY', image:'/assets/community/reddit-logo.png', url:'https://www.reddit.com/r/NeverEndInsanity/'}]},
    'community-infinite-aperture': {title:'Infinite Aperture', type:'Fan game', image:'https://i.ytimg.com/vi/lSFNtn0N0_s/hqdefault.jpg', site:'https://discord.com/channels/1542846232815341569/1549502947027583046', description:'A fan-made Roblox project inspired by Reverend Insanity. Access and development details can change; follow the project’s channels for current information.', projects:[{title:'Infinite Aperture gameplay preview', type:'FAN GAME · VIDEO', image:'https://i.ytimg.com/vi/lSFNtn0N0_s/hqdefault.jpg', url:'https://www.youtube.com/watch?v=lSFNtn0N0_s',credit:'Preview: Dostoevsky, Fyodor / YouTube'}],socials:[['Discord channel','https://discord.com/channels/1542846232815341569/1549502947027583046'],['TikTok','https://www.tiktok.com/@infiniteaperturee']]},
    'community-saga-of-gu': {title:'Saga of Gu', type:'Companion wiki', image:'/assets/inline/saga-of-gu.svg', site:'https://sagaofgu.com', description:'A companion wiki for the Gu world.', projects:[{title:'Saga of Gu', type:'WIKI', image:'/assets/inline/saga-of-gu.svg', url:'https://sagaofgu.com'}],socials:[['Discord channel','https://discord.com/channels/1533739700941095036/1564533989736456244']]},
    'community-gu-art': {title:'Gu Zhen Ren Art', type:'Art community', image:'/assets/inline/art-gu-zhen-ren.webp', site:'https://discord.com/channels/1408047207575453796/1408076789582135307', description:'A community for Gu Zhen Ren art.', projects:[{title:'Gu Zhen Ren Art', type:'DISCORD CHANNEL', image:'/assets/inline/art-gu-zhen-ren.webp', url:'https://discord.com/channels/1408047207575453796/1408076789582135307',credit:'Artwork: mc人祖'}]},
    'community-readers-discord': {title:'Heaven', type:'The Omniarch community', image:'/assets/inline/discord-heaven.webp', site:'https://discord.gg/UgwTKn4sQf', description:'Join the translation team and meet The Omniarch community.', projects:[{title:'Heaven', type:'THE OMNIARCH COMMUNITY', image:'/assets/inline/discord-heaven.webp', url:'https://discord.gg/UgwTKn4sQf'}],socials:[['YouTube','https://www.youtube.com/@Oudenarch']]},
    'community-immortal-gu-land': {title:'Immortal Gu Land', type:'Translation community', image:'https://cdn.discordapp.com/icons/344030613663252481/a_59f546468f2c4c709c5ed6c936277a25.png?size=512', site:'https://discord.com/channels/344030613663252481/390202548121894912', description:'Visit Skyfarrow and ChibiGeneral, the first translators of Gu Zhen Ren.', projects:[{title:'Reverend Insanity', type:'ZELSKY TRANSLATIONS', image:'/assets/inline/ri-cover.jpg', url:'https://zelskytranslations.wordpress.com/novels/reverend-insanity/'}],socials:[['Discord channel','https://discord.com/channels/344030613663252481/390202548121894912']]}
  };
  Object.keys(COMMUNITY_PROFILES).forEach(function(slug){var p=COMMUNITY_PROFILES[slug];A[slug]={t:p.title,k:'Index',index:'community-profile',b:[p.description],ib:[],see:['community'],cat:[]};});

  var ARCHIVE_WRITINGS=[
      {id:'326',title:'Statement and Apology Regarding the Inappropriate Plot in Volume 2, Chapter 27',type:'Statement',url:'https://tw.hjwzw.com/Book/Read/32808,6827762',spoiler:true},
      {id:'1318',title:'Half-year review: some thoughts from the heart',type:'Reflection',url:'https://tw.hjwzw.com/Book/Read/32808,11831230',translated:true},
      {id:'1403',title:'August signed postcard giveaway',type:'Announcement',url:'https://tw.hjwzw.com/Book/Read/32808,11999963'},
      {id:'1753',title:'Written Before Going VIP: I Won’t Let You Down!',type:'Reflection',url:'https://www.69shuba.com/txt/1364/4698078',caution:'This text is based on the 69 Shuba copy. The Golden House EPUB preserves a damaged version under a different, mismatched giveaway heading.'},
      {id:'1998',title:'First crowdfunding event: preliminary list',type:'List',url:'https://tw.hjwzw.com/Book/Read/32808,13349962'},
      {id:'2060',title:'Gu Zhen Ren is not a dark novel',type:'Essay',url:'https://tw.hjwzw.com/Book/Read/32808,14838701',spoiler:true,caution:'This text is attributed to Gu Zhen Ren in the supplied EPUB; its authorship, text and original date have not been independently verified.'},
      {id:'2218',title:'Changes to the supporter group policy',type:'Announcement',url:'https://tw.hjwzw.com/Book/Read/32808,16025097'},
      {id:'2250',title:'Reflections on a full-platform recommendation',type:'Reflection',url:'https://tw.hjwzw.com/Book/Read/32808,16771367',spoiler:true},
      {id:'2272',title:'Questions and answers on the later writing of Gu Zhen Ren',type:'Essay',url:'https://tw.hjwzw.com/Book/Read/32808,16831672',spoiler:true}
    ];
  ARCHIVE_WRITINGS.forEach(function(w){A['author-writing-'+w.id]={t:w.title,k:'Index',index:'author-writing',writingId:w.id,b:['A writing attributed to Gu Zhen Ren.'],ib:[],see:[],cat:[]};});

  A['authors-archive']={t:'Author’s Archive',k:'Index',index:'author-archive',b:['An expanding, source-aware archive of notes and statements attributed to Gu Zhen Ren.'],ib:[],see:[],cat:[]};

  // Quote-house routes are real, refreshable pages, not inline expanding panels.
  for(var qv=1;qv<=6;qv++) A['quotes-volume-'+qv]={t:'Volume '+qv+' · Quotes',k:'Index',index:'quote-volume',b:[],ib:[],see:[],cat:[]};
  [['fang-yuan','Fang Yuan’s monologues'],['about','On Fang Yuan'],['voices','Other characters'],['poems','Poems & verse'],['scenery','Scenery & poetic writing']].forEach(function(item){A['quotes-volume-1-'+item[0]]={t:item[1]+' · Volume 1 Quotes',k:'Index',index:'quote-volume',b:[],ib:[],see:[],cat:[]};});

  /* ---- growth counters on the main page ---- */
  var typeset = S.chapters.length;
  var stats = document.getElementById('browse-stats');
  if(stats) stats.textContent = typeset+' chapters typeset of '+fmt(S.total)+' · '+S.parables+' parables of Ren Zu in the companion scripture';

  /* ---- wiki router ---- */
  /* One skip link, two mutually exclusive views: it must point at whichever one
     is on screen, or it silently does nothing on every article. */
  var skipLink = document.querySelector('.skip-link');
  function setSkipTarget(view){
    if(!skipLink || !view || !view.id) return;
    skipLink.setAttribute('href', '#' + view.id);
  }
  var mainView = document.getElementById('main-view'),
      wikiView = document.getElementById('wiki-view'),
      articleEl = document.getElementById('wiki-article'),
      crumbEl = document.getElementById('crumb-here'),
      retrievedEl = document.getElementById('wiki-retrieved');

  function displayTitle(slug,title){return slug==='reverend-insanity' ? '《Gu Zhen Ren》' : title;}
  function link(slug,label){ return '<a href="/wiki/'+slug+'">'+esc(label||displayTitle(slug,A[slug].t))+'</a>'; }

  function indexBlock(kind){
    var keys = Object.keys(A).filter(function(k){ return (A[k].cat||[]).some(function(c){return c.toLowerCase()===kind;}) || k.indexOf('chapter-')===0&&kind==='chapters'; });
    if(kind==='chapters') keys = (A.chapters.indexList||[]).slice();
    if(!keys.length) return '';
    return '<h2>Index</h2><ul class="index-list">'+keys.map(function(k){return '<li>'+link(k)+'</li>';}).join('')+'</ul>';
  }

  var sideEl = document.getElementById('wiki-side'),
      titleEl = document.getElementById('wiki-title'),
      subEl = document.getElementById('wiki-sub'),
      talkTab = document.getElementById('talk-tab'),
      talkLabel = document.getElementById('talk-tab-label'),
      routeMode = 'article', curSlug = null;

  // A glossary is a guide to terms, not a list of every chapter or page.
  var GLOSSARY_TERMS=['gu-worm','gu-master','aperture','primeval-sea','primeval-essence','aptitude-grades','nine-ranks','gu-refinement','vital-gu','ten-great-mystical-gu','primeval-stones','hidden-inheritances','righteous-path','demonic-path','river-of-time','five-regions'];
  function indexKeys(kind){
    if(kind==='chapters') return (A.chapters.indexList||[]).slice();
    if(kind==='glossary') return GLOSSARY_TERMS.filter(function(k){return !!A[k];});
    return Object.keys(A).filter(function(k){ return A[k].k!=='Chapter' && (A[k].cat||[]).some(function(c){return c.toLowerCase()===kind;}); });
  }

  var PORTALS = [['chapters','Volumes & Chapters'],['characters','Characters'],['gu','Gu Worms'],['cultivation','Cultivation System'],['the-legends-of-ren-zu','The Legends of Ren Zu'],['locations','Locations & World'],['clans','Clans & Sects'],['timeline','Timeline & History'],['gallery','Gallery'],['glossary','Glossary'],['adaptations','Adaptations & Media'],['community','Community Hub']];
  function portalTabs(slug){
    if(slug.indexOf('gallery-')===0) slug='gallery';
    return '<div class="tabs-wrap"><button class="tab-arrow" data-dir="-1" aria-label="Scroll tabs left">&#8249;</button><div class="portal-tabs">'+PORTALS.map(function(t){return '<a href="/wiki/'+t[0]+'" class="'+(t[0]===slug?'on':'')+'">'+t[1]+'</a>';}).join('')+'</div><button class="tab-arrow" data-dir="1" aria-label="Scroll tabs right">&#8250;</button><input class="tab-scrollbar" type="range" min="0" max="1000" value="0" aria-label="Scroll category navigation"></div>';
  }

  // Portal directories reuse the same category graph as the encyclopedia index.
  var PORTAL_ROOTS={chapters:'Chapters',characters:'Characters',gu:'Gu',cultivation:'Cultivation','the-legends-of-ren-zu':'Myth',locations:'Locations',clans:'Organizations',timeline:'Events'};
  function catBoxes(slug){
    var root=PORTAL_ROOTS[slug], category=root&&A[catKey(root)];
    if(!category)return '';
    var children=(category.subcategories||[]).filter(function(k){return A[k]&&(A[k].members.length||A[k].subcategories.length);});
    return '<div class="tg-section-divider"><span>Explore categories</span></div><div class="portal-boxes"><div class="portal-box"><h4>Browse '+esc(root)+'</h4><ul><li>'+link(catKey(root),'All '+root)+'</li>'+children.map(function(k){return '<li>'+link(k,A[k].t.replace(/^Category: /,''))+'</li>';}).join('')+'</ul></div></div>';
  }
  function portalMembers(slug){
    var root=PORTAL_ROOTS[slug],seen={},pages={};
    function visit(key){if(seen[key]||!A[key])return;seen[key]=true;var c=A[key];(c.members||[]).forEach(function(k){if(A[k]&&A[k].k!=='Index'&&A[k].k!=='Portal'&&A[k].k!=='Category')pages[k]=true;});(c.subcategories||[]).forEach(visit);}
    if(root)visit(catKey(root));
    return Object.keys(pages);
  }

  function letterList(keys,prefix,all){
    var g={}, order=[];
    keys.filter(function(k){return A[k];}).sort(function(x,y){return A[x].t.localeCompare(A[y].t);}).forEach(function(k){
      var L=A[k].t.charAt(0).toUpperCase(); if(!g[L]){ g[L]=[]; order.push(L); } g[L].push(k);
    });
    if(all){ order='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''); order.forEach(function(L){ if(!g[L]) g[L]=[]; }); }
    return '<div class="cat-cols">'+order.map(function(L){
      var items=g[L]||[];
      var body = items.length ? '<ul class="index-list">'+items.map(function(k){return '<li>'+link(k)+'</li>';}).join('')+'</ul>' : '';
      return '<div class="cat-letter"'+(prefix?' id="'+prefix+L+'"':'')+'><h5>'+esc(L)+'</h5>'+body+'</div>';
    }).join('')+'</div>';
  }

  /* Community Hub, modelled on a wiki community portal: the portal rail first,
     then a short welcome, then the ways to get involved. Channel handles are the
     ones the community shares; the Discord invite matches the Talk banner. */
  function communityTile(slug){var p=COMMUNITY_PROFILES[slug], direct=['community-gu-art','community-immortal-gu-land','community-readers-discord'].indexOf(slug)>=0;return '<a class="community-tile" href="'+(direct?esc(p.site):'/wiki/'+slug+'/')+'"'+(direct?' target="_blank" rel="noopener noreferrer"':'')+'><span class="community-tile-art community-brand '+esc(slug)+'"><img src="'+esc(p.image)+'" alt="" loading="lazy"></span><strong>'+esc(p.title)+'</strong><small>'+esc(slug==='community-readers-discord'?'Join the Translation Team':slug==='community-immortal-gu-land'?'Visit the first translators of Gu Zhen Ren: Skyfarrow & ChibiGeneral':p.type)+(direct?' · Discord ↗':' →')+'</small></a>';}
  function renderCommunityPortal(slug,a){
    var artists=['limitless','footless-bird','volume-one-duel','ordinary-abyss'];
    // Links are independent creators, not endorsements or claims of affiliation.
    // Creators who post Reverend Insanity content repeatedly, not a one-off
    // mention. A still from a creator's own confirmed video (5th field) is
    // shown as their card image where one has been directly verified against
    // their own channel; everyone else keeps the lettered monogram rather
    // than risk a photo pulled from a web search actually being a stranger
    // who happens to share a name or handle.
    var creators=[
      ['Maxwell Rak','YouTube · commentary','https://www.youtube.com/@maxwellrak','MR','https://i.ytimg.com/vi/y1Pz-H_pXUE/hqdefault.jpg'],
      ['Beyond Morality','YouTube · analysis','https://www.youtube.com/@BeyondMorality-o2w','BM'],
      ['Yore','YouTube · chapter analysis','https://www.youtube.com/@yore-77','Y'],
      ['FictionFixer3','TikTok · fan creations','https://www.tiktok.com/@fiction0fixer3','FF'],
      ['KenKaizen','TikTok · reading reactions','https://www.tiktok.com/@kenkaizen','KK'],
      ['Hobbit','TikTok · webnovels','https://www.tiktok.com/@hobbit.webnovels','H'],
      ['Reverend Insanity (fan channel)','YouTube · fan animation','https://www.youtube.com/@reverendinsanity-anime','RI'],
      ['revinsanity','TikTok · Fang Yuan edits','https://www.tiktok.com/@revinsanity8','RV'],
      ['RIGOD','TikTok · novel discussion','https://www.tiktok.com/@reverendinsanitynovel','RG'],
      ['Nothingness','TikTok · Fang Yuan edits','https://www.tiktok.com/@renzu_31','N']
    ];
    function creatorTile(c){var art=c[4]?'<img src="'+esc(c[4])+'" alt="" loading="lazy">':esc(c[3]);return '<a class="community-tile creator-tile" href="'+esc(c[2])+'" target="_blank" rel="noopener noreferrer"><span class="community-tile-art community-monogram'+(c[4]?' creator-tile-photo':'')+'" aria-hidden="true">'+art+'</span><strong>'+esc(c[0])+'</strong><small>'+esc(c[1])+' ↗</small></a>';}
    return portalTabs(slug)+'<p class="discussion-portal-link"><a href="/wiki/discussion-center/">Visit the Discussion Center →</a></p><section class="community-hub"><header class="community-hub-heading"><span>THE WORLD BEYOND THE PAGE</span><h2>Find your community.</h2><p>Discover independent projects, readers and creators inspired by Gu Zhen Ren. External links may contain later-story spoilers.</p></header><h2 class="community-hub-label">Websites &amp; projects</h2><div class="community-tiles">'
      + ['community-webnovel','community-omniarch','community-kodoku','community-infinite-aperture','community-saga-of-gu'].map(communityTile).join('')
      + '</div><h2 class="community-hub-label">Servers &amp; groups</h2><div class="community-tiles">'
      + ['community-reddit','community-gu-art','community-readers-discord','community-immortal-gu-land'].map(communityTile).join('')
      + '</div><h2 class="community-hub-label">Creators</h2><p class="community-section-intro">A selection of voices making videos, analysis and fan creations. Their work is independent and may contain spoilers.</p><div class="community-tiles">'
      + creators.map(creatorTile).join('')
      + '</div><h2 class="community-hub-label">Artists</h2><div class="community-tiles"><a class="community-tile" href="/wiki/gallery-artists/"><span class="community-tile-art community-art-grid">'
      + artists.map(function(id){return '<img src="/assets/collection/'+id+'.webp" alt="" loading="lazy">';}).join('')+'</span><strong>Featured artists</strong><small>Explore all artists →</small></a></div><p class="community-hub-note">Artist artwork: 轮回画室丶不修, OSOT, TOUZI and Ullasseu. External spaces may contain spoilers.</p></section>';
  }
  function discussionCenterHTML(){
    return '<div class="discussion-hub"><div class="discussion-loading"><h2>Discussion Center</h2><p>Loading on-site discussions…</p><p>If discussions are unavailable, visit the <a href="/wiki/community/">Community Hub</a> for other places to talk.</p></div></div>';
  }

  function renderCommunityProfile(slug){
    var p=COMMUNITY_PROFILES[slug];
    var primaryLabel = p.site.indexOf('https://discord.com/channels/') === 0 ? 'Discord channel' : p.site.indexOf('https://discord.gg/') === 0 ? 'Join Discord' : p.site.indexOf('reddit.com/') >= 0 ? 'Visit Reddit' : 'Visit website';
    var links=[[primaryLabel,p.site]].concat((p.socials||[]).filter(function(l){return l[1]!==p.site;}));
    function profileLink(l){var brand=/discord/i.test(l[0])?'discord':/youtube/i.test(l[0])?'youtube':/tiktok/i.test(l[0])?'tiktok':l[0]==='X'?'x':/reddit/i.test(l[0])?'reddit':null;return '<a href="'+esc(l[1])+'" target="_blank" rel="noopener noreferrer">'+(brand?'<img class="community-social-icon" src="/assets/community/social/'+brand+'.svg" alt="">':'')+esc(l[0])+' ↗</a>';}
    return portalTabs('community')+'<section class="community-profile"><a class="community-back" href="/wiki/community/">← Community Hub</a><div class="community-profile-head" style="--community-cover:url(&quot;'+esc(p.image)+'&quot;)"><div class="community-profile-copy"><small>'+esc(p.type)+'</small><h2>'+esc(p.title)+'</h2><p>'+esc(p.description)+'</p><div class="community-profile-links">'+links.map(profileLink).join('')+'</div></div><img src="'+esc(p.image)+'" alt="'+esc(p.title)+'" loading="lazy"></div><h3 class="community-hub-label">Explore</h3><div class="community-project-grid">'+p.projects.map(function(item){return '<a class="community-project" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer"><span class="community-project-image"><img src="'+esc(item.image)+'" alt="" loading="lazy"></span><small>'+esc(item.type)+'</small><strong>'+esc(item.title)+'</strong>'+(item.credit?'<span>'+esc(item.credit)+'</span>':'')+'</a>';}).join('')+'</div>'+(slug==='community-reddit'?redditShelf():'')+(slug==='community-infinite-aperture'?gamePreviews()+tiktokShelf():'')+'<p class="community-hub-note">External links may contain spoilers.</p></section>';
  }

  function gamePreviews(){return '<section class="adaptation-previews"><h3 class="community-hub-label">Game previews</h3><p>A published gameplay preview; footage and availability may change as the project develops. Preview uploaded by Dostoevsky, Fyodor. The game is a fan project; this upload is not attributed to the developers.</p><div class="game-preview-player"><iframe title="Infinite Aperture gameplay preview by Dostoevsky, Fyodor" src="https://www.youtube-nocookie.com/embed/lSFNtn0N0_s?autoplay=1&amp;mute=1&amp;playsinline=1&amp;rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p>Starts muted where autoplay is supported. <a href="https://www.youtube.com/watch?v=lSFNtn0N0_s" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></p><p>For more current clips, open the project’s TikTok profile below. Social posts may contain spoilers.</p></section>';}
  function tiktokShelf(){return '<section class="community-tiktok"><h3 class="community-hub-label">Latest from TikTok</h3><p>Watch Infinite Aperture’s latest videos on TikTok.</p><button type="button" id="load-tiktok">Load TikTok profile</button> <a href="https://www.tiktok.com/@infiniteaperturee" target="_blank" rel="noopener noreferrer">Open TikTok ↗</a><div id="tiktok-embed"></div></section>';}
  function redditShelf(){return '<section class="reddit-feed"><h3 class="community-hub-label">Trending on Reddit</h3><p>Posts may contain spoilers beyond the translation. Rankings are provided by Reddit.</p><div id="reddit-week"><h4>Top this week</h4><p>Loading posts…</p></div><div id="reddit-all"><h4>Top of all time</h4><p>Loading posts…</p></div></section>';}
  function mountCommunityExtras(slug){
    if(slug==='community-infinite-aperture'){var button=document.getElementById('load-tiktok');button.addEventListener('click',function(){var el=document.getElementById('tiktok-embed');el.innerHTML='<blockquote class="tiktok-embed" cite="https://www.tiktok.com/@infiniteaperturee" data-unique-id="infiniteaperturee" data-embed-type="creator" style="max-width:780px;min-width:288px"><section><a href="https://www.tiktok.com/@infiniteaperturee">@infiniteaperturee on TikTok</a></section></blockquote>';var script=document.createElement('script');script.src='https://www.tiktok.com/embed.js';document.body.appendChild(script);button.disabled=true;button.textContent='Loading TikTok…';});}
    if(slug!=='community-reddit')return;
    ['week','all'].forEach(function(period){
      var box=document.getElementById('reddit-'+period), key='community-reddit-'+period, cached;
      function show(posts,stamp){if(!box.isConnected)return;var heading=box.querySelector('h4');box.replaceChildren(heading);var note=document.createElement('p');note.className='reddit-updated';note.textContent='Reddit ranking · updated '+new Date(stamp).toLocaleDateString();box.appendChild(note);var grid=document.createElement('div');grid.className='reddit-post-grid';posts.forEach(function(p){var a=document.createElement('a');a.className='reddit-post';a.href='https://www.reddit.com'+p.permalink;a.target='_blank';a.rel='noopener noreferrer';var tag=document.createElement('small');tag.textContent='r/ReverendInsanity · '+Number(p.score).toLocaleString()+' votes';var title=document.createElement('strong');title.textContent=p.title;a.append(tag,title);grid.appendChild(a);});box.appendChild(grid);}
      function fail(){if(!box.isConnected)return;if(cached && Array.isArray(cached.posts) && cached.posts.length){show(cached.posts,cached.stamp);return;}box.querySelector('p').innerHTML='Posts are temporarily unavailable. <a href="https://www.reddit.com/r/ReverendInsanity/top/?t='+period+'" target="_blank" rel="noopener noreferrer">View Reddit’s ranking ↗</a>';}
      try{cached=JSON.parse(localStorage.getItem(key)||'null');if(cached && Date.now()-cached.stamp<7*86400000 && Array.isArray(cached.posts) && cached.posts.length){show(cached.posts,cached.stamp);return;}}catch(e){}
      if(typeof fetch!=='function'){fail();return;}
      fetch('https://www.reddit.com/r/ReverendInsanity/top.json?t='+period+'&limit=15',{credentials:'omit'}).then(function(r){if(!r.ok)throw Error('Reddit unavailable');return r.json();}).then(function(data){var posts=data.data.children.map(function(c){return c.data;}).filter(function(p){return !p.over_18 && typeof p.title==='string' && /^\/r\/ReverendInsanity\/comments\/[a-z0-9]+\//i.test(p.permalink);}).slice(0,5).map(function(p){return {title:p.title,permalink:p.permalink,score:p.score};});if(!posts.length)throw Error('No posts');var stamp=Date.now();try{localStorage.setItem(key,JSON.stringify({stamp:stamp,posts:posts}));}catch(e){}show(posts,stamp);}).catch(fail);
    });
  }
  // Only unambiguous, editorially reviewed names are linked automatically.
  // Prefer explicit [[slug|label]] links for contextual terms such as inheritance.
  var WIKI_PROSE_NAMES = [
    ['Fang Yuan','fang-yuan'], ['Fang Zheng','fang-zheng'], ['Shen Cui','shen-cui'],
    ['Matron Shen','granny-shen'], ['Gu Yue Dong Tu','gu-yue-dong-tu'], ['Gu Yue Bo','gu-yue-clan-leader'],
    ['Gu Yue Shi','gu-yue-shi'], ['Gu Yue Mo Bei','gu-yue-mo-bei'], ['Gu Yue Chi Cheng','gu-yue-chi-cheng'],
    ['Gu Yue Mo Chen','gu-yue-mo-chen'], ['Gu Yue Chi Lian','gu-yue-chi-lian'], ['Bai Ning Bing','bai-ning-bing'],
    ['Flower-Wine Monk','flower-wine-monk'], ['Jiang Ya','jiang-ya'], ['Ren Zu','ren-zu'],
    ['Spring Autumn Cicada','spring-autumn-cicada'], ['Moonlight Gu','moonlight-gu'],
    ['Liquor Worm','liquor-worm'], ['Hope Gu','hope-gu'], ['Strength Gu','strength-gu'], ['Wisdom Gu','wisdom-gu'],
    ['Green Thatch Mountain','qing-mao-mountain'], ['Gu Yue Village','gu-yue-village'],
    ['Gu Yue Clan','gu-yue-clan'], ['Gu Yue Academy','gu-yue-academy'], ['Green Bamboo Wine','green-bamboo-wine'],
    ['Aperture Opening Ceremony','aperture-opening-ceremony'], ['River of Time','river-of-time'], ['primeval sea','primeval-sea'], ['Primeval sea','primeval-sea'], ['primeval essence','primeval-essence'], ['Primeval essence','primeval-essence'], ['primeval stones','primeval-stones'], ['Primeval stones','primeval-stones'], ['aperture','aperture'], ['Aperture','aperture'], ['aptitude','aptitude-grades'], ['Aptitude','aptitude-grades']
  ].sort(function(a,b){return b[0].length-a[0].length;});
  function proseLinker(slug){
    var seen=Object.create(null), names=WIKI_PROSE_NAMES.filter(function(item){return A[item[1]];});
    var escaped=names.map(function(item){return item[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');});
    var pattern=new RegExp('\\[\\[([a-z0-9-]+)\\|([^\\]\\n]+)\\]\\]|(?:'+escaped.join('|')+')','g');
    return function(text){
      text=String(text); var result='', last=0, match;
      pattern.lastIndex=0;
      while((match=pattern.exec(text))){
        var explicit=!!match[1], entry=explicit ? [match[2],match[1]] : names.find(function(item){return item[0]===match[0];});
        var before=text.charAt(match.index-1), after=text.charAt(pattern.lastIndex);
        if(!entry || (!explicit && (entry[1]===slug || seen[entry[1]] || /[A-Za-z0-9_]/.test(before) || /[A-Za-z0-9_]/.test(after)))) continue;
        result+=chapterRefs(text.slice(last,match.index));
        if(A[entry[1]] && entry[1]!==slug && !seen[entry[1]]){
          result+='<a class="wiki-prose-link" href="/wiki/'+esc(entry[1])+'/">'+esc(entry[0])+'</a>';
          seen[entry[1]]=true;
        } else result+=esc(entry[0]);
        last=pattern.lastIndex;
      }
      return result+chapterRefs(text.slice(last));
    };
  }
  function chapterRefs(text){
    var safe=esc(text);
    function linkChapter(match,kind,num){return S.chapters.some(function(c){return c.n===Number(num);})?'<a class="chapter-reference" href="/reader/chapter-'+Number(num)+'/">'+match+'</a>':match;}
    // Source-only parentheticals are unobtrusive references, not prose.
    var pattern=/\s*\(((?:(?:Chapter|Chp\.?|Ch\.)\s*\d+|Preface)(?:\s*,\s*(?:(?:Chapter|Chp\.?|Ch\.)\s*\d+|Preface))*)\)/gi;
    var result='',last=0,match;while((match=pattern.exec(safe))){
      result+=safe.slice(last,match.index).replace(/\b(Chapter|Chp\.?|Ch\.)\s*(\d+)\b/gi,linkChapter);
      result+='<sub class="chapter-source">'+match[1].replace(/\b(Chapter|Chp\.?|Ch\.)\s*(\d+)\b/gi,linkChapter).replace(/\bPreface\b/gi,'<a class="chapter-reference" href="/reader/preface/">Preface</a>')+'</sub>';last=pattern.lastIndex;
    }
    return result+safe.slice(last).replace(/\b(Chapter|Chp\.?|Ch\.)\s*(\d+)\b/gi,linkChapter);
  }
  // Preserve readable prose when a reader copies a selection containing source markers.
  document.addEventListener('copy',function(e){
    var selection=window.getSelection();if(!selection||selection.isCollapsed||!selection.rangeCount||!e.clipboardData)return;
    var range=selection.getRangeAt(0);if(!articleEl.contains(range.commonAncestorContainer))return;
    var fragment=range.cloneContents(),refs=fragment.querySelectorAll('.chapter-source');if(!refs.length)return;
    refs.forEach(function(ref){ref.remove()});var container=document.createElement('div');container.appendChild(fragment);
    e.clipboardData.setData('text/plain',container.innerText||container.textContent);e.preventDefault();
  });

  /* Posts desk: long-read dispatches distinct from wiki/gallery articles.
     Data lives in js/news-data.js, which merges Article-kind entries straight
     into A (OMNIARCH_ARTICLES) and registers the 'articles' portal slug; this
     section is just the rendering for those two shapes, newest-first
     throughout. (Internal identifiers below still say "news" — only the
     existing slugs remain unchanged to preserve links.) */
  function newsList(){
    // Featured/pinned articles (see js/news-data.js header) always lead,
    // ordered by their `featured` rank (lower first); everything else
    // follows, newest-first by date.
    return (window.OMNIARCH_NEWS||[]).slice().sort(function(x,y){
      var fx = x.featured, fy = y.featured;
      if(fx!=null || fy!=null){
        if(fx!=null && fy!=null) return fx-fy;
        return fx!=null ? -1 : 1;
      }
      return (y.date||'').localeCompare(x.date||'');
    });
  }
  function newsTagChips(tags){ return (tags&&tags.length) ? '<div class="news-tags">'+tags.map(function(t){return '<span class="news-tag">'+esc(t)+'</span>';}).join('')+'</div>' : ''; }
  function newsByline(n){ return !n.author ? '' : n.author==='The Omniarch' ? '<a class="news-byline" href="/wiki/community-omniarch/">By '+esc(n.author)+'</a>' : '<span class="news-byline">'+esc(n.author)+'</span>'; }
  function newsMetaHTML(n){ return '<div class="news-meta">'+newsByline(n)+(n.author?'<span class="news-meta-sep">·</span>':'')+'<time datetime="'+esc(n.date||'')+'">'+esc(n.dateLabel||n.date||'')+'</time></div>'; }
  function newsCategory(n){ return n.category || (n.tags&&n.tags.length?n.tags[0]:'') || 'More'; }
  var NEWS_CATEGORY_ORDER = ['Site Guide','Author Updates','Mythbusting','Fan Culture','Satire','Translation Notes'];
  function newsCardHTML(n){
    // One accessible link per story, with no nested byline link. The small
    // chip stays flavorful (tags[0]); `category` is only used to group
    // cards into portal sections, see newsCategory()/renderNewsPortal().
    var cover=n.coverThumb||n.cover,dims=n.coverDimensions||[];
    var imageSize=dims.length===2?' width="'+esc(dims[0])+'" height="'+esc(dims[1])+'"':'';
    var image=cover
      ? '<span class="news-card-image"><img src="'+esc(cover)+'"'+imageSize+' alt="" loading="lazy" decoding="async"></span>'
      : '<span class="news-card-image news-card-image--placeholder" aria-hidden="true"><span class="news-card-placeholder-label">'+esc(n.category||(n.tags&&n.tags[0])||'The Omniarch')+'</span></span>';
    return '<a class="news-card'+(!cover?' news-card--text-only':'')+'" href="/wiki/'+esc(n.slug)+'/">'
      +image
      +'<div class="news-card-body">'+(n.tags&&n.tags.length?'<span class="news-card-category">'+esc(n.tags[0])+'</span>':'')+'<h3>'+esc(n.title)+'</h3><p>'+esc(n.excerpt||n.dek||'')+'</p>'
      +'<span class="news-card-meta">'+(n.author?esc(n.author)+' · ':'')+'<time datetime="'+esc(n.date||'')+'">'+esc(n.dateLabel||n.date||'')+'</time></span>'+(n.spoiler?'<span class="news-card-spoiler">'+esc(n.spoiler)+'</span>':'')+'</div></a>';
  }
  function newsArticleHTML(a){
    var n=a.news; if(!n) return '';
    var dims=n.coverDimensions||[], imageSize=dims.length===2?' width="'+esc(dims[0])+'" height="'+esc(dims[1])+'"':'';
    var coverClass=n.coverLayout==='square'?' news-cover--square':'';
    var plainBody=(n.body||[]).join(' ').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ');
    var readMinutes=Math.max(1,Math.ceil(plainBody.trim().split(/\s+/).filter(Boolean).length/220));
    var sectionCount=(n.body||[]).filter(function(part){return /<h[23](?:\s|>)/i.test(part);}).length;
    var related=(n.related||[]).filter(function(slug){return A[slug];}).slice(0,3);
    return '<article class="news-article">'
      +'<div class="news-reading-progress" role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>'
      +'<header class="news-article-head"><div class="news-article-context"><a href="/wiki/articles/">Posts</a><span aria-hidden="true">/</span><span>'+esc(newsCategory(n))+'</span></div>'+newsTagChips(n.tags)
      +(n.dek?'<p class="news-dek">'+esc(n.dek)+'</p>':'')+newsMetaHTML(n)
      +'<div class="news-reading-stats"><span>'+readMinutes+' min read</span>'+(sectionCount?'<span>'+sectionCount+' sections</span>':'')+'<a href="#article-body">Start reading <span aria-hidden="true">↓</span></a></div>'
      +(n.spoiler?'<p class="news-spoiler">'+esc(n.spoiler)+'</p>':'')+'</header>'
      +(n.cover?'<figure class="news-cover'+coverClass+'"><div class="news-cover-frame"><img src="'+esc(n.cover)+'"'+imageSize+' alt="'+esc(n.coverCaption||n.coverCredit||n.title)+'" loading="lazy" decoding="async"></div>'
        +(n.coverCaption?'<figcaption>'+esc(n.coverCaption)+'</figcaption>':'')
        +(n.coverCredit?'<small class="news-cover-credit">'+esc(n.coverCredit)+'</small>':'')+'</figure>':'')
      +(n.excerpt?'<aside class="news-article-brief"><span>The short version</span><p>'+esc(n.excerpt)+'</p></aside>':'')
      +'<div class="news-body" id="article-body">'+(n.body||[]).join('')+'</div>'
      +((n.sources&&n.sources.length)?'<section class="news-sources"><h2>Sources &amp; further reading</h2><ul>'+n.sources.map(function(s){return '<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+' ↗</a></li>';}).join('')+'</ul></section>':'')
      +(related.length?'<section class="news-related"><div><span>Keep exploring</span><h2>Follow the thread</h2></div><div class="news-related-links">'+related.map(function(slug){return '<a href="/wiki/'+esc(slug)+'/">'+esc(A[slug].t)+' <span aria-hidden="true">↗</span></a>';}).join('')+'</div></section>':'')
      +'<div class="news-ending"><a class="news-back" href="/wiki/articles/">← All posts</a><a class="news-discuss" href="/wiki/discussion-center/?topic='+encodeURIComponent(n.title)+'">Discuss this article <span aria-hidden="true">→</span></a></div>'
      +'</article>';
  }
  function updateNewsReadingProgress(){
    var bar=document.querySelector('.news-reading-progress');if(!bar)return;
    var article=bar.closest('.news-article'),rect=article.getBoundingClientRect();
    var distance=Math.max(1,article.offsetHeight-window.innerHeight*.72);
    var progress=Math.max(0,Math.min(100,Math.round((-rect.top)/distance*100)));
    bar.setAttribute('aria-valuenow',String(progress));
    bar.firstElementChild.style.width=progress+'%';
  }
  window.addEventListener('scroll',updateNewsReadingProgress,{passive:true});
  window.addEventListener('resize',updateNewsReadingProgress);
  function authorArchiveHTML(writingId){
    var entries=[
  {
    "chapter": 1,
    "title": "A new book begins",
    "quote": "P.S. Well, the new book is finally meeting everyone. As my closing note in 《御妖至尊》 (Supreme Monster Tamer) made clear, the protagonist is very evil, and this book will be highly controversial. I hope readers will read the preface to see what kind of book this is. Everything I wanted to say is in the preface. If you enjoy it, let us go on this wonderful adventure together. In these early days of the new book, your favourites, recommendation votes and comments are the best encouragement.",
    "note": "Translated from the Chinese postscript in the supplied Golden House EPUB, chapter 1. The character sequence for “bookmark” is damaged in this copy; the reading is apparent from context. Another reproduced copy differs in wording. Neither witness establishes the original publication date.",
    "source": "https://zhuanlan.zhihu.com/p/475132799",
    "sourceLabel": "Other reproduced copy",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 2,
    "title": "Reader groups",
    "quote": "The new book will be updated regularly. For now, there will be two chapters a day: one at eight in the morning and one at two in the afternoon.\n\nP.S. There is one more notice. The reader groups for my older book, 《御妖至尊》 (Supreme Monster Tamer), will also change. Groups One and Two for 《御妖至尊》 become Groups One and Two for 《Gu Zhen Ren》, and the VIP group for 《御妖至尊》 becomes Group Three for 《Gu Zhen Ren》. For about the next forty days, I will personally manage the groups. So during the holidays, please, old friends, pop up and post something; it won't be hard. On the day this book goes on the shelves, I will do a general clear-out and remove anyone who has never spoken. A VIP group for 《Gu Zhen Ren》 will also be set up, and it will require subscription verification.",
    "note": "Translated from the Chinese postscript in the supplied Golden House EPUB, chapter 2. The chapter file includes an update schedule before the group announcement, but the EPUB’s separate postscript index omits it. Another reproduced copy differs; the original sequence is not independently verified.",
    "source": "https://zhuanlan.zhihu.com/p/475132799",
    "sourceLabel": "Other reproduced copy",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 6,
    "title": "Supporting a new book",
    "quote": "PS: A new book really needs everyone’s wholehearted support. A few more clicks are always helpful. Although the two-month gap before starting the new book has cost us some momentum, it will return with time. But right now we are trying to climb the new-book rankings and urgently need your support! Those of you on Tieba, please come over to Qidian and support the book there; the public chapters are free.",
    "note": "Translated from the fuller Chapter 6 postscript in the linked fan compilation, which asks readers for more clicks. The supplied Golden House EPUB omits the word “clicks” in that sentence. Neither copy independently verifies the original wording or date.",
    "source": "https://steamcommunity.com/sharedfiles/filedetails/?id=3736083005",
    "sourceLabel": "Fuller fan compilation",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 10,
    "title": "A young book needs support",
    "quote": "PS: Thanks to Fensi789, Lan Lang Mo, Tuifei wudi, Tiantianquan Xianxiang and q6217 for their tips. Thanks to Fensi789, Lan Lang Mo and the other readers for their full-score ratings, and to the friends who have kept voting with recommendation tickets. Our momentum is returning, more old friends are arriving, and our strength is slowly recovering. A new book is like an infant or a young blade of grass: it needs to be watered with clicks, favourites and recommendation tickets so that it can grow strong. Please keep watering and supporting it, everyone!",
    "note": "Translated from the fuller Chapter 10 postscript in the linked fan compilation. The Golden House EPUB omits “clicks” and “favourites” and gives the final supporter handle as q62552217 rather than q6217. Chinese handles are romanised; neither copy independently verifies the original wording.",
    "status": "Translated from Chinese",
    "source": "https://steamcommunity.com/sharedfiles/filedetails/?id=3736083005",
    "sourceLabel": "Fuller fan compilation"
  },
  {
    "chapter": 18,
    "title": "The friends who walked with me",
    "quote": "PS: Thank you to Fensi789, Shiluo no Guang, ㄨTaisui乂, Wei Luhui and Shui Dan Yun Qing for your tips, and to my old friend Ming Feng Hun for your constant support. The new book has been out for exactly a week. Many old friends have come back, some from years ago. Seeing your familiar IDs warms my heart. Without your support, I could not have come this far.\n\nI will keep going: three years, six years, nine years... Some friends will leave for a while, and some will stay. On the vast journey of life, we bear witness to one another and prove to each other that we lived.\n\nI imagine that when we are old, friends will see the name Gu Zhen Ren, smile and say, “Oh, it is him. I read his novels when I was young. I even gave him recommendation tickets.” Or I might look through the old pages and see the familiar IDs of those who tipped, voted and commented. I will remember how, when I wrote alone, these names were points of light that warmed me on the journey.\n\nThe book has reached a small turning point. Fang Yuan will now begin to show his distinctive character. Those who have read this far share a connection. I promise the book will become more exciting, and updates will be steady and much better than for my previous book. Please give it more recommendation tickets; they are needed now.",
    "note": "Translated from the Chinese postscript in the supplied Golden House EPUB, chapter 18. The chapter text and the EPUB’s postscript index both include this note. Supporter handles are romanised, retaining original symbols and digits; the wording around the lights on the journey is somewhat irregular in this witness. Attribution and original publication date are not independently verified.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 28,
    "title": "Thanks for supporting a distinctive book",
    "quote": "PS: There was a formatting problem yesterday. It has now been corrected, and I am very sorry for making it harder to read. The new book has made the new-book rankings, and I am very happy. It is all thanks to the wholehearted support of friends old and new! I can see your strength, and interest is gradually growing. This book has a distinctive style, and I hope fellow travellers will give it their support. I will continue writing it and updating steadily. My books are all finished, and I take pride in keeping that commitment!",
    "note": "Translated from the Chapter 28 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 34,
    "title": "A missed chapter and a New Year greeting",
    "quote": "PS: Oh no, what a disaster. I stayed up too late writing last night and skipped a chapter. Thankfully, you reminded me. I will fix it right away! It is 2013 now; Happy New Year, everyone!",
    "note": "Translated from the Chapter 34 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 35,
    "title": "A New Year for the demonic path",
    "quote": "PS: Some people will like a book and others will not. If you do not like it, there is no need to struggle over it; just find another book. Friends who do like it, please support this one with all your strength! On the first day of the new year, I call for recommendation votes! After the end of the world, fellow travellers, show your strength. Let countless streams of power gather into demonic flames that reach the sky, and show the world the might of those on the demonic path! In the new year, let us guard the last territory of the demonic path and bring about its revival!\n\nPS: On this first day of the new year, there will be three updates today, including another at 2 p.m.!",
    "note": "Translated from the Chapter 35 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified. The chapter contains two separate postscripts; both are included.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 48,
    "title": "Sanjiang tickets",
    "quote": "PS: Sanjiang tickets can be claimed every day at 2 p.m. The second daily update of this book also comes at 2 p.m., so after reading it you can usually claim and cast your vote. A Sanjiang ticket is valid for only one day; once it is 2 p.m. tomorrow, you need to claim another.",
    "note": "Translated from the Chapter 48 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified. Sanjiang tickets were voting tickets associated with Qidian’s Sanjiang ranking.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 51,
    "title": "A change to the previous chapter",
    "quote": "PS: I made a small change to the end of the previous chapter to make the story flow more smoothly. If this chapter feels abrupt, you can reread the end of the previous one first.",
    "note": "Translated from the Chapter 51 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 52,
    "title": "A promise of another update",
    "quote": "PS: Oh dear, we have been overtaken on the Sanjiang list. I urgently need Sanjiang votes. Wiping away tears here: I worked hard writing until late last night, but this book places importance on quality, so my pace is still limited. In fact, this chapter is nearly four thousand Chinese characters long. Rubbing my face, I have decided: even if things do not go well, I will still add an update on Sunday, making three that day, as thanks for your support with Sanjiang tickets.",
    "note": "Translated from the Chapter 52 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified. Sanjiang tickets were voting tickets associated with Qidian’s Sanjiang ranking.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 53,
    "title": "A formatting problem",
    "quote": "PS: The formatting error may have happened because I uploaded using Chrome, which uses a different browser engine from Internet Explorer. It should not happen again.",
    "note": "Translated from the Chapter 53 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 59,
    "title": "The last day of the Sanjiang list",
    "quote": "PS: Today is the last day on the Sanjiang list. If you have Sanjiang tickets, please do not waste them; vote for me! At the moment it looks like there will be five updates today. I am working hard!",
    "note": "Translated from the Chapter 59 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified. Sanjiang tickets were voting tickets associated with Qidian’s Sanjiang ranking.",
    "status": "Translated from Chinese"
  },
  {
    "chapter": 67,
    "title": "On the story of Ren Zu",
    "quote": "PS: As the preface says, this book will be very evil. Please treat it as a story; there is no need to transpose it into real life. There is another point I want to explain: the story of Ren Zu is an underlying thread. I did not write it to educate anyone; I have neither the intention, the time, nor the standing for that. It is a way to present the world and show some of its depth from another angle. Through this myth, I will also introduce some of the book’s setting. The story of Ren Zu will run throughout the book. Read it if you like; if you do not, skip it. As I said, there is no need to identify too deeply with a book; just enjoy reading it. And do not identify with it in the wrong way, or you are only making yourself suffer. Of course, I cannot rule out readers who enjoy suffering. Haha...",
    "note": "Translated from the Chapter 67 postscript in the supplied Golden House EPUB, a secondary witness. The original publication date and wording have not been independently verified.",
    "status": "Translated from Chinese"
  }
];
    var writingTexts={"326":{"en":["Volume 2, Chapter 27 of this book contained inappropriate plot descriptions that caused certain adverse effects for our respected readers and for fellow members of society at large. Following correction and guidance from the editors, I, the author, hereby offer my sincere apologies to you all!","That sequence contained a great deal of exaggeration, whose sole purpose was to depict the cruelty, bloodiness, cold-bloodedness, and ferocity of a demon lord. The impact of the written description proved somewhat too intense for readers, giving rise to misunderstanding and resistance among some.","At present, the relevant chapters have already been promptly revised on Qidian. Interested readers may visit Qidian to read the newly revised chapters. (Chapters 27, 28, 32, and 34 have all been modified.)","All for one, and one for all. When everyone has love in their hearts, together we build a harmonious society.","Let us:","Regard loving the motherland as honourable, and harming the motherland as shameful. Regard serving the people as honourable, and betraying the people as shameful. Regard upholding science as honourable, and ignorance as shameful. Regard hard work as honourable, and indolence as shameful. Regard unity and mutual aid as honourable, and profiting at others' expense as shameful. Regard honesty and trustworthiness as honourable, and forsaking integrity for gain as shameful. Regard abiding by the law as honourable, and violating laws and discipline as shameful. Regard arduous struggle as honourable, and extravagant indulgence as shameful.","The gods manipulate this world, arranging its living beings like chess pieces. Those chess pieces act out countless marvellous stories. The author presents them here simply to offer broad audiences a bit of after-dinner diversion and idle entertainment.","Taking a demon as the protagonist is by no means an endorsement of wickedness or darkness; rather, it tells an unconventional story intended to bring readers an original kind of enjoyment. By experiencing a different kind of life from another angle, it serves by contrast to bear witness to the brightness and beauty of our real-world society.","Please read this book dialectically: do not over-identify with it, do not over-immerse yourself in it, do not over-believe it, and do not over-interpret it.","A friendly reminder: readers under the age of twelve should not read this book; deep reading of it is not conducive to establishing proper values.","Readers between the ages of twelve and eighteen are asked to read this book with caution; if your worldview and values feel shaken, please abandon this book immediately.","Readers between the ages of eighteen and twenty-eight are asked to read this book dialectically: seek out the light from within the darkness, and do not lose your way.","Readers over the age of twenty-eight are asked to read this book with tolerance. This book cannot shake your values; please let this book endure, to bear witness to freedom of speech in the online environment, and to prove the beauty of real-world society!"],"zh":["本書第二卷二十七節，有不恰當的情節描寫，對尊敬的讀者朋友們，對廣大的社會同仁，造成了某些不利影響。經過編輯們的指正，作者本人在此向諸位表示誠摯的道歉！","此情節有許多夸張，目的只是在描寫一位魔頭的殘忍、血腥、冷酷、兇暴。文字描述帶給讀者朋友們的沖擊力，有些強，引起了一些讀者的誤解和抵制。","目前，相關的文章已經在起點上及時修改。感興趣的讀者朋友們，可以去起點上看全新的章節。（二十七、二十八、三十二、三十四節都有修改。）","我為人人，人人為我。人人都有愛，共創和諧社會。","請讓我們——","以熱愛祖國為榮，以危害祖國為恥。以服務人民為榮，以背離人民為恥。以崇尚科學為榮，以愚昧無知為恥。以辛勤勞動為榮，以好逸惡勞為恥。以團結互助為榮，以損人利己為恥。以誠實守信為榮，以見利忘義為恥。以遵紀守法為榮，以違法亂紀為恥。以艱苦奮斗為榮，以驕奢淫逸為恥。","神操縱這個世界，擺布著棋子。棋子們演繹出無數的精彩故事。作者將其呈現出來，是想帶給廣大的讀者朋友們一個飯后的消遣，一個無聊的娛樂。","將一個魔作為主角，并非是宣揚兇惡、陰暗，而是講述一個不同尋常的故事，旨在帶給廣大讀者朋友們一個別出心裁的快樂。從另一個角度，體會到不一樣的人生，從而佐證現世社會的光明和美好。","辯證地閱讀此書，切勿過度代入，過度沉迷，過度相信，過度理解。","友情提醒，請十二歲以下讀者，切勿讀本書，深度閱讀，不利于正確價值觀的建立。","請十二歲至十八歲的讀者，謹慎閱讀此書，如果三觀受到沖擊，請立棄本書。","請十八歲至二十八歲讀者，辯證地看此書，從黑暗中尋找到光明，勿要迷失。","請二十八歲以上讀者，寬容地閱讀本書。此書影響不了你們的價值觀，請讓此書長存，以佐證網絡環境的言論自由，以及證明現實社會的美好！"]},"1318":{"en":["Phew... I have been writing 《Gu Zhen Ren》 for four or five years now.","The journey along the way has been full of bumps and pitfalls; truly, it has not been easy.","During this time there were hiatuses, and stretches of weekly or monthly updates happened often. Yet I persevered; even when it earned no money at all, I kept on writing it.","In writing this book, what I sought above all was a dream: to write a protagonist unlike any other, and a rather distinctive novel.","The insults, curses, and reports along the way have been too numerous to count. From feeling angry and depressed at first, to fury, to not knowing whether to laugh or cry, I now face them with a calm, even mind.","'Oh, it got reported.'","'Oh, they are cursing at me again.'","'Oh, they are dissatisfied again.'","I suppose that too is a form of growth.","In the first half of this year, the book's results picked up, and I at last earned some income, though of course it cannot compare with those top-tier authors.","On the one hand, this is because I increased my update pace; on the other hand, it is the result of all my dear companions working hard to cast votes, waving the banner, and cheering me on together!","《Gu Zhen Ren》 does not belong only to me; it belongs equally to all of you.","Thank you all, truly thank you from the bottom of my heart!","Thank you to the friends who liked and followed my WeChat Official Account.","Thank you to the friends who tipped and rewarded the book.","Thank you to the friends on Baidu Tieba, in the QQ groups, and in the WeChat groups who offered me feedback, cheered me on, cared for me, and cared for this book.","Thank you to the companions who voted for me; I know many of you even registered multiple alternate accounts just to cast votes for this book.","And I especially want to thank the many friends who switched from reading pirated copies to subscribing to the official edition during this period. Your change of heart holds a deeply moving power for me!!","In my craft as a writer, there is still much that is immature. Yet you have always been tolerant of me and held high expectations for me, and I certainly do not wish to let everyone down.","I will keep writing.","With all my strength, and all my heart and mind.","At times I revise the outline, solely to interpret and realise this dream in my heart more perfectly.","The road ahead will surely still hold bumps, rises and falls, twists and turns.","Yet I will persevere, doing everything within my power until I bring 《Gu Zhen Ren》 to completion!","And then, many years will pass.","We will look back again.","《Gu Zhen Ren》 will simply be there, quietly.","Whether great or humble, it will be standing right there.","Perhaps by then no one will seek it out any longer, gathering dust like our departed youth.","Yet it stood in a class of its own, unlike anything else.","It once brought us laughter and tears, and of course grumbles and furrowed brows as well.","And then, when mentioned or remembered by chance,","perhaps we will share a quiet, knowing smile.","If it can earn that knowing smile from you all, then my life will have been content!","Thank you, everyone!!"],"zh":["呼……《》寫了四五年了。","此中的過程，坎坎坷坷，真心不容易。","期間有過斷更，周更、月更的情況時常發生。但是我堅持下來了，哪怕是根本不賺錢，我都堅持寫下來了。","我寫這本書，圖謀更多的是一種夢想，是想寫一個與眾不同的主角，一個比較特別的小說。","期間的謾罵、詛咒、舉報，不勝枚舉，我從之前的生氣郁悶，到憤怒，再到哭笑不得，現在是平常心了。","哦，被舉報了。","哦，又罵我了。","哦，又不滿意了。","這也算是一種成長吧。","今年上半年，這本書成績有所起色，我也終于獲得了一些收入，當然和那些作者們是不能相提并論的。","一方面是我更新增多，另一方面是親愛的小伙伴們一起努力投票，一起搖旗吶喊，一起加油的結果！","《》這本書不僅僅是我的，同樣是大家的。","感謝大家，真心謝謝了！","謝謝給我微信公眾號點的朋友們。","謝謝打賞的朋友們。","謝謝貼吧、qq群、微信群，給我意見，給我加油，關心我，關心這本書的朋友們。","謝謝給我投票的伙伴們，我知道很多人甚至開多個小號，給我投過票。","還要謝謝在這段時間里，從盜版轉為正版的諸多朋友們，你們的這種改變，對我而言，有一種感動人心的力量！！","我在寫書方面，還有許多不成熟。但大家一直都在包容著我，期待著我，我當然不想讓大家伙失望。","我還會繼續寫下去。","用盡力氣，拼盡心思。","有時候會改大綱，只是為了將心中的這個夢想，詮釋得更加完美。","未來一定還會有坎坷，有起伏，有波折。","但是我會堅持下去，盡我最大所能，直至完成這部《》！","然后，很多年過去。","我們再回頭看。","《》這本書就在那里，靜靜的。","不管偉大還是渺小，就在那里。","也許它那時已無人問津，如同青春逝去，蒙上灰塵。","但它獨樹一幟，與眾不同。","曾經帶給我們歡笑和淚水，當然也有牢騷和皺眉。","然后，無意中提及或者想起。","我們興許會微微一笑。","如果能夠得到大家的會心一笑，我的此生也就滿足了！","謝謝大家！！"]},"1403":{"en":["The August event for character illustration submissions and voting has now concluded. Some postcards have been produced, featuring not only character illustrations, but also character verses and my own handwritten signature.","Over the coming period, these postcards will be mailed out one after another as gifts to our readers.","Primarily to the old friends who have accompanied me for so many years!","I suppose this is what we call fate.","Not long ago, I saw a book review that asked: 'Hasn't this book been written for many years now? How could it be written for so long?'","Yes, it has been a very long time.","Four or five years now.","Why has it been written for so long?","Why have we walked together, side by side, for such a long way?","Much of the time, there were neither flowers nor applause. For most of the journey, we walked in obscurity, simply keeping one another company.","We endured ridicule, misunderstanding, abuse, and censorship reports.","Looking back over four or five years, we have changed a great deal, grown a great deal, and experienced a great deal. We have placed a chapter of our youth here, and condensed a shared bond within these pages.","Thank you, my dear friends.","Dedicated administrators will handle communication across the QQ groups, Tieba groups, and WeChat. They will ask for your ID, phone number, and mailing address, since the postcards must be posted physically.","For Qidian, I will handle it personally.","Every Alliance Lord (Mengzhu) is guaranteed a full set of three postcards. Sect Leaders (Zhangmen) and Elders (Zhanglao) will also receive shares of two postcards and one postcard respectively, distributed at random.","I hope readers within those tiers will send me a private message via the Qidian backend. If you would like a set, please send me your mailing address, phone number, and Qidian ID.","Any address where you can receive mail will suffice, and you do not need to use your real name so long as the gift can reach your hands. However, please be sure to note your Qidian ID in the private message.","Please do not post your details in the public Qidian book review section, lest your personal information be leaked.","This event is purely a gesture of gratitude to give back to my friends, with zero profit involved.","Because everything is paid for out of my own pocket, and my personal energy and financial means are limited, I ask for your kind understanding regarding any shortcomings. I bow in gratitude to you all!","For our broader community of readers, there is another way to win a postcard gift: by participating in the floor-claiming thread pinned at the top of the Baidu Tieba forum.","Friends who do not receive a gift this time need not worry, as there will be more events waiting for everyone in the coming months.","Finally, thank you all for so many years of support!","With tears in my eyes, I bow in thanks!!","Notes:","QQ Groups: [Gu Zhen Ren] VIP Group 250906315 (requires full-subscription verification), Day Group 336936326, Night Group 497266624. The older Five Regions groups will be dissolved at the end of this month; henceforth only these three groups will be retained to make organising events more convenient.","WeChat Official Accounts: There are two. One is '[Gu Zhen Ren]' and the other is 'Author' (作者); both are run by me.","Baidu Tieba: Please search directly for Tieba. The pinned thread hosts the floor-claiming giveaway and includes photographs of the physical postcards taken by me personally. Privately, I think the physical cards look even finer than the photographs.","If you have any suggestions regarding this event, please feel free to reach out to our administrators or to me directly through any of the channels above."],"zh":["8月份的活動，人物形象圖征稿、投票，都已經告一段落了。如今已經制作了一些明信片，上面不僅有人物圖，還有詩號，以及作者我本人的簽名。","這些明信片，會在今后的一段時間里，陸續送給一些讀者朋友。","主要是相伴多年的老朋友們！","這就是一種緣分吧。","前不久看到一則書評——“這書寫了好多年了吧？怎么會寫這么久？”","是很久了。","有四五年了。","為什么會寫這么久？","為什么我們相伴一起，走了這么久？","很多時候，沒有鮮花和掌聲。大多數的情況下，我們默默無聞，就是結伴而行。","我們遭受嘲諷，遭受誤解、謾罵、舉報。","四五年，我們回頭看，我們改變很多，成長很多，經歷很多。我們把一段青春擱置在這里，把一份情結凝聚在這里。","謝謝你們，親愛的朋友們。","qq群、貼吧群、微信，都會有專門的人負責溝通。屆時會詢問id、電話、地址。畢竟是要寄明信片出去的。","起點這塊，我自己親自負責。","盟主必須都有，一整套三張。掌門、長老也都有份，分別是兩張，一張，隨機發放。","希望以上范圍內的書友們都用起點后臺，私信我。想要的話，將個人的地址、電話，還有起點id什么的，發給我。","地址只要能讓你收到明信片就好了。姓名也無需真名，只要能讓禮物寄到你手中就好。但是要在私信中標注好個人的起點id。","起點書評區你們就不要發了，防止個人信息被泄露。","本次活動，是感謝諸位朋友的回饋活動，純粹是感謝，不涉及任何盈利。","因為，都是由我本人自掏腰包，個人精力、財力都有限，不足之處，望大家多多包涵包容。在此鞠躬拜謝！","對于廣大的讀者朋友們，還有一個方法，可以獲得明信片禮物。就是參與貼吧的置頂帖中的搶樓活動。","沒有得到禮物的朋友們也不要著急，因為在接下來的數月內，會有更多的活動，等待大家。","最后，謝謝大家這么多年來的支持！","在此含淚拜謝！！","備注：","qq：《》vip群250906315（全訂驗證），白天群336936326，黑天群497266624。原有的五域等群，將在本月底解除。今后只留這三個群，做活動更方便一些。","微信公眾號：有兩個。一個是“”，一個是“作者”，都是我。","百度貼吧：請直接搜索貼吧。里面有搶樓活動，贈送明細片的，置頂帖，帖子里有明細片的實物照片，我自己拍的。私底下認為，實物比照片更精美。","如果大家對本次活動，有什么意見，都可通過以上的方式，和我們的管理員溝通，或者和我溝通。("]},"1753":{"en":["Before I began writing this book, I knew there would be controversy. After I started writing it, sure enough, the controversy was immense.","In truth, Demonic Path fiction is far harder to write than Righteous Path fiction. Everyone shares a uniform understanding of how a righteous protagonist acts and carries himself, because those moral standards have been preached by society for thousands of years. Yet when it comes to the conduct and style of a demon, everyone holds their own views and ideas; no consensus has ever been formed.","In the book review section, the vast majority of comments are debating this very question.","One could say that writing a Demonic Path novel is a thankless, exhausting task.","Yet I insist on writing it all the same, for reasons I have already explained in detail in this book's Preface.","Unlike many other web novels that are purely telling a story, this book carries a great deal of what is inside me. To use an analogy: many web novels are like a blank sheet of white paper capable of carrying whatever the reader projects onto them. This book, however, has already been painted with bold, heavy strokes of ink and colour, bearing a pronounced personal style.","If you have read this far and still find yourself liking it, then you are truly a fellow traveller on the same path.","I am deeply grateful for everyone's recognition and support. This book is now about to enter VIP subscription, and I hope you will all continue to support me.","Next, allow me to clarify a few matters for the convenience of your future reading:","1. Monthly tickets at the start of the month.","Heh, one reason I write is to earn enough to live on. After all, I have to make a living too.","I sincerely ask for your support! Your monthly tickets are a source of motivation and enthusiasm for me. They also help me understand where I stand and the market value of this book. I am counting on you all.","On the day the book enters VIP, I will naturally release a burst of updates to repay your support!","2. First-day and full subscriptions.","First-day subscriptions are very important figures that affect the book’s future development.","So please subscribe as much as you can, especially to the first chapter. Thank you.","3. Updates.","For now, I am quite satisfied with the updates. Since the book began, updates have been steady, with at least two chapters a day, as everyone can see. Although there have been a few mishaps, they were errors with Qidian’s scheduled publishing system.","For the upcoming VIP chapters, there will be at least two chapters a day, with burst updates as well. If things go well, there may be three chapters a day. When asking for monthly tickets, I will also release burst updates when appropriate.","Of course, fate is unpredictable; if an emergency arises, I will request leave promptly.","However, the update stability will definitely be far, far better than in my previous book. Rest assured, everyone: I will strive for uninterrupted updates.","4. Completion.","This book will absolutely be completed.","Every book I have written has been brought to completion; I have never once left a novel unfinished.","To take ten thousand steps back: even if there were only a single person subscribing, and nothing but a chorus of curses from everyone else, I would still keep writing it all the same.","At the very least, I will write out a proper ending.","Let them curse all they want; I will write what is mine to write. Sometimes, perseverance itself is a kind of triumph.","That is my style: staying true to myself, and staying true to those who support me.","5. Results.","Whether this book achieves strong results depends first on my writing, and second on your vigorous support.","Where we can contend for rankings, let us contend! Take first place on the Sanjiang list, for example: with just a casual flex of your strength, you claimed it effortlessly.","The better the results, the higher a writer's enthusiasm, the better his state of mind, and the more chapters he updates.","If we reach the top ten on the monthly ticket chart, there will be burst updates.","6. QQ Reader Groups.","All three of the older reader groups are currently clearing out inactive members.","Some people join a group and never say a single word, which is really a bit much. The QQ groups exist to facilitate communication, and everyone is encouraged to discuss the book. Please do not post advertisements indiscriminately or post curse images, or you will be removed.","There is also a VIP group: 250906315. Full subscription is required, my friends. After joining, please state your Qidian ID and send a screenshot for verification.","The three older groups are general reader groups; once inactive accounts are cleared, the group numbers will be announced again.","7. Acknowledgements.","For a new book to have come this far, to be honest, the results have exceeded my expectations. All of this is thanks to the vigorous support of my readers!","Thank you to both old and new friends for your generous love towards 《Gu Zhen Ren》.","This book will flow more and more smoothly, feel more and more exhilarating, and grow better and better as it goes on.","Because my own hand has now warmed up; I am gradually breaking free of old fences and frameworks, and the more I write, the more exhilarating it feels. I can even say that I have recaptured part of the passion that once moved me years ago.","The story itself will also grow ever more thrilling.","Once the true function of the Spring Autumn Cicada is brought into play, I believe you will all find it immensely satisfying to read. Heh heh...","As Fang Yuan's strength grows, he will step by step reveal the true bearing of a demon lord. Right now, inside the cage of Qing Mao Mountain, he has merely opened his demonic eyes by a hair's breadth, letting slip the faintest glint of cold light.","I believe it will not disappoint you!"],"zh":["写这本书之前，就知道会有争论。写了之后，果然争论很多。","其实魔道文，比正派文难写多了。正派主角的行径、风格，大家都有一致的认知，因为这些道德标准，早已经被社会宣扬了数年。但是魔的行为、风格，每个人都有每个人的观点和想法，没有形成过统一。","书评区中，大多数的评论，都在争论着这个问题。","可以说，写魔道文，是一件吃力不讨好的事情。","但是我仍旧要写，原因在本书的《序》中已经详细说明了。","不像其他的许多网文，在纯粹地讲故事。这本书寄托了我很多的东西。打个比方，那些网文如同一张白纸，可以承载读者的很多东西。这本书呢，已经在白纸上画了些浓墨重彩的画，带着强烈的个人风格。","大家能看到这里，又保持着喜欢，那真的算是同道中人了。","很感谢大家的认可和支持，下面本书将要上架，也希望大家伙仍旧支持我。","接下来，有几个问题说明一下，方便大家今后的阅读。","1求月初的月票。","呵呵，写书的目的之一就是想赚些生活费，毕竟我也要生活。","恳请大家支持我！你们的月票是我的动力之源，热情之源，也能让我看清楚自己的定位，和这本书的市场价值，拜托诸位了。","上架当日，自然会爆更新，回报大家的支持！","2求首订、全订。","首订是很重要的数据，关系着接下来本书的发展。","所以请大家，能多多订阅。尤其是首章的订阅，谢谢。","3更新。","目前更新情况，我还是很满意的。从发书开始，都是稳定更新，一天至少两章，这点大家有目共睹。期间虽然出了些意外情况，但那都是起点后台的定时更新的功能出错。","接下来vp章节的更新，一天至少两章更新，然后爆更新。好的话，会一天三更。求月票的话，也会适时爆更新。","当然命运常，若是遇到突发情况，我会及时请假。","但更新情况，一定会比上一本要好很多很多的。诸位放心，努力做到更新不断。","4完本。","这本书绝对会完本。","我写的书，都是完本，从来没有太监的情况。","退一万步讲，就算是只有一个人订阅，全部骂声一片，我还是会照样写的。","至少写出一个结局出来。","他们骂就骂呗，我写我的。有时候，坚持就是一种成功。","这就是我的风格，对得起自己，对得起支持我的人。","5成绩。","本书成绩好不好，一靠我写，二靠大家的鼎力支持。","成绩能争就争，就比方三江的第一，诸位牛刀小试，就争来了，轻轻松松的。","成绩越好，作为写手而言，自然热情更高，状态更好，更新更多。","上月票榜前十，会爆更新的。","6qq书友群。","目前三个老群，都在清人。","有些人一进群，从未说过话，那实在有些过分了。qq群是为了方便交流用的，鼓励大家讨论书。不要『乱』发广告、诅咒图等等，会被踢的。","还有一个vp群，群号是250906315。是需要全部订阅的哦，亲们。进群之后，请大家报一下起点，并截图验证。","三个老群都是普通群，清人之后，会通知大家群号。","7致谢。","新书能走到现在，说实话，成绩比我想象中的好。这都是诸位读者朋友们的鼎力支持！","感谢新老朋友们对蛊真人的厚爱。","本书会越写越顺，越写越爽，越写越好。","因为我本人的手已经开始热了，已经渐渐地脱离以往的藩篱和框架，而且我越写越爽。甚至可以说，曾经的感动，我已经找到了一部分。","本书也会越来越精彩。","春秋蝉的真正作用，一旦发挥出来，相信诸位一定会看得很爽的。嘿嘿……","随着方源的实力成长，他将逐步展现出魔头的真正风采。现在的他，不过是在青茅山这个牢笼里，将魔瞳慢慢地睁开了一丝，『露』出了些许寒芒罢了。","相信不会让大家失望！"]},"1998":{"en":["[Crowdfunding Contributor Roster :  Names & Contributions Recorded by Gu Zhen Ren:]","Wuye Mo'er Zhangmen 1000, Su Mouren 288, car100888 [name and amount unclear], Hunao 30, Zhipai Guowang Jundao 10, Guo Jingyi 507, Fanxi 25, Xinlei 25, Xiaoyao Longcheng 24, Yizhongren 3;","Fang Yuan 6666, Sishui 100, Liulangzhe 14, Qianzhi He 30, Suiyu Er'an 24, Shiwen Zhanzheng 25, Wangchuan Fanzhou 2, Meng Wuyou 200, Jingyan 20, Guangming Yucheng 100, ..... 24, Wule Ge Kong 666, Fengchen Jinzang 100, fizz88t 111, Jingzi Xiang Chuanyi 20, Sun Jian 1888, say Lan 200, Weiliang Rumeng 20, Gu Yue Shan 24, Yanxia Deng Guiren 30, Yishi Ai Kanshu 6666, Ali Aduo Zhuzai 24, Chenxing 100, Ni Chou Ni Gunkai 50, Youren Wo 2, Zuoshanke Qitian 18, Naihe 8888, Xiari Jiujie Cheng 3, naoid 25, Ziyouzhe Di 10, Shiguang Buzai 3, Chengfeng 200, Yu Rong 28, Qianyin Huakaihua 25, Renshi Tade Ren Dou Bushi Haoren 24, i 24, Yangmaoxian Xiaolong 27, Diyaboluo 48, Wu Xufeng 10, eason Tuofeilun 15, Qingfu 50, Yiyi Gu 66, Guba Yuanlao 25, Geng Rongyi Jizhu 888, Xiaoxiaolang 5, oonancient 50, Guanfang Kanke 496, Xingxing 666, Gushen Yiren 24, Mohu 5, Shiguo Jingqian 66, Xushengshi 200, [戈敏強28222墜50: name and amount boundaries unclear], Hen Nihairen 197, Liuli Shizijia 4, Gaibian. 20, Li Hao 50, Jiang Kun 24, Wang Dongdongdong 20, Liangliang 50, tg/yu 30, Ziteng 20, Hongyue 24, Xiaojie 100, Yanhuang 15, Shi Peizhi 100, Liang Gongzheng 24, A'Li Xuanmen Zhenren 40, Zidian 50, Yuanhong 2, Ruijie 30, Koukou 100, Xing 36, Huizhou Shaoye IT Nan Ke Qingjiao 100, Ouyang Tangyuan 2010, Bushi 10, j 24, Xingchen Wuyun 10, Zouzou Tingting 5, aa Wei'ai Youle 5, Dongshizhang Yongsheng 10, A'Li Xuanmen Zhenren 55, Daosui Jiumeng 7, robs 25, Xiaomo Wujian 10, za 20, Hu Yongtao 200, Ni Cai 28, Zhongshi De Duzhe Sun Huanzhang 100, Qing 50, Chunqiu Chan 50, Zhaijipang 25, Zhizhang Gu 24, Shanyuan 100, Jijiexing Fan'er 25, Wang Xiping 100, Hei Fei Hui 30, Ziyou Gu 50, Liexin 150, Sun Wukong zzz 24, Chige De Chige 25, Chenmo De E'yu 100, Yushi 50, Zijing 30, Mengyan Shi'er 40, Zhang Xin 200, Danwang Nide Suyan 10, Lanshenwang 233, Dai Wei 50, kz Zuichu De Meng 100, Fu An 24, Tianxia Zhida Wufa Wutian 2, Lipu 100, A'Fei 24, Xiaobai 5, Damogujun 200, Yanyu Weimangjun 24, e-wen 5, Xingzhe Zuomeng 10, Yazhijiao San 15, Mengmeng Nuqingshoujun 30, Hanchuan Yuan [numeric portion omitted], Xingyun Shuzi Jiu 77, Xiesha Haoren 15, Wangwangwang 100, Shujia Dashao 24, da 10, Meng 13, Ni Xiansheng 10, Lan Kaixin 2018, Di Xuanyuan Zhange 50, Mapi Gu 24, Xiaotiao Fanchenxin 24, Neihan Duanzi TV Qiu 10, Luohua Huiyi Wan Wo Milu Ni 24, Yunzhi Rongshu Gei Guduyuan 10, Guohezu 48, Wuxianfeng Wuyong 65, Kuyue Canglan 5, ds Xiangmei Zhuli 24, Xiaoba Tiansheng Er Weimo 50, Diyu 52, Wei'ai Eryou;","uce 50, Denghuo Lanshan 30, qiupeng 24, Kuang'ao Xiedi 8, Sishui Liunian Gu 50, Gu Yue Xuwei 100, Jia 24, Xiesidi De Liming z 3, Zai Bi'an De Bi 15, Li Haofeng 40, Liu Guanyi Yin Fanren Xi'er 24, Tianming 1594, Chun Yemener 30, Shouhou 35, Book Friend [numeric portion omitted], n9292, derbder, Shuaiqi De Qian 24, ky613 Bujue 40, Xiaxianyue 100, Lingzun Buzhi Wo Zheme Diao 25, Book Friend [numeric portion omitted], Juezhe De Xinqing 25, Sumo Qianluo 30, Bai Hechou 70, Yuluo Weigan Chou 24, Feichang Nanren 100, t Shuchi 5, z 10, eo, Jin Jie Zaici 20, Fang Yuan Nanshen Yici Jiuri 50, Yang Yinghao 60, Immortal Killer Move Myriad Self 100, Zhege Xingqi Jiu Buqu Bengdile 260, Bingdong Huoqiu Rank Nine Killer Move Yiyi Mingbai 8, Qingning attt 24, Dangchu Duo Tebie 50, [神秘的守護94100: name and amount boundary unclear], Jinghun Jixue 50, Beiguo De Xue 25, Pa Shoushang De Wo 40, qstar 50, Jiuzheyang Ba Zangge Jiang Qian 24, Yinzhan 25, Zuoyou Weiniao 30, Zuiyou Yingde 100, Weizhiguo 50;","keyuanquan 25, Yueying Zhiguang 30, vfdfdf 30, Fang Yuan Xiaopengyou.","PS: Entries originally marked with question marks were ones where the payment amount could not be traced. There are certainly still omissions, but there was no helping it; this was the best I could do. I checked every single one of these records by hand and wrote them down one by one. Exhausting as it was, it also warmed my heart deeply. The next crowdfunding event will be organised more formally. This one was put together rather hurriedly, though thankfully the result was perfection itself. Thank you all once again; if anyone was left out, please message me privately and I will add your name."],"zh":["午夜摩爾掌門1000肅某人288car100888胡鬧30紙牌國王軍刀10郭靜怡507繁曦25鑫磊25逍遙龍承24意中人3","方圓6666死水100流浪者14千只鶴30隨遇而安24失溫戰爭25忘川泛舟2夢無憂200井鹽20光明宇城100。。。。。24悟了個空666風塵盡藏100fizz88t111鏡子想穿衣20孫建1888say蘭200微涼、如夢20古月山24檐下等歸人30意識愛看書6666阿里阿多豬仔24辰星100你丑你滾開50有人我2座山客齊天18奈何8888夏日糾結成3naoid25自由者笛10時光不載3乘風200于榮28淺吟花開花25認是她的人都不是好人24i24羊毛餡小瀧27迪亞波羅48吳旭峰10eason陀飛輪15青蚨50意義蠱66蠱吧元老25更容易記住888小小浪5oonancient50官方看客496星星666孤身一人，24模糊5時過境遷66虛勝實200戈敏強28222墜50很膩害人197琉璃十字架4改變。20李浩50江昆24王冬冬冬20涼涼50tg、yu30子騰20紅月24小杰100炎黃15時培志100梁公正24阿李玄門真人40紫電50元弘2瑞杰30口口100星36徽州少爺it男可請教100歐陽湯遠2010不世10j24星辰無云10走走停停5aa唯愛游樂5董事長永勝10阿李玄門真人55刀碎舊夢7robs25笑魔無間10za20胡泳濤200你猜28忠實的讀者，孫煥章100青50春秋蟬50宅基胖25智障蠱24善淵100季節性犯二25王習平100黑非灰30自由蠱50冽心150孫悟空zzz24持戈的持戈25沉默的鱷魚100魚十50子敬30夢魘十二40張辛200淡忘你的素顏10藍神王233戴巍50kz最初的夢100傅安24天下之大無法無天2離譜100阿飛24小白5大蘑菇菌200煙雨微茫君24e文5醒著做夢10涯之角三15萌萌奴情獸菌30寒川遠［數字省略］幸運數字九77邪殺好人15旺旺旺100舒家大少24da10夢13倪先生10蘭開心2018帝軒轅戰歌50馬屁蠱24蕭條凡塵心24內涵段子tv秋10落花回憶完我，麋鹿猊24韻芷容樹給孤獨園10過河卒48無限風武庸65枯月滄瀾5ds祥妹助力24肖霸天生而為魔50低語52唯愛耳又","uce50燈火闌珊30qiupeng24狂傲邪帝8似水流年蠱50古月虛偽100嘉24歇斯底的黎明z3在彼岸的狴15李浩鋒40柳貫一音凡人希兒24天銘1594純爺們兒30守候35書友［數字省略］n9292derbder帥氣的乾24ky613不覺40下弦月100令尊不知我這么叼25書友［數字省略］抉擇的心情25蘇陌淺落30白河愁70雨落未敢愁24非常男人100t書癡5z10eo金杰在此20方源男神一次九日50楊英豪60仙道殺招萬我100這個星期就不去蹦迪了260冰凍火球九轉殺招一一命敗8清凝attt24當初多特別50神秘的守護94100凈魂極雪50北國的雪25怕受傷的我40qstar50就這樣吧葬歌江淺24引戰25左右為嬲30最有應得100未知果50","keyuanquan25月影之光30vfdfdf30方源小朋友","ps：打問號的是錢查不到啦。肯定還有遺漏的，但是沒有辦法，只能做到這么多了。這份數據是我一個個查，然后一個個記錄下來的。累的同時也感到很暖心啊。下一次眾籌會更正式一些的。這次眾籌活動舉辦的有些倉促，好在結果很完美再一次感謝大家，若有遺漏，可私聊我，我會添加上去的"]},"2060":{"en":["Phew... this passage of The Legends of Ren Zu is finally finished.","Clearly, this section of The Legends of Ren Zu is the longest one written thus far. It is the fruit of roughly a week of contemplation and plotting.","It was terribly difficult!","I revised it numerous times from the very beginning; even choosing the allegorical figures required the utmost care. Take Predicament, Strength and Weakness, and Calamity and Tribulation, for instance. The three sub-figures contained within Predicament (Hardship, Loss, and Calamity and Tribulation) were selected through rigorous sifting. At first, there were at least ten such figures. Over the days that followed, I painfully pared away more than half of them. At the final juncture, I also excised Difficulty and Ease; otherwise, the full text would have grown longer still.","This passage of The Legends of Ren Zu needed to echo the main narrative. Thus we have the sequence in which Ren Zu suffers Hardship, suffers Loss, endures Calamity, and dies when his heart is eaten, corresponding respectively to Spectral Soul's Food Path killer moves and to Fang Yuan's own predicament.","Many perceptive readers will have noticed that the connection between The Legends of Ren Zu and the main text this time is more a relationship of contrast and parallel. The two threads subtly echo each other. For example, in The Legends of Ren Zu, Ren Zu encounters the greatest Predicament of his life, and Fang Yuan is in the exact same position. Ren Zu struggles on the brink of death; so does Spectral Soul, so does Fang Yuan, and so do others such as Wang Xiao'er (Wang Xiao'er is an important supporting character, as you will see as you read on). Or again, Ren Zu's attempt to use Attitude Gu and Self Gu to deceive Predicament mirrors Fang Yuan inside the Myriad Year Battle Flying Car using his own wills in an attempt to deceive Spectral Soul. All of these elements reflect and illuminate one another.","Ren Zu is the protagonist of The Legends of Ren Zu; how should the Gu worms upon his person react and interact when he confronts Predicament? That question could not possibly be neglected. I spent at least three days pondering that aspect alone.","And regarding the Ten Extreme Physiques, in this chapter there is at last welcome progress: Da Li Zhen Wu (True Warrior of Great Strength) is born!","Once this major story arc is completed, I encourage everyone to read through it again from the beginning. Reading at a pace of one chapter a day, the pacing may feel slow, but when read straight through in a single sweep, you will make altogether different discoveries.","Reading 《Gu Zhen Ren》 for the first time and reading it for the second time yield very different experiences. Especially in this sequence of chapters, the true brilliance lies not only on the surface (Fang Yuan struggling against relentless pursuit), but in deeper layers beneath: the structural resonance between The Legends of Ren Zu and each character, whose architectural beauty can only be appreciated when viewed as a whole; and the intricate scheming among factions and individuals, above all the three-way contest between Qi Jue, Spectral Soul, and Fang Yuan...","After you read tonight's second update (a bonus chapter for Alliance Lord Xiao Zhenren), this will become clearer still.","Recently I read a book review by a reader friend that moved me deeply. Its gist was that 《Gu Zhen Ren》 is actually a work of continual growth: it leaned somewhat towards a dark style at the beginning, yet by the middle and late stages it grew ever more grand and majestic in scope; to label this book merely a 'dark novel' (黑暗文) is in fact one-sided.","That review prompted me to examine myself.","《Gu Zhen Ren》 has been written over roughly six years, and across so long a span, its style has indeed evolved. Just as that review observed, it leaned towards a dark style at the start and gradually transformed thereafter.","On the one hand, there were external causes: from the day this book was launched, it has been subjected to repeated censorship reports right up to the present day. The passage of time has not made it any safer; on the contrary, the peril has only grown more acute. Given the broader national climate, I had no choice but to shift the edge of my brush.","On the other hand, there were internal causes: as an author, I myself have grown a great deal, especially through the realizations gained during my recent hiatus.","When writing the early stages of 《Gu Zhen Ren》, I relied on a surge of hot blood, defiance, and untamed pride, pouring my whole mind into writing without a thought for rankings or money.","At first very few paid attention, yet later more and more readers arrived; the response grew huge, and polarised reviews multiplied.","Thus, by the middle stages of 《Gu Zhen Ren》, my ears were filled with clamorous noise, as though I were standing in the middle of a bustling marketplace. Worldly affairs crowded in from every side, setting my state of mind swaying and leaving the lake of my heart restless and agitated.","Now, having reached the late stage of 《Gu Zhen Ren》, because The Legends of Ren Zu and the myriad threads of the main plot have grown so numerous, every step forward feels arduous and the writing is extraordinarily difficult. Often the spirit is willing but the strength falls short, and I feel my own smallness more acutely than ever.","My recent hiatus and solitary retreat saved me!","It was as if the noisy marketplace around me gradually shrank away. The river-like crowds of people beside me grew fewer and fewer, until all that remained at the street corner was a single writing desk, a dim yellow desk lamp, and me.","The myriad voices that had lingered in my ears faded away completely, leaving only the steady pounding of my own heart.","During my retreat, I did not look at a single QQ message or WeChat text; I devoted my whole mind solely to thinking and writing, until at last I broke through the bottleneck before me.","In truth, was not the greatest Predicament faced by Ren Zu in The Legends of Ren Zu, and the greatest predicament faced by Fang Yuan, also the greatest creative predicament I myself had faced thus far in my writing?","Now I look upon 《Gu Zhen Ren》 anew. Spanning some six years of time, this book has endured countless blows, torments, curses, and doubts. Look at the review section: the abuse, the questioning, the curses have never once ceased.","At first I met them with fierce intensity; then my emotions rose and fell unevenly; and finally, everything settled into stillness.","All that remains now is the aspiration and steadfast resolve to bring this work to completion.","Regardless of rankings, regardless of income, regardless of the clamour of the outside world, there is only this single thought: the pure impulse of creation.","Let them report it; let them question it; let them sneer in disdain; let them rage in fury.","I will simply focus on finishing this novel; that is all I can control.","Of late, I have come to realise ever more clearly how small I am as an individual, and how very limited my abilities are.","I will keep writing just like this, until the day 《Gu Zhen Ren》 reaches its conclusion.","Starting in September, I have set myself a modest provisional goal: to maintain a steady pace of one chapter every day for a full month! If new Alliance Lords emerge during this period, I will do my best to add a bonus chapter for each.","However, if at any point during this time I feel unable to produce prose that meets my own ideal standard, I will still choose to enter retreat. Should that happen, that modest goal will have to be set aside for the time being.","As for how long such a retreat might last, I cannot say; in any case, to conquer a creative impasse, the work must first satisfy me.","If you find it good, lend your support; if not, I never force anyone.","So be it.","Oh, and there will be a second update tonight, a bonus chapter for a new Alliance Lord. Likewise, it is a chapter that puts the finishing touch on the arc."],"zh":["呼……這一段的人祖傳終于寫完了。","顯而易見，這段人祖傳，是迄今為止最長的一段。是構思了大約一周的成果。","很難！","我當初修改了不少次，單就意象而言，就得慎重選擇。比如困境、強弱、災劫。困境中包含的苦頭、虧、災劫，這三種意象是經過精挑細選的。在剛開始，這種意象至少有十個。隨后的幾天，我忍痛割愛刪減了大半。最終關口，我又將難處、易處這兩個意象去掉了。否則的話，全文會更長。","這段人祖傳，我需要呼應正文。所有，有了人祖吃苦、吃虧、忍受災難、被吃心身亡的幾個歷程。分別照應了幽魂的食道殺招，以及方源本身的處境。","許多讀者朋友應該可以察覺到，這一次的人祖傳和正文之間的聯絡，更多的是一種對比。兩條線之間隱隱呼應。比如《人祖傳》中人祖遭遇了一生中最強的困境，方源同樣如此。人祖垂死掙扎，幽魂如此，方源也是如此，其他人比如王小二還是如此（王小二是個重要配角，大家往下看就知道了）。又比如人祖曾用態度蠱自己蠱，企圖欺騙困境，也是和方源在萬年斗飛車那邊利用自身意志，企圖欺騙幽魂一樣。這些東西都是相互交映的。","人祖是《人祖傳》中的主角，他身上的蠱蟲在他和困境互動的情況下，又有什么樣的精彩反應？這一點絕對不能不考慮。在這方面，我至少思考了三天。","還有十絕體的問題，在這個章節中，終于又有可喜的進展——大力真武體誕生了！","等到這段大劇情寫完，大家可以重新看一遍。一天一更，大家可能覺得節奏緩慢，但其實順下來看，會有不一樣的發現。","《》這本書，你第一遍看和第二遍看，感受是不同的。尤其是這段章節，真正的精彩除了表面上的方源掙扎，對抗追殺，其實還有更多深層次的東西。比如人祖傳和各個人物之間的照應，這從整體來看，才能發現這種小說鋪設上面的美。又比如各方勢力、各個人物之間的謀算，尤其是氣絕、幽魂、方源三者之間……","大家看完今天晚上的第二更，為蕭真人盟主的加更，就會更加明白一些了。","最近看到了一位讀者朋友的書評，感觸尤深。大意是：《》這部作品其實是成長性的，起初是偏向黑暗風格一些，但得到了中后期越發大氣磅礴。單說這本書是黑暗文，其實是偏頗的。","這個書評觸發了我對自身的審視。","《》寫了六年左右，這么長的時間，的確風格上有所變化。誠如這個書評所言，剛開始偏向黑暗風，其后漸有所變。","一方面，是外部原因，本書從開書一來，就屢遭舉報，直至最近也是如此，并沒有隨著時間流逝而安全，反而越發驚險。國家大局如此，只得轉變筆鋒。","另一方面，是內部原因。身為作者的我，成長不少。尤其是前段時間斷更，有特別的感悟。","寫《》前期的時候，我憑借的是一腔熱血，桀驁和不馴，一門心思寫，不管什么成績和錢財。","起初關注者寥寥，但而后越來越多，反響很大，兩極評價極多。","所以，寫到《》中期，我的耳畔盡是嘈雜之音，仿佛置身熱鬧街市。種種俗事紛至沓來，令我心境搖曳，心湖浮躁。","寫到現在，到了《》的后期，因為《人祖傳》，正文各種線索太多，令我舉步維艱，寫的異常艱難。時常有心無力，越感自身之渺茫。","前段時間的斷更閉關，拯救了我！","就像是周圍的鬧市，逐漸逐漸收縮。身邊如江海般的人流，越來越少，越來越少，直至僅剩下街口的一張書桌，一盞昏黃的臺燈，一個我。","一直縈繞耳畔的諸多聲音，也逐漸消散全無，只剩下我砰砰直跳的心聲。","閉關的時候，我從未看過任何QQ留言，微信短信，就是一門心思地去想，去寫。終于將眼前的瓶頸突破。","其實，人祖傳中人祖面臨的最大困境，方源面臨的最大困境，何嘗不是我迄今為止寫作方面的最大困境？","如今，我再看《》。這本書跨越了六年左右的光陰，遭受許許多多的打擊、折磨、詛咒、質疑。你看書評，那些罵聲、質疑聲、咒罵聲從未停止過。","起先我懷揣激烈，隨之心緒起伏不平，最終沉淀下來。","只剩下的，是對完成這本作品的渴望和堅定。","不管什么排行，也不管什么收入，不管世外紛雜，只是這個念頭，純粹的創作的念頭。","讓他們舉報吧，讓他們質疑吧，讓他們不屑一顧，讓他們怒不可遏。","我只管寫成這部小說，我也只能管這么多。","最近這段時間，我越發認識到，我個人的渺小，我的能力是非常有限的。","我會就這樣寫下去，直至迎來《》的完結。","九月開始，我暫定一個小目標，那就是每天穩定一更，維持一個月！期間有新盟主，盡量加更一章。","但如果在此期間，我覺得無法寫出理想標準中的文字，我還是會選擇閉關。屆時，這個小目標就只能暫時放棄了。","至于，閉關多長時間我也不清楚，反正要將難關攻克，首先得讓自己滿意。","你若覺得好，你就支持。不支持，咱絕不強求。","就這樣吧。","哦，另外，今天晚上有第二更，是新盟主的加更。同樣，也是一個畫龍點睛的章節。"]},"2218":{"en":["Gu Alliance Group: 858848609. Anyone who holds Alliance Lord (Mengzhu) status on my works, regardless of which book, is eligible to join this group. After joining, please verify your Alliance Lord status with an administrator first; a screenshot will suffice.","Additionally:","This round of burst updates ends here: a total of 6 chapters have been released, paying back 5 owed bonus chapters. The remaining recipients to whom bonus chapters are still owed are: Logo Sheji Dasai Di Yi Ming, Lvmeng Hanbing, Shuyou [number omitted], Tianyuan Zhihai, Shuaishuai De Jiaqi, Gu Yue Yinhuang, Yuxin Daozhe, Qingfeng Wenxian Zui Mingyue Huan Menghui, Dadadada Lizi, Zhefen Rongyao Yin Ni Er Guangmang Wanzhang, Shiguang Rongyi Ba Ren Pao, Chikougua, Sanchen Yaoshi, Xianshi Meihuo Rensheng, and god Shentasi.","That leaves 15 owed bonus chapters in total. (The count is definitely accurate, because I was not the one who counted it!)","And one more thing:","The bonus chapter policy for this book is being adjusted.","The system of adding bonus chapters for each new Alliance Lord is hereby discontinued; instead, we will adopt [policy wording missing from the source], adding 1 bonus chapter.","Lately I have not been eating well, sleeping well, or even playing Hearthstone. I simply wanted to have a peaceful New Year, using every spare moment to type away with all my might!","The fruit of that effort is today's burst update.","My hands are utterly crippled...","Especially with so many characters and so many narrative threads, it is genuinely difficult to write.","If I write too fast, the quality cannot be guaranteed; take the character poems and chants, for instance, each of which is a small labour of my heart's blood.","Reaching today's output required me to walk straight through a Life-Burning Liver Formation and forcefully ignite my bloodline.","I have reached the absolute limit of my ability!","Worst of all, I have been living in terror every single day, dreading the appearance of yet another new Alliance Lord.","Our Alliance Lords have been far too enthusiastic, and I am truly powerless to keep honouring the old promise of one bonus chapter per Alliance Lord (clutching my head and weeping). Therefore I am adjusting the policy and will no longer add bonus chapters for new Alliance Lords (in truth, at the very beginning I did not add bonus chapters for Alliance Lords either; somewhere along the way, for reasons unknown, I somehow got swept into that rhythm).","Of course, to compensate our Alliance Lords and provide them with better benefits, after consulting with the management team, we have decided to establish the Gu World Alliance Lord Group along with the following three major benefits:","1. A custom-designed exclusive Alliance Lord logo (commissioned by me personally from a professional designer);","2. A handwritten Alliance Lord congratulatory card written by me personally (if you would like one, please register your mailing address after joining the Alliance group);","3. I will personally join the group chat at least twice each month to converse with all Alliance Lords;","4. Currently confidential."],"zh":["蠱盟：858848609。但凡的盟主，不限書籍，皆有資格進入本群。進入盟群后，請優先向管理員驗證盟主身份，截圖即可。","另外：","這一次的爆更到此為止，一共更新6章，償還5章加更欠債。剩下的加更對象分別是：logo設計大賽第一名，律夢寒冰，書友［數字省略］，天元之海，帥帥的佳奇，古月陰荒，玉心道者，清風聞仙醉明月喚夢回，大大大大貍子，這份榮耀因你而光芒萬丈，時光容易把人拋，吃口瓜，三辰耀世，現實魅惑人生，god神塔斯。","還有15張欠更。（算的肯定對，因為不是我算的！）","另外的另外：","本書加更策略調整。","取消盟主加更制度，采用","加更1章。","最近我是吃不好，睡不好，爐石也不打了。就是想過個好年，利用一切空余時間努力碼字！","成果就是今天的爆更了。","手殘啊……","尤其是人物太多，線索太多，真的不好寫。","寫快了質量就保證不了了，就比如唱詩，那都是我的小小心血。","現在這種程度，完全是我走了一趟肝命大陣，爆種之后寫的。","到達能力極限了！","關鍵是每天都活在恐懼當中，生怕又有新盟出現。","各位盟主過于熱情，實在無能為力再遵循之前一盟一更的承諾(抱頭哭)。因此調整政策，不再為新盟主加更（其實最開始的時候的盟主，也沒有加更多，中途不知道為什么，就莫名其妙地被帶節奏了）。","當然，為補償盟主們，也為了給盟主提供更好的福利，在我和管理組商議后，決定成立蠱界盟主群，以及以下三大福利：","1.盟主專屬訂作logo(我專門找設計師設計的哦)","2.由我親筆寫的(微笑)升盟賀卡(想要的，請進入盟群后登記地址信息)","3.本人每個月至少兩次入群與各位盟主交流","4.目前保密。"]},"2250":{"en":["I am not sure who first said it: a web novel's ultimate dreams probably come down to two things.","One is selling its IP adaptation rights; the other is receiving an full-platform recommendation.","Time passes so quickly.","Quietly and without fanfare, this book has already surpassed 7,000,000 Chinese characters.","To be honest, according to my original outline, it was supposed to end at 5,000,000 characters.","When I reached 5,000,000 characters, I thought: 'Hmm... 6,000,000 characters should be enough to finish the book.'","When I reached 6,000,000 characters, I thought: 'Hmm... 6,500,000 characters should wrap it up and complete the outline.'","And then, when I reached 6,500,000 characters: 'What is going on? Why is there still so much left that I need to express?'","That is why, midway through this book's run, I announced its impending completion several times, and every single prediction failed.","Now that I have written 7,000,000 characters: hmm... I feel that estimating when the book will end no longer has any meaning.","Because...","Because I have never once guessed it right!!","I had better stop trying to calculate it altogether (clutching my head)...","Even at 7,000,000 characters, I feel that the entire book remains firmly under my control, even if the outline has been revised countless times (holding back tears)...","Moreover, the book's subscription results have been growing better and better.","That was truly beyond anything I ever anticipated! I still remember when I first began writing this book, doing so purely out of personal interest with zero expectation of royalties.","Truthfully, a novel that continues to see its results climb even after 7,000,000 characters is a rare thing indeed.","It is all thanks to you!","《Gu Zhen Ren》 has now entered its late stage, and the true thematic core of this book will gradually come into full view.","I think it is going to be quite splendid.","Additionally, tonight I will open another batch of character profiles on Qidian, where everyone can like their favourite characters and upload pictures.","I will share those uploaded character illustrations closely with the manhua adaptation team; it is very likely that the visual designs of characters in the manhua will gravitate towards the directions most endorsed by readers!","The manhua has now updated to the chapter 'A Demon Walking in the Light'. Earlier there was the sequence where Fang Yuan dismembers someone and delivers their remains in gift boxes; I took a look at it, and the visual intensity is quite bold.","Fang Yuan drags a body leaving a trail of blood all the way, then packs the pieces into boxes to present as gifts.","The manhua adaptation team really dares to court death, furiously rubbing right up against the edge of the censorship crab and testing the boundaries back and forth.","Honestly, a manhua adaptation willing to restore the novel with such intensity is rarely seen.","If you are interested, do go and take a look. If you have any feedback, you can leave comments directly on the manhua page or report them back to us here, and I will communicate fully with the adaptation team.","When I read the manhua now and see Gu Yue Fang Yuan back on Qing Mao Mountain, I cannot help feeling a deep sense of the passage of time.","Without our realising it, we have already travelled so very far!","How can you read the manhua?","Very simple.","Search for Tencent Manhua (Tencent Comics), enter the site, search for [term missing from source], click, and read!","Or on mobile, download the Tencent Anime/Comics App, enter, search for [term missing from source], click, and read!","Oh, and one more thing:","If you head over there from the novel to show your support, feel free to leave some bullet comments (danmu) identifying yourselves so we can see how many of our own people are there. Just please do not act as spoiler hounds..."],"zh":["不知道誰說的：一本網文作品的夢想啊，大概就是這么兩個。","一個是賣出ip版權，一個是全渠道推薦。","時間過得挺快。","悄悄的，這本書已經過700萬字了。","說實話，按照我的大綱應該是500萬字就結束的。","當我寫到500萬字的時候，覺得：嗯……600萬字應該可以完本了。","寫到600萬字，覺得：嗯……650萬字應該可以結束了，大綱可以寫完了。","然后寫到650萬字：怎么搞的？怎么還有很多要表達的東西呢？","所以這本書中途，有幾次完本的宣告，然后都失敗了。","現在寫到700萬字：嗯……我覺得預估到什么時候完本，已經沒有意義了。","因為……","因為我從來就沒有算對過啊！！","我還是不算了罷（抱頭）……","寫到700萬字了，我覺得整本書基本上還是在我的控制之下的。雖然大綱修改了無數次（含淚）……","本書的成績也越來越好了。","這點真的是始料不及！我記得剛剛寫書的時候，是抱著零稿酬純興趣去寫的。","說實話，寫到700萬字，成績越來越好的書，還是少有的。","多虧了大家！","《》這本書已經進入后期了，這本書真正的主題內核也會逐漸凸顯出來。","我覺得會蠻精彩的。","另外今晚會再開一批角色欄，大家可以給自己喜歡的角色點贊，上傳圖片。","這些上傳的角色圖片，我會和漫改組那邊密切交流，很可能漫畫的人物形象，會根據大家最認可的方向靠攏！","漫畫已經更新到了“魔頭在光明中行走”。前面有一部分是方源分尸送禮，我看了一下，尺度蠻大的。","方源將整個人拖了一路血，然后又裝到盒子里送禮。","負責的漫改組，真的是敢作死，在河蟹的邊緣瘋狂摩擦，來來回回地試探。","說實話，能夠這么大力度地還原小說的漫改，也是不多見的。","大家有興趣地話，可以去看看。有什么意見，可以直接在漫畫那邊提，也可以向我們這邊反應，我會和漫改組那邊全力溝通。","現在我看漫畫，看到青茅山的古月方源，頗有些滄桑的感慨啊。","原來不知不覺間，我們已經走了這么遠！","如何看漫畫？","很簡單。","先搜索騰訊漫畫，進入后，搜，點開，看！","要看，直接下個騰訊動漫app。點，進去，搜，點開，看！","哦哦，還有還有。","如果大家是從小說這邊轉過去支持的，不妨留一些彈幕，表明身份，看看自己人有多少。但是千萬別當劇透汪啊……"]},"2272":{"en":["Recently I have been reading through reader comments, and I thank our enthusiastic readers for their pointers. Quite a few people have remarked that the plot feels padded ('watery'), when in truth I have put a great deal of deliberate care into it. Take the choice of supporting characters in this very chapter, for instance: every one of them was selected after deep consideration. On the surface, the thread of this chapter is the campaign against the Fang clan, while beneath the surface it centres on Justice Gu, revealing the way Heavenly Court operates, the grand strategy of Star Constellation Immortal Venerable, and the ethos of the Tie clan itself.","Yet I must admit that 《Gu Zhen Ren》 is not particularly well suited to being read chapter-by-chapter as a daily serial. Because there are so many narrative threads and so many characters, once the canvas is unrolled, the overall scale expands dramatically. The ideal way to follow a serial is probably around 13 chapters, which is why so many readers feel the earlier chapters are exciting.","In truth, the late stage holds a great deal of brilliance as well; it is simply a different kind of brilliance from the early volumes. Once you read it through continuously, you discover how characters echo and answer one another, how events ripple across the world, and how figures introduced millions of Chinese characters ago still play vital roles in the late stage. Every character possesses their own aspirations and philosophy; the entire world is alive.","By the final stage of this book, as these characters clash over life and death and their ideals collide, the rises and falls of their respective destinies will strike resplendent sparks from every one of them!","This method of writing is much closer to traditional literature, and in web fiction it is indeed a thankless task. Because in the medium of serialised web novels, the content of each individual chapter is magnified infinitely in the reader's immediate perception, while the beauty of the overarching architecture is shrunk smaller and smaller. My outline is over 860,000 characters long. For every single chapter, I spend at least half an hour plotting and structuring before I begin typing.","Very few web novels attempt to weave together so vast a cast of characters. For me, too, this is an immense challenge. I do not know what the final outcome will be, whether triumph or failure, yet I have found genuine joy as a writer within that very challenge.","At the same time, I understand that many readers only glance at a chapter for a few minutes each day, and have actually forgotten many of the earlier characters.","I have carefully read all the suggestions offered by several reader friends recently.","Many of those suggestions are very fair and pertinent.","For example, regarding the excessive number of typos: on this point I must offer a solemn apology. I have indeed fallen short here. Currently, at regular intervals, I go back and correct the typos spotted by readers. Going forward, I will strive to proofread each chapter several more times before uploading. In truth I do check my drafts, but because I am already too familiar with the text, my eyes skim over it too quickly; honestly, proofreading one's own work is quite difficult, whereas a first-time reader spots typos far more easily.","There were also suggestions regarding my narrative method and style.","First, the management team has prepared a reader questionnaire that will be distributed across WeChat, the QQ groups, and Baidu Tieba; please take a moment to fill it out so I can see everyone's thoughts.","Second, I have reflected deeply on the matter myself.","For me, switching to a simpler writing style would be easy. Writing in a flat, linear, single-thread manner would certainly yield higher immediate satisfaction for daily serial readers, and I would earn more money as well; yet doing so would make the work shallow and bland ('bai').","Writing in a flat, linear style requires far less brainpower and offers far less challenge than my current method, which would diminish my joy in writing.","In my own positioning of 《Gu Zhen Ren》, making money has always been placed last.","I think that if I can update a bit more frequently, the reading experience for daily followers may improve. After all, when viewing a single chapter in isolation, the plot progression is necessarily limited, which is an inherent drawback of a method that orchestrates a large ensemble cast.","The trouble is that this method requires extensive plotting and intricate arrangement, leaving relatively little time for actual typing.","That is why the update volume has been limited to what it is.","I ask for everyone's mutual understanding.","I will do my utmost to update more.","However, everything must remain premised upon quality.","Thank you all for your suggestions; I saw several extraordinarily long, thoughtful posts written by reader friends, and I was deeply moved.","I know that all of it comes from your love for this book!","Especially the posts that even included pictures; wow, truly impressive."],"zh":["最近看了一些評論，多謝熱心讀者們的指點。不少人反應劇情水，其實我是有很多用心的。比如說這一章的幾個配角的選擇，都是經過深思熟慮的。本章的線索表面上是討房之爭，暗中是正義蠱，揭示的是天庭的行事之道，星宿仙尊的謀略，還有鐵家本身的思想。","但我必須承認《》這部小說，并不太適合追更來看。因為線索太多，人物太多，一旦鋪開來寫，整個規模就猛地膨脹了。最適合追更的，是13章左右吧。所以很多人都覺得前幾章精彩。","其實后期也有很多的精彩，只是這種精彩和前期是不一樣的。一旦通讀下來，就會發現人物相互照應，事件相互影響，幾百萬字前的人物，在后期仍舊有表現。每個人有各自的述求和思想，整個世界都是活著的。","等到本書末期，這些人物的生死激動，理念碰撞，他們在各自命運中跌宕起伏，會令自身綻放出絢爛的火花！","這種寫法更貼近于傳統文學，的確吃力不討好。因為網文這種體裁，每一章的內容會在讀者們的觀感中被無限放大，整體的布局之美反而縮小又縮小。我的大綱有86萬多字。每一章構思的時間，至少是半小時，然后才開始碼字。","很少有網文，會涉及到這么多的人物來寫。這對我而言，也是一個巨大的挑戰。我也不知道最終的成果會如何？是成功，還是失敗。但我從這個挑戰中，感受到了寫作的樂趣。","但我也明白，很多時候讀者朋友們只是每天看一眼，看個幾分鐘，很多人物其實大家都忘了。","最近幾位讀者朋友們的建議，我都認真地看了。","很多建議非常中肯。","比如錯字太多，這點我要鄭重道歉。的確是我做的不夠好。目前每隔一段時間，我都會將讀者朋友們發現的錯字給改回來。今后盡量做到多檢查幾遍，再上傳發布。其實我有檢查，只是我對文章太熟悉了，容易看快，老實說，檢查其實蠻難的。第一次讀，往往更能發現錯字。","還有一些寫法、風格上的建議。","首先，管理組做了一個問卷調查，會在微信、qq群、貼吧等渠道發布，大家盡量做一下。讓我看看大家的想法。","其次，我進行過一番反思。","對我而言，改寫法很容易。平鋪直敘的話，的確會讓讀者追更的時候，好評度更高一些。我賺的錢也能更多一點，但是這樣就白了。","平鋪直敘地來寫，其實比我現在這個寫法更不耗腦子，更沒有挑戰性，我寫作的樂趣就降低了。","《》這部小說，在我定位里面，一直都是將賺錢放在最后面的。","我想，更新多一點，可能感觀上會有所調整。畢竟單看一章，劇情進展的確有限，我這個寫法要涉及到眾多配角，的確會有這樣的弊端。","麻煩的是，這種寫法上需要大量構思，精巧安排，導致碼字的時間其實并不多。","所以，更新就只有這么多。","大家相互理解一下。","我盡量更新多一點。","但一切都是以質量為前提的。","多謝大家提的建議，我看到一些朋友們發的帖子，很長很長的內容，很感動。","我知道，這都是對本書的愛！","尤其是還有圖片，哇，實在厲害。"]}};
    // The source compilation groups nine standalone items together. Some are
    // notices rather than essays; titles and attribution follow that witness.
    var standalone=ARCHIVE_WRITINGS;
    function archiveCopyButton(){return '<button type="button" class="archive-copy" data-archive-copy aria-label="Copy text" title="Copy text"><svg class="archive-copy-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/></svg><svg class="archive-copy-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg><span class="archive-copy-status" aria-live="polite"></span></button>';}
    var essay='<section class="archive-essays" id="standalone-essays" aria-labelledby="archive-essays-title"><h3 class="archive-section-title" id="archive-essays-title">Essays and other writings</h3><p class="archive-essays-intro">Essays, statements and announcements attributed to Gu Zhen Ren. Some contain later-story spoilers.</p><div class="archive-essay-list">'+standalone.filter(function(e){return !writingId||e.id===writingId;}).map(function(e){
      if(!writingId)return '<a class="archive-essay-link" id="writing-'+esc(e.id)+'" href="/wiki/author-writing-'+esc(e.id)+'/"><span class="archive-essay-type">'+esc(e.type)+(e.spoiler?' · Later-story spoilers':'')+'</span><strong>'+esc(e.title)+'</strong><span aria-hidden="true">Read →</span></a>';
      var text=writingTexts[e.id];
      function paragraphs(items){return items.map(function(p){return '<p>'+esc(p)+'</p>';}).join('');}
      var markup='<details class="archive-entry archive-essay-card" id="writing-'+esc(e.id)+'"><summary><span class="archive-essay-type">'+esc(e.type)+(e.spoiler?' · Later-story spoilers':'')+'</span><strong>'+esc(e.title)+'</strong></summary>'+archiveCopyButton()+'<div class="archive-writing-tools"><button type="button" class="archive-language-switch" data-writing-language aria-label="Switch to Chinese" aria-pressed="false"><span aria-hidden="true">文 ⇄ A</span> <span class="archive-language-label">中文</span></button></div>'+(e.caution?'<p class="archive-source-caution">'+esc(e.caution)+'</p>':'')+'<div class="archive-writing-text" lang="en" data-writing-text="en">'+paragraphs(text.en)+'</div><div class="archive-writing-text" lang="zh-Hant" data-writing-text="zh" hidden>'+paragraphs(text.zh)+'</div>'+(e.id==='326'?'<aside class="archive-compiler-note" id="compiler-commentary-326" aria-label="Compiler’s commentary"><h4>Compiler’s commentary</h4><p><strong><em>Posted after Qidian editors intervened over Volume 2, Chapter 27 (&#39;Flesh and Blood Reunited&#39;, in which Fang Yuan burns the Bai clan twins alive in a furnace to refine the Bone Flesh Unity Gu). Notice how Gu Zhen Ren notes that Chapters 27, 28, 32, and 34 were subsequently modified on Qidian (whilst Golden House had already captured the uncensored May 2013 originals), recites the official &#39;Eight Honours and Eight Disgraces&#39; verbatim, and concludes with a four-tier age advisory asking readers over twenty-eight to &#39;let this book endure, to bear witness to freedom of speech in the online environment&#39;.</em></strong></p><p class="archive-source-caution">The capture date and uncensored status of the Golden House text have not been independently verified. A separate mirror has a different opening and includes a sentence not found in the EPUB.</p></aside><details class="archive-source-details"><summary>Source details</summary><p>Original Chinese title: 關于第二卷二十七節不恰當情節的聲明與致歉<br>Volume 2: The Demonic Youth Leaves the Mountain (第二卷：魔子出山)<br>Golden House chapter ID: 6827762 · Listed update: 2024-10-29 17:42:00 · Character count: 714</p></details>':'')+(e.id==='1318'?'<aside class="archive-compiler-note" aria-label="Compiler’s note"><h4>Compiler’s note</h4><p>The supplied Golden House EPUB lists 2 July 2016 as its update date; the original publication date has not been independently verified. The English restores 《Gu Zhen Ren》 where the Chinese witness leaves the title blank.</p></aside><details class="archive-source-details"><summary>Source details</summary><p>Original Chinese title: 半年總結,有些心里話想說<br>EPUB volume heading: 第五卷：宿命大戰前奏（魔王縱橫）<br>Golden House chapter ID: 11831230 · Listed update: 2016-07-02 03:51:00 · Character count: 762</p><p>The English heading is editorial. The Chinese text contains empty 《》 title marks and stray “U8小說８`” text, which the English translation omits. The EPUB is a secondary witness; its update timestamp does not by itself establish the original publication date.</p></details>':'')+(e.id==='1403'?'<aside class="archive-compiler-note" aria-label="Compiler’s archival context"><h4>Compiler’s archival context</h4><p>Published on August 26, 2016, announcing a self-funded giveaway of custom character illustration postcards bearing character verses and Gu Zhen Ren&#39;s handwritten signature.</p></aside><details class="archive-source-details"><summary>Source details and translation notes</summary><p>Original Chinese title: 8月份蠱真人簽名明信片贈送<br>Volume 5: The Demon King Reigns Supreme (第五卷：魔王雄霸)<br>Golden House chapter ID: 11999963 · Listed update: 2016-08-26 11:20:00 · Character count: 941</p><p>The English heading, volume name and archival context are the compiler&#39;s. The Chinese chapter gives the volume as 第五卷：宿命大戰前奏（魔王縱橫）, which does not match the established volume name; this discrepancy is unresolved.</p><p>The Chinese notes have empty 《》 and blank quotation marks for the VIP group name and one WeChat account name; “[Gu Zhen Ren]” is a reconstruction. The Tieba note uses 明細片, apparently a typo for 明信片 (postcard), read here as postcards. The Chinese does not name the Tieba forum. “Character verses” translates 詩號 tentatively; its precise meaning has not been confirmed.</p></details>':'')+'<p class="archive-attribution">Gu Zhen Ren · English edition: The Omniarch</p><p class="archive-writing-source">Source: <a href="'+esc(e.url)+'" target="_blank" rel="noopener noreferrer">'+(e.id==='1753'?'69 Shuba ↗':'Golden House recorded link ↗')+'</a> · English archival edition supplied by The Omniarch.</p></details>';
      markup=markup.replace('<details class="archive-entry','<article class="archive-entry').replace('<summary>','<header class="archive-writing-heading">').replace('</summary>','</header><p class="archive-author"><strong>Author:</strong> Gu Zhen Ren</p>').replace(/<\/details>$/, '</article>');
      // Give the copy control its own row before the heading, without indenting the title.
      markup=markup.replace(archiveCopyButton(),'').replace('<header class="archive-writing-heading">',archiveCopyButton()+'<header class="archive-writing-heading">');
      var otherSource=e.id==='1753' ? '<p><a href="https://tw.hjwzw.com/Book/Read/32808,12621618" target="_blank" rel="noopener noreferrer">Recorded Golden House link ↗</a> (may lead to the book landing page).</p>' : e.id==='326' ? '<p><a href="https://cn.wa01.com/novel/pagea/guzhenren-guzhenren_3.html" target="_blank" rel="noopener noreferrer">Read a separate Chinese copy ↗</a> (differs from the EPUB).</p>' : '';
      markup=markup.replace('<p class="archive-writing-source">','<p class="archive-source-caution">'+(e.id==='1753'?'The English and Chinese here follow the 69 Shuba copy, with noted readings from the Golden House EPUB. The recorded Golden House link may redirect to the book landing page.':'The recorded Golden House link may redirect to the book landing page rather than this text. The supplied Golden House EPUB is the witness used for this edition.')+'</p>'+otherSource+'<p class="archive-writing-source">');
      if(e.id==='1998') markup=markup.replace('<p class="archive-writing-source">','<aside class="archive-compiler-note"><h4>Compiler’s note</h4><p>This roster is reproduced from the supplied Golden House EPUB, a secondary witness. The Chinese text runs names and numbers together. Boundaries in car100888, 戈敏強28222墜50 and 神秘的守護94100 are uncertain; the English does not present a split as fact. Long numeric portions that could be identifiers have been omitted in both languages, without assuming what they represent. 幸運數字九 is treated as the next contributor name, not as a label for the preceding number. The EPUB chapter contains the Chinese postscript once; an earlier version of this page repeated it three times in error. Amounts, attribution and original date are not independently verified.</p><p>The site calls Volume 6 The Demon Venerable Lives Eternal. Wikipedia’s list gives 魔尊永生; the EPUB heading reads 第六卷：魔尊永恒. These are different source readings, not evidence that either heading establishes the original publication date.</p></aside><p class="archive-writing-source">');
      if(e.id==='2060') markup=markup.replace('<p class="archive-writing-source">','<aside class="archive-compiler-note"><h4>Compiler’s note</h4><p>This translation follows a secondary EPUB witness. The original date and attribution have not been independently verified; the title has been restored where the Chinese text leaves it blank. See source details for translation and edition notes.</p></aside><details class="archive-source-details"><summary>Source and translation details</summary><p>The supplied Golden House EPUB labels this piece 蠱真人不是黑暗文 and lists an update time of 1 September 2018, 08:12. This is the mirror’s metadata, not an independently verified original publication date. The recorded online link currently redirects to the book page. The EPUB heading gives 第六卷：魔尊永恒; the site uses The Demon Venerable Lives Eternal, while Wikipedia’s volume list gives 魔尊永生.</p><p>The Chinese witness calls the newborn 大力真武體, literally the Great Strength True Martial Physique; the English uses Da Li Zhen Wu’s name in this context. “Dark novel” translates 黑暗文 without implying a specific English genre. “Myriad Year Battle Flying Car” is a tentative rendering of 萬年斗飛車, not yet checked against the site’s eventual translation of the later chapters. Qi Jue transliterates 氣絕. An English mirror of <a href="https://ranobes.net/reverend-insanity-v812312-244924/367482.html">chapter 2043</a> uses “Myriad Year Flying Warship” and “Demon Immortal Qi Jue” in the same battle; these are established alternative renderings, not evidence of this essay’s date or authenticity. The Chinese witness has empty title marks; 《Gu Zhen Ren》 in the English text is an editorial restoration of the apparent title. The stray end-of-reader text 您已閱讀完 has been omitted.</p><p>The piece refers to a later-stage storyline. The EPUB is not an authenticated primary source and includes other entries with mismatched headings or metadata; attribution and chronology for this piece require independent corroboration.</p></details><p class="archive-writing-source">');
      if(e.id==='2218') markup=markup.replace('<p class="archive-writing-source">','<aside class="archive-compiler-note"><h4>Compiler’s note</h4><p>This translation follows a secondary EPUB witness. Its original date and attribution are unverified; missing policy wording is marked rather than reconstructed. See source details for the edition and names.</p></aside><details class="archive-source-details"><summary>Source and translation details</summary><p>The Golden House EPUB titles the entry 蠱真人盟主群建立政策調整 and lists 29 October 2024, 17:42 as its update time. Essay 1 carries the same timestamp; this may reflect a later archive update, but neither that explanation nor an early 2019 original date is established by the text. The recorded link may redirect to the book landing page.</p><p>The EPUB heading gives 第六卷：魔尊永恒; the site uses The Demon Venerable Lives Eternal, while Wikipedia lists 魔尊永生. These variants do not establish a publication date.</p><p>Names are romanised rather than translated, including logo設計大賽第一名, which could be a descriptive label rather than a nickname. One long number following 書友 is omitted in both languages as a privacy precaution; its nature is unverified. Gu Alliance and Gu World Alliance Lord Group translate 蠱盟 and 蠱界盟主群.</p><p>The EPUB leaves the replacement bonus-chapter policy incomplete; the English does not supply a monthly-ticket threshold. It says “three major benefits” but lists four numbered items, which is retained as printed.</p></details><p class="archive-writing-source">');
      if(e.id==='2250') markup=markup.replace('<p class="archive-writing-source">','<aside class="archive-compiler-note"><h4>Compiler’s note</h4><p>This translation follows a secondary EPUB witness. The book title is restored where the Chinese leaves it blank, and missing search terms are marked. See source details for the edition and translation notes.</p></aside><details class="archive-source-details"><summary>Source and translation details</summary><p>The Golden House EPUB titles this entry 全渠道感言 and lists 5 March 2019, 21:02 as its update time; the original publication date and attribution are not independently verified. The recorded link may redirect to the book landing page. The EPUB heading gives 第六卷：魔尊永恒, while Wikipedia lists 魔尊永生 and this site uses The Demon Venerable Lives Eternal.</p><p>“Full-platform recommendation” translates 全渠道推薦. The EPUB has empty title marks where the English restores 《Gu Zhen Ren》, and leaves the manhua search terms blank. The apparent site artefact 吞噬tsxsw in the first sentence is omitted. 河蟹 literally means “river crab” and plays on “harmony,” a euphemism associated with censorship; the translation uses “censorship crab.”</p></details><p class="archive-writing-source">');
      if(e.id==='2272') markup=markup.replace('<p class="archive-writing-source">','<aside class="archive-compiler-note"><h4>Compiler’s note</h4><p>This translation follows a secondary EPUB witness. Its attribution and original date are unverified. The book title is restored where the Chinese leaves it blank; see source details for an uncertain numerical reading.</p></aside><details class="archive-source-details"><summary>Source and translation details</summary><p>The Golden House EPUB titles this entry 蠱真人后期的寫法答疑和溝通 and lists 25 March 2019, 20:51 as its update time. This is not an independently verified original publication date. The essay describes the Fang-clan conflict and Justice Gu; an <a href="https://www.scribd.com/document/716290270/Reverend-insanity-2262-2263">English novel mirror of chapters 2262–2263</a> contains related events. This raises questions about the heading or timestamp but does not establish the date or attribution. The recorded Golden House link may redirect to the book landing page.</p><p>The EPUB gives the heading 第六卷：魔尊永恒; Wikipedia lists 魔尊永生 and this site uses The Demon Venerable Lives Eternal. The English restores 《Gu Zhen Ren》 where the Chinese has empty title marks.</p><p>The EPUB reads 13章左右, rendered here as “around 13 chapters.” A lost separator could change the meaning, but a range is not established by this witness. The site marker 166網 has been omitted from the end of the Chinese text.</p></details><p class="archive-writing-source">');
      var source=markup.match(/<details class="archive-source-details">[\s\S]*?<\/details>/);
      if(source){markup=markup.replace(source[0],'');markup=markup.replace('<div class="archive-writing-text" lang="en"',source[0]+'<div class="archive-writing-text" lang="en"');}
      else markup=markup.replace('<div class="archive-writing-text" lang="en"','<details class="archive-source-details"><summary>Source details</summary><p><a href="'+esc(e.url)+'" target="_blank" rel="noopener noreferrer">'+(e.id==='1753'?'69 Shuba ↗':'Golden House recorded link ↗')+'</a></p>'+(e.id==='1753'?'<p>The Golden House EPUB labels its slot 贈書活動名單核對 (Book Giveaway Roster Verification), but its body is a different text about the book entering VIP subscription. Its displayed 2017 update date belongs to the slot; the body’s claimed February 2013 date has not been verified. The entry appears in a Volume 5 chapter list, not necessarily at the time it was written. The EPUB heading reads 第五卷：宿命大戰前奏（魔王縱橫）; the volume is also listed as The Demon King Reigns Supreme (魔王雄霸). The Qing Mao Mountain reference concerns Volume 1.</p><p>The 69 Shuba copy supplies items 2 and 3 and a fuller item 1, absent or damaged in the Golden House EPUB. The copies differ and neither has been authenticated against the original. The 69 Shuba date is unverified. Its text contains apparent corruption, including 數年 for the EPUB’s 無數年 and 命運常 for 命運無常; the English follows the EPUB at those points. Website artefacts are omitted. An unrelated advertisement following the EPUB text is omitted.</p>':'')+'</details><div class="archive-writing-text" lang="en"');
      return markup;
    }).join('')+'</div></section>';
    if(writingId){essay=essay.replace('<h3 class="archive-section-title" id="archive-essays-title">Essays and other writings</h3><p class="archive-essays-intro">Essays, statements and announcements attributed to Gu Zhen Ren. Some contain later-story spoilers.</p>','');return '<div class="author-archive author-writing-page"><p class="archive-back"><a href="/wiki/authors-archive/">← Author’s Archive</a></p>'+essay+'</div>';}
    return '<div class="author-archive"><p class="archive-back"><a href="/wiki/articles/">← Posts</a></p><header class="archive-intro"><span>POSTS · AUTHOR’S ARCHIVE</span><h2>In the author’s words</h2><p>An evolving collection of notes and statements attributed to Gu Zhen Ren, including essays and chapter postscripts.</p></header><section class="archive-method"><h3>About these entries</h3><p>Explore chapter postscripts attributed to Gu Zhen Ren, translated from Chinese. Each entry includes notes on its source and variations.</p><p>Read the <a href="/reader/preface/">Author’s Preface</a> in the encyclopedia Reader.</p></section><nav class="archive-sections" aria-label="Archive sections"><a href="#standalone-essays"><strong>Essays and other writings</strong><span>Essays, statements and announcements</span></a><a href="#chapter-postscripts"><strong>Chapter postscripts</strong><span>Notes originally attached to chapters</span></a></nav>'+essay+'<section class="archive-postscripts" id="chapter-postscripts" aria-labelledby="archive-postscripts-title"><h3 class="archive-section-title" id="archive-postscripts-title">Chapter postscripts</h3><nav class="archive-chapters" aria-label="Archive chapters">'+entries.map(function(e){return '<a href="#chapter-'+e.chapter+'">Chapter '+e.chapter+'</a>';}).join('')+'</nav>'+entries.map(function(e){return '<article class="archive-entry archive-postscript-card" id="chapter-'+e.chapter+'">'+archiveCopyButton()+'<div class="archive-entry-head"><span>VOLUME 1 · CHAPTER '+e.chapter+'</span><h3>'+esc(e.title)+'</h3></div><blockquote>'+esc(e.quote)+'</blockquote><p class="archive-attribution">Attributed to Gu Zhen Ren · English translation from Chinese: encyclopedia</p><details><summary>Source and version notes</summary><p>'+esc(e.note)+'</p><p>Chinese witness: supplied Golden House EPUB, chapter '+e.chapter+'. <a href="https://tw.hjwzw.com/Book/Read/32808,'+({1:'6420546',2:'6420547',6:'6420551',10:'6420555',18:'6420564',28:'6420574',34:'6420580',35:'6420581',48:'6420595',51:'6420598',52:'6420599',53:'6420600',59:'6420606',67:'6420614'}[e.chapter])+'" target="_blank" rel="noopener noreferrer">Chinese chapter ↗</a>'+(e.source?' <a href="'+esc(e.source)+'" target="_blank" rel="noopener noreferrer">'+esc(e.sourceLabel)+' ↗</a>':'')+'</p></details>'+(e.chapter<=13?'<a class="archive-read" href="/reader/chapter-'+e.chapter+'/">Read Chapter '+e.chapter+' in the Reader →</a>':'')+'</article>';}).join('')+'</section></div>';
  }
  function renderNewsPortal(){
    var items=newsList();
    if(!items.length) return '<p class="stub-note">No posts yet. Check back soon.</p>';
    var categories=Array.from(new Set(items.map(newsCategory))).sort();
    return '<div class="news-portal"><a class="archive-portal-link" href="/wiki/authors-archive/"><strong>Author’s Archive</strong><span>Explore chapter notes and statements attributed to Gu Zhen Ren →</span></a><div class="news-filters"><label>Search posts <input type="search" data-post-search placeholder="Search by title or topic"></label><label>Topic <select data-post-topic><option value="">All topics</option>'+categories.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join('')+'</select></label></div><p class="news-result-count" aria-live="polite"></p><div class="news-grid">'+items.map(function(n){return '<div class="news-filter-item" data-topic="'+esc(newsCategory(n))+'" data-search="'+esc((n.title+' '+(n.excerpt||'')+' '+newsCategory(n)).toLowerCase())+'">'+newsCardHTML(n)+'</div>';}).join('')+'</div></div>';

  }
  function renderHomeNewsHTML(){
    var items=newsList();
    if(!items.length) return '<p class="stub-note">No posts yet. Check back soon.</p>';
    var guide=items.find(function(n){return n.slug==='articles-using-the-encyclopaedia';});
    var recent=items.filter(function(n){return n.slug!=='articles-using-the-encyclopaedia';})
      .sort(function(a,b){return (b.date||'').localeCompare(a.date||'');}).slice(0,3);
    if(guide) recent.unshift(guide); else recent=items.slice(0,4);
    return '<div class="news-grid home-news-grid">'+recent.map(newsCardHTML).join('')+'</div>';
  }
  window.renderHomeNewsHTML = renderHomeNewsHTML;

  /* Fan animation & community video carousel. window.OMNIARCH_DONGHUA (js/donghua-data.js)
     is a plain data file a scheduled workflow can overwrite with live YouTube results
     without touching this markup; see js/donghua-data.js for the refresh contract. */
  function formatViews(n){
    n=Number(n)||0;
    if(n>=1000000) return (Math.round(n/100000)/10)+'M views';
    if(n>=1000) return (Math.round(n/100)/10)+'K views';
    return n+' views';
  }
  function donghuaCardHTML(v){
    // The badge names the actual person/channel behind the video (even for community
    // uploads) instead of a generic "COMMUNITY" label — only The Omniarch's own
    // channel gets the fixed "THE OMNIARCH" badge.
    var tag=v.kind==='own'?'THE OMNIARCH':esc(v.channel||v.creator||'Community');
    var credit=v.creator?'<small>by '+esc(v.creator)+(typeof v.views==='number'?' · '+formatViews(v.views):'')+'</small>':(v.channel?'<small>'+esc(v.channel)+'</small>':'');
    return '<a class="donghua-card" href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer"><span class="donghua-card-thumb"><img src="'+esc(v.thumbnail||('https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg'))+'" alt="" loading="lazy"><span class="donghua-card-play" aria-hidden="true">▶</span><span class="donghua-card-tag'+(v.kind==='own'?' donghua-card-tag-own':'')+'">'+tag+'</span></span><strong>'+esc(v.title)+'</strong>'+credit+'</a>';
  }
  // The full, deduplicated video pool behind "See all videos": the homepage
  // strip (own channel picks + a few community highlights) unioned with the
  // larger community "trending" list, own picks first, then by views. Shared
  // by the homepage carousel (for an accurate count) and the dedicated
  // /wiki/videos/ page (for the actual grid).
  function donghuaPool(){
    var d=window.OMNIARCH_DONGHUA;
    if(!d) return [];
    var seen={}, pool=[];
    (d.videos||[]).concat(d.trending||[]).forEach(function(v){
      if(seen[v.id]) return;
      seen[v.id]=1; pool.push(v);
    });
    pool.sort(function(a,b){
      if((a.kind==='own')!==(b.kind==='own')) return a.kind==='own'?-1:1;
      return (b.views||0)-(a.views||0);
    });
    return pool;
  }
  function renderDonghuaCarouselHTML(){
    var d=window.OMNIARCH_DONGHUA;
    d=d||{};
    var f={id:'kP0ifD2aARI',title:'Zhongyu Editor Interview: With Gu Zhen Ren (Complete Dialogue)',thumbnail:'https://i.ytimg.com/vi/kP0ifD2aARI/hqdefault.jpg'};
    var cards=donghuaPool().map(donghuaCardHTML).join('');
    var poolCount=donghuaPool().length;
    var updated=d.updatedAt?new Date(d.updatedAt):null;
    var updatedLabel=updated && !isNaN(updated)?updated.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'recently';
    return '<div class="editorial-heading"><div><h2 id="watch-title">Watch &amp; discover<span>.</span></h2></div></div><p class="editorial-disclaimer">Fan-made donghua and community videos, including The Omniarch’s picks. The Omniarch maintains this site’s worldbuilding reference, translation and lore write-ups; video creators are credited individually.</p>'
      +'<div class="editorial-watch"><div class="watch-player" id="donghua-video"><img src="'+esc(f.thumbnail)+'" alt="" loading="lazy"><button type="button" id="play-donghua" data-video-id="'+esc(f.id)+'" aria-label="Play '+esc(f.title)+' on YouTube"><span aria-hidden="true">▶</span> Play interview</button></div><div class="watch-copy"><span class="editorial-kicker">FEATURED INTERVIEW</span><h3>'+esc(f.title)+'</h3><p>Editor Zhongyu speaks with Gu Zhen Ren about his writing and his works, including Reverend Insanity and Mysteries of Immortal Puppet Master.</p><small>Presented by The Omniarch · <a href="https://www.youtube.com/watch?v='+esc(f.id)+'" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a></small></div><span class="watch-credit">Interview: Zhongyu · Video: The Omniarch</span></div>'
      +(cards?'<div class="donghua-track" tabindex="0" aria-label="More Gu Zhen Ren videos, scrollable"><div class="donghua-track-inner">'+cards+'</div></div>':'')
      +(poolCount?'<div class="donghua-more"><a class="donghua-see-more" id="donghua-see-more" href="/wiki/videos/">See more <span aria-hidden="true">→</span></a></div>':'')
      +'<p class="donghua-carousel-note">Videos are independently produced; inclusion does not imply affiliation or endorsement. Last updated '+esc(updatedLabel)+'.</p>';
  }
  window.renderDonghuaCarouselHTML = renderDonghuaCarouselHTML;
  // The dedicated page behind "See all videos" (/wiki/videos/, index:"donghua-videos"
  // in OMNIARCH_ARTICLES): every video in the pool as one grid, instead of the
  // homepage's small rotating strip. Own-channel picks lead, then community
  // videos ranked by views.
  function renderDonghuaVideosPortal(){
    var d=window.OMNIARCH_DONGHUA;
    var pool=donghuaPool();
    if(!pool.length) return '<p class="stub-note">No videos yet. Check back soon.</p>';
    var updated=d&&d.updatedAt?new Date(d.updatedAt):null;
    var updatedLabel=updated && !isNaN(updated)?updated.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'recently';
    return '<div class="editorial-heading"><div><h2>Trending Reverend Insanity videos<span>.</span></h2></div></div>'
      +'<p class="editorial-disclaimer">Fan-made donghua, animation, edits, recaps, audiobooks and analysis. '+pool.length+' videos tracked. The Omniarch maintains this site’s worldbuilding reference, translation and lore write-ups; video creators are credited individually. Inclusion does not imply affiliation or endorsement.</p>'
      +'<div class="donghua-trending-grid donghua-portal-grid">'+pool.map(donghuaCardHTML).join('')+'</div>'
      +'<p class="donghua-carousel-note">Videos are independently produced and found through YouTube search. Last updated '+esc(updatedLabel)+'.</p>';
  }
  window.renderDonghuaVideosPortal = renderDonghuaVideosPortal;
  var CATEGORY_ROOTS=['Characters','Gu','Cultivation','Locations','Organizations','Objects','Materials and resources','Living world','Myth','Inheritances','Concepts','Events','Works'];
  function categoryBranch(c,ancestors){
    if(!A[catKey(c)] || ancestors.indexOf(c)>=0) return '';
    var children=Object.keys(CATEGORY_PARENTS).filter(function(child){return catMembers[child] && CATEGORY_PARENTS[child].indexOf(c)>=0;}).sort();
    return '<li>'+link(catKey(c),c)+' <small>('+catMembers[c].length+' direct pages)</small>'+(children.length?'<ul>'+children.map(function(child){return categoryBranch(child,ancestors.concat(c));}).join('')+'</ul>':'')+'</li>';
  }
  // Curated excerpts are checked against the encyclopedia Reader and attributed individually.
  var QUOTE_HOUSE = [{"group":"poems","speaker":"Fang Yuan","chapter":1,"kind":"spoken verse","text":"Green mountains, the setting sun; autumn moon, spring breeze.\nTruly, in the morning one’s hair is like black silk; by dusk, it turns to snow; right and wrong, success and failure, all vanish with a turn of the head.","paragraph":9},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":1,"kind":"thought","text":"If this newly refined Spring Autumn Cicada takes effect, I shall still be a demon in my next life!","paragraph":15},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":1,"kind":"thought","text":"Gu Yue Village… this is five hundred years ago?! The Spring Autumn Cicada really had an effect…","paragraph":48},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":1,"kind":"thought","text":"Reborn using the Spring Autumn Cicada… back to five hundred years ago!","paragraph":50},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":1,"kind":"thought","text":"Five hundred years of experience… it truly feels like a dream.","paragraph":52},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":2,"kind":"thought","text":"However, even if it is gone, I can simply refine another one. If I could refine it in my past life, could I not in this life?","paragraph":5},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":2,"kind":"thought","text":"Hmph. For now, I’ll stretch my fists within this cage. As long as I advance to Third Revolution Gu Master, I will leave this impoverished mountain backwater. Fortunately, tomorrow is the Aperture Opening Ceremony, and shortly after, I can officially begin cultivating as a Gu Master.","paragraph":14},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":2,"kind":"thought","text":"Vengeance is not my intention, and the demonic path has never known the word compromise.","paragraph":34},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":3,"kind":"thought","text":"Hmph. Such talk. Truly, the tree that rises above the forest bears the brunt of the wind.","paragraph":23},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":3,"kind":"thought and narration","text":"“But I have no wish to do any of that…” Fang Yuan sighed inwardly, untroubled.\n\nEven if he were my own younger brother by blood, so what? Without any affection to speak of, he was nothing but an outsider. If I cast him aside, so be it. However beautiful Shen Cui might be, so what? Without love and loyalty, she was nothing but a piece of flesh. Take her into my harem? She was not worthy. Even if they were my uncle and aunt, the clan leader and the elders, so what? They were all but passersby in my life. Why exhaust my ingenuity and waste my energy putting these passersby in their place?\n\nHeh. As long as they do not block my path, they can piss off. I would not even deign to step on them.","id":"quote-fang-yuan-15536cd","paragraph":26},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":5,"kind":"thought","text":"This grows more interesting by the moment.","paragraph":2},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":5,"kind":"thought","text":"These are Hope Gu,","paragraph":4},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":6,"kind":"thought","text":"What does their disappointment have to do with me? What matters is that one keeps hope in one’s own heart!","paragraph":24},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":7,"kind":"thought","text":"What a pity that I only heard a general outline back then and didn’t know the exact location. At that time, I never thought there would be a day when I would be reborn. Flower-Wine Monk, where on earth did you die?","paragraph":47},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":7,"kind":"thought","text":"If I could find that Liquor Worm and refine it into my vital Gu, it would be far better than the clan’s Moonlight Gu. In the blink of an eye, it is already April; time waits for no man.","paragraph":49},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":8,"kind":"thought","text":"Two jars of wine every day for seven days straight. The primeval stones I accumulated are almost all spent.","paragraph":19},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":8,"kind":"thought","text":"Tomorrow, I will lack the primeval stones to purchase wine, yet the Liquor Worm has still failed to show itself. Must I truly refine the Moonlight Gu into my vital Gu?","paragraph":21},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":9,"kind":"thought","text":"Uncle and Aunt should be plotting how to expel me from the household. In my previous life, they secretly instigated servants to provoke me, then framed me, and in the end expelled me. I wonder what change there will be in this life.","paragraph":52},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":9,"kind":"thought","text":"All things are difficult at the beginning, and for me doubly so. I possess neither outstanding aptitude nor the guidance of any elder. In truth, I am starting from scratch. My parents' inheritance may yet serve as a great springboard. In my previous life, Uncle and Aunt seized that inheritance, and for that loss I squandered two whole years before I could cultivate to the peak of the First Revolution. In this life, that error shall not be repeated.","paragraph":57},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":10,"kind":"thought","text":"Every act of refining Gu is like two armies at war: a positional war and a war of attrition. The Gu worm has only been refined by one twelfth, while thirty percent of my primeval essence has been consumed. A Gu Master refining Gu must replenish the primeval essence of his primeval sea even as he continues refining without cease, consolidating the fruits of victory. Refining Gu tests not only skill in mobilising primeval essence, but also patience for a prolonged war.","paragraph":20},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":10,"kind":"thought","text":"I have only six primeval stones in hand, not comparable to those like Gu Yue Mo Bei and Gu Yue Chi Cheng who have the support of elders behind them. My aptitude is only Grade C, also not comparable to Gu Yue Fang Zheng of Grade A aptitude. From the outset, I had no chance of taking first place in this assessment. It would be better to split my focus and search for the Liquor Worm. If I can refine the Liquor Worm into my vital Gu, it would be far better than the Moonlight Gu. Mm? The sound of rain outside the window has softened; it seems to be letting up. This heavy rain has already been falling continuously for three days and three nights. It should stop by now.","paragraph":28},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":11,"kind":"thought","text":"They actually set a honey trap; that was more novel than in my previous life. Heh. Uncle and Aunt, I’ll deeply remember this kindness of yours!","paragraph":26},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":11,"kind":"thought","text":"With my Grade C aptitude, I have to rely on primeval stones to refine the Moonlight Gu. If I’m lucky and its will is not tenacious, I’ll need only five stones. If it is unyielding, that will be trouble; I’ll need at least eight.","paragraph":37},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":11,"kind":"thought","text":"In other words, the situation now is this: even if I find the Liquor Worm, I may not have primeval stones to help me refine it. But I still have to keep searching, because the Flower-Wine Monk’s trove is very likely to include a great many primeval stones.","paragraph":40},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":12,"kind":"thought","text":"Now, every problem comes down to the Flower-Wine Monk’s trove. If I can find it, every difficulty will be readily resolved. Should I fail to find it, these difficulties will greatly slow the pace of my cultivation. I would be left far behind my peers at the very outset of my cultivation. How puzzling. I have spent more than a week trying to draw out the Liquor Worm. Why have I still seen no result?","paragraph":1},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":12,"kind":"thought","text":"With strength, one can stand high above others; this is the nature of this world. No, every world is like this: big fish eat small fish, and small fish eat shrimp. It is only that this world shows it a little more nakedly, that is all.","paragraph":45},{"group":"about","speaker":"An unnamed opponent","chapter":1,"kind":"spoken","text":"Fang Yuan, you damned devil! To refine that cursed Spring Autumn Cicada, you slaughtered ten million people! You have committed towering atrocities, unpardonable and beyond all count!","paragraph":3},{"group":"about","speaker":"A clan elder","chapter":1,"kind":"spoken","text":"Mm, he possesses precocious wisdom and grand ambitions. In recent years, I have heard of the poems he composed, Bring in the Wine, Ode to the Plum Blossom, and Song of River City. He is truly a genius!","paragraph":35},{"group":"about","speaker":"An unnamed villager","chapter":3,"kind":"spoken","text":"The one walking in front is Fang Yuan, the Fang Yuan who writes poetry,","paragraph":19},{"group":"about","speaker":"An unnamed villager","chapter":3,"kind":"spoken","text":"So that’s him. Expressionless, acting as though no one else exists, he really is as arrogant as the rumours say.","paragraph":20},{"group":"about","speaker":"An unnamed villager","chapter":3,"kind":"spoken","text":"Hmph. If you could do what he does, you could act that arrogant too!","paragraph":21},{"group":"about","speaker":"Fang Zheng","chapter":6,"kind":"thought","text":"He’s obviously only of Grade C aptitude. So why is my elder brother still this calm?","paragraph":40},{"group":"about","speaker":"Fang Zheng","chapter":6,"kind":"thought","text":"I’d never have thought my elder brother could be this calm. If it were me, I’m afraid…","paragraph":42},{"group":"about","speaker":"Academy Elder","chapter":7,"kind":"thought","text":"A whole week has passed, and he is still so dispirited. Humph, I must have misjudged him back then. How could such a person possibly be a genius.","paragraph":25},{"group":"about","speaker":"Academy Elder","chapter":7,"kind":"thought","text":"Forget it, he is just Grade C anyway. He cannot even withstand a blow like this. With a temperament like that, even if he were nurtured, he could hardly amount to anything; it would instead be a waste of the clan's resources.","paragraph":26},{"group":"about","speaker":"Fang Zheng","chapter":8,"kind":"thought","text":"So this is how my brother used to feel. Wonderful, yet painful!","paragraph":32},{"group":"about","speaker":"Gu Yue Dong Tu","chapter":9,"kind":"spoken","text":"Fortunately, we have won over Fang Zheng, and Fang Yuan has only Grade C aptitude.","paragraph":34},{"group":"about","speaker":"Fang Yuan’s aunt","chapter":9,"kind":"spoken","text":"But this little bastard Fang Yuan is very clever, how would he commit a fault?","paragraph":37},{"group":"about","speaker":"Shen Cui","chapter":11,"kind":"thought","text":"Heavens! Why did I go and provoke such a devil?!","paragraph":22},{"group":"voices","speaker":"Gu Yue Clan Leader","chapter":1,"kind":"spoken","text":"Ancestors bless us! May this Aperture Opening Ceremony produce many youths of excellent aptitude to bring fresh blood and hope to our clan!","paragraph":23},{"group":"voices","speaker":"Strength and Wisdom Gu","chapter":5,"kind":"spoken","text":"Human, what can you still give us? You have nothing left to offer.","paragraph":12},{"group":"voices","speaker":"Hope Gu","chapter":5,"kind":"spoken","text":"Of the three of us, I ask for the least. Human, all you need to do is give me your heart.","paragraph":15},{"group":"voices","speaker":"Ren Zu","chapter":5,"kind":"spoken and narration","text":"“Then I’ll give you my heart,” Ren Zu said. “But, Gu, what can you give me? In this desperate situation, even if Strength Gu and Wisdom Gu returned to my side, they could not change anything.”","id":"quote-voices-99e04786","paragraph":16},{"group":"voices","speaker":"Academy Elder","chapter":6,"kind":"spoken","text":"Can you go no further?","paragraph":5},{"group":"voices","speaker":"Fang Zheng","chapter":8,"kind":"thought","text":"I am exceptional. That alone is the truth!","paragraph":37},{"group":"voices","speaker":"Fang Zheng","chapter":8,"kind":"thought","text":"What's wrong with me? Don't I even have the courage to look my brother in the eye? I have changed! I have completely changed!","paragraph":43},{"group":"voices","speaker":"Fang Zheng","chapter":9,"kind":"spoken","text":"Father, Mother.","paragraph":14},{"group":"voices","speaker":"A hunter","chapter":12,"kind":"thought","text":"I bought this wine on a moment’s impulse. And this waiter was far too underhanded, bringing the wine up at once; now the sealing clay is already broken open, so even if I wished to send it back, there is no way to do so.","paragraph":26},{"group":"voices","speaker":"Jiang Ya","chapter":12,"kind":"spoken","text":"Didn’t you want to spar a round or two with me? Come on, then. Make your move.","paragraph":33},{"group":"voices","speaker":"Jiang Ya","chapter":12,"kind":"spoken","text":"Or you can all come at me together; that will do just as well.","paragraph":34},{"group":"scenery","speaker":"Narration","chapter":1,"kind":"narration","text":"At this very moment, another pair of clear eyes quietly gazed upon those twinkling lights in the deep of the night, brimming with complex emotions.","paragraph":47},{"group":"scenery","speaker":"Narration","chapter":5,"kind":"narration","text":"Ren Zu stared, eyes wide and mouth agape. From that moment on, he understood: when facing predicaments, give your heart to hope.","paragraph":18},{"group":"scenery","speaker":"Narration","chapter":6,"kind":"narration","text":"Five hundred years of living had taught him one truth: what makes a life interesting is the pursuit of one’s own dreams. There is no need to demand that others withhold their disappointment, or grant their approval.\n\nGo your own way, and let others be disappointed and disapprove.","id":"quote-scenery-703ae350","aliases":["quote-scenery-f5c22fd4"],"paragraph":25},{"group":"scenery","speaker":"Narration","chapter":7,"kind":"narration","text":"Under blue sky and white cloud, green mountains stretched away without end. Close by lay a bamboo grove.\n\nThis was the spear bamboo found only on Green Thatch Mountain, each stalk straight as a line, its tip sharp as a spearhead.","id":"quote-scenery-e2a0464e","paragraph":50},{"group":"scenery","speaker":"Narration","chapter":7,"kind":"narration","text":"Not far off, the woods had come into new leaf. The tender buds formed a spread of yellow-green. From time to time, pretty, colourful little birds alighted on the branches.\n\nA spring wind blew in, carrying the clean scent of green hills and clear water.","id":"quote-scenery-51010f23","aliases":["quote-scenery-845d1557"],"paragraph":52},{"group":"scenery","speaker":"Narration","chapter":8,"kind":"narration","text":"The brothers' gazes collided. A gust of wind howled past, lifting the elder brother's dishevelled black hair and fluttering the younger brother's robes.\n\nA mere month, yet things remained while people had changed.","id":"quote-scenery-88fb8c85","paragraph":25},{"group":"scenery","speaker":"Narration","chapter":9,"kind":"narration","text":"Westward the red sun sank, yet had not wholly set.\n\nThe sky still held a little light, yet all things seemed veiled in grey. Through the window, the distant mountains could be seen slowly sinking into heavy, thickening darkness.","id":"quote-scenery-9c2bc4d3","paragraph":1},{"group":"scenery","speaker":"Narration","chapter":9,"kind":"narration","text":"A dense night descended, the stars, mostly veiled by drifting clouds, filling the sky. In the village, household after household gradually lit their lamps.","paragraph":41},{"group":"scenery","speaker":"Narration","chapter":9,"kind":"narration","text":"The clouds above thickened, and with them the night deepened. The stars were all but veiled, save for a few that still glimmered faintly, struggling against the darkness.","paragraph":51},{"group":"scenery","speaker":"Narration","chapter":9,"kind":"narration","text":"The night sky grew ever more overcast, dark clouds veiling the starlight, the mountain wind whistling with a rising howl, ever stronger.\n\nMountain rain was about to break.","id":"quote-scenery-571bd5c1","paragraph":60},{"group":"scenery","speaker":"Narration","chapter":9,"kind":"narration","text":"Ahead, gloom lay thicker. Wind pressed upon the mountain forest, branches swaying in the night, whistling as though beasts roared.\n\nFang Yuan's steps did not falter. He passed beyond the village gate and went on, his figure receding further and further into the dark road.\n\nBehind him lay the myriad lights of home, bright and glorious.","id":"quote-scenery-15ff5924","aliases":["quote-scenery-92c9d258","quote-scenery-3c880030"],"paragraph":68},{"group":"scenery","speaker":"Narration","chapter":10,"kind":"narration","text":"Rain fell heavily, hitting the verdant bamboo buildings with crisp sounds.\n\nIn the pond before the bamboo buildings, the water surface was pelted by raindrops, fish darted happily back and forth through the water, and water weeds swayed at the bottom. Dark clouds lay thick, and the entire view was veiled by a dense, heavy curtain of rain.","id":"quote-scenery-9c0dc0fe","paragraph":1},{"group":"scenery","speaker":"Narration","chapter":12,"kind":"narration","text":"The jar itself was only half the size of an ordinary wine jar, yet the moment the sealing clay was struck open, a clear, mellow fragrance of wine wafted out and filled the entire dining hall.","paragraph":21},{"group":"scenery","speaker":"Narration","chapter":4,"kind":"narration","text":"On the opposite bank lay a field of flowers. These were moon orchids, deliberately cultivated by the Gu Yue Clan. Their crescent-shaped petals had a delicate blue-pink hue. Their stems resembled jade, and their centres shone with the soft lustre of pearls catching the light. At first glance, against the dark backdrop, the flower field beside the river resembled a vast blue-green carpet studded with countless pearls.","paragraph":5},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":13,"kind":"thought","text":"“Putting myself in his place, suppose I were that Gu Master and had discovered the Flower-Wine Monk’s trove: why would I not keep it all to myself, instead of reporting it to the clan? Never mind any sense of clan honour; everyone has greedy desires. What was it that prompted that Gu Master to go against the desires in his heart, willingly giving up all the benefits to report this discovery to the clan’s higher-ups?”","paragraph":12},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":13,"kind":"thought and narration","text":"“So the night has come to nothing after all?” he murmured to himself. “All three advantages have converged tonight, yet I still cannot find so much as a shadow of the Liquor Worm. The odds will only worsen from here. I have only two primeval stones left on me, and I still need to refine the Moonlight Gu. I cannot afford another gamble.”","paragraph":27},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":13,"kind":"spoken","text":"This is the helplessness of life; this is also the charm of life.","paragraph":31},{"group":"scenery","speaker":"Narration","chapter":13,"kind":"narration","text":"Risk-taking often brings less-than-ideal results. Yet when it pays off, the returns are bound to be substantial.\n\nFang Yuan had a taste for risk, but no appetite for gambling. He was not the sort to lose his head after a string of losses, consumed by the need to win back his stake.\n\nHe had his own bottom line and knew what he could afford to stake.\n\nAfter five hundred years of living, he knew when to stop. Now was the time.","paragraph":28},{"group":"scenery","speaker":"Narration","chapter":13,"kind":"narration","text":"Sometimes, life was just like this: there was often a goal so beautiful and alluring that it seemed within arm’s reach. Yet, after all the twists and turns, it remained out of reach, leaving one tossing and turning, thinking of it day and night.","paragraph":30},{"group":"scenery","speaker":"Narration","chapter":13,"kind":"narration","text":"A gust of wind, like a gentle arm, brushed the clouds aside in the night sky.\n\nThe clouds drifted on, revealing the crescent moon they had obscured.\n\nThe crescent moon hung in the sky, curved like a cup of white jade, pouring down moonlight clear as water.\n\nMoonlight spilled over the bamboo grove on Green Thatch Mountain, over the rocks, through the mountain streams and ravines, and over Fang Yuan.\n\nClad in simple garments, Fang Yuan’s youthful face appeared fairer still beneath the moonlight’s gentle touch.\n\nThe darkness seemed to recede in an instant, and in its place a frostlike sheen, white as snow, spread across the ground.","paragraph":32},{"group":"scenery","speaker":"Narration","chapter":13,"kind":"narration","text":"The nightingales, which had fallen silent, seemed stirred by the moonlight and began calling again. This time, several were scattered throughout the bamboo grove, their calls rising and falling as they answered one another. At the same time, Dragon Pill Crickets, active in the mountains beneath the moon, also raised their soft, rustling song of life.","paragraph":35},{"group":"fang-yuan","speaker":"Fang Yuan","chapter":14,"kind":"spoken","text":"At last, I’ve found you, Flower-Wine Monk.","paragraph":38},{"group":"voices","speaker":"Flower-Wine Monk","chapter":14,"kind":"spoken","text":"Move a muscle, and see what happens!","paragraph":40},{"group":"scenery","speaker":"Narration","chapter":14,"kind":"narration","text":"On a crystal-clear night, the youth raced through the bamboo grove, chasing a tiny pearl of snow just ahead. The moonlight was soft, a gentle breeze stirring. The grove shone like a clear pool of water. Stalk after stalk of jade-green spear-bamboo flashed before Fang Yuan’s eyes, then receded behind him.","paragraph":16}];
  var QUOTE_SECTIONS=[['fang-yuan','Gu Yue Fang Yuan’s monologues','Thoughts, decisions and reflections.'],['about','On Gu Yue Fang Yuan','What others say and think about him.'],['voices','Other characters','Words and thoughts from other voices.'],['poems','Poems & verse','Poetry spoken in the story.'],['scenery','Scenery & poetic writing','Narrative passages from Gu Zhen Ren.']];
  // The fragment is based on the excerpt itself, so ordering and pagination can change.
  function quoteId(q){if(q.id)return q.id;var hash=2166136261,text=q.group+'|'+q.chapter+'|'+q.speaker+'|'+q.text;for(var i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619);}return 'quote-'+q.group+'-'+(hash>>>0).toString(16);}
  function quoteSpeaker(q){return q.kind==='narration'?'Gu Zhen Ren':q.speaker;}
  function quoteCard(q){return '<article id="'+quoteId(q)+'" class="house-quote">'+(q.aliases||[]).map(function(id){return '<span id="'+esc(id)+'" class="quote-anchor"></span>';}).join('')+'<button type="button" class="house-copy" data-copy-quote="'+encodeURIComponent(q.text)+'" aria-label="Copy quote" title="Copy quote"><svg class="house-copy-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/></svg><svg class="house-copy-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg><span class="house-copy-status" aria-live="polite"></span></button><div class="house-quote-label">'+esc(quoteSpeaker(q))+' <span>· '+esc(q.kind)+'</span></div><blockquote>'+esc(q.text).replace(/\n/g,'<br>')+'</blockquote><a href="/reader/chapter-'+q.chapter+'/#passage-'+q.paragraph+'">Chapter '+q.chapter+' · Read in context →</a></article>';}
  function quotesPortal(slug){
    var match=slug.match(/^quotes-volume-([1-6])(?:-(fang-yuan|about|voices|poems|scenery))?$/), volumes=(window.GZR_GALLERY&&window.GZR_GALLERY.volumes)||[], prefix='/wiki/quotes-volume-';
    if(!match){return '<div class="quote-house quote-hub"><header class="house-hero"><div><span>THE ENCYCLOPAEDIA · QUOTES</span><h2>Words worth<br><em>remembering.</em></h2><p>Explore voices, thoughts, verse and scenery across the volumes.</p><a href="#house-library" data-house-scroll>Explore the volumes ↓</a></div><figure><img src="/assets/collection/fang-yuan-little-beast-king.webp" alt="Fan artwork of Fang Yuan"><figcaption>Art: 轮回画室丶不修</figcaption></figure></header><div class="house-library-heading" id="house-library"><span>THE COLLECTION</span><h2>Choose a volume</h2><p>Browse selected excerpts from the available Volume 1 chapters. More volumes will open as the translation grows.</p></div><div class="house-volume-grid">'+volumes.map(function(v){var f=window.GZR_GALLERY.files.find(function(x){return x.id===v.coverId}),artist=f&&window.GZR_GALLERY.artists.find(function(x){return x.id===f.artist});return '<a class="house-volume-card" href="'+prefix+v.number+'/">'+(f?'<img src="'+esc(f.image)+'" alt="" loading="lazy">':'')+'<span class="house-volume-shade"></span><span class="house-volume-text"><small>VOLUME 0'+v.number+'</small><strong>'+esc(v.title)+'</strong><span>'+(v.number===1?'Volume 1 · Explore quotes':'Translation to come')+' →</span></span>'+(artist?'<span class="house-volume-credit">Art: '+esc(artist.name)+'</span>':'')+'</a>';}).join('')+'</div><section class="house-source"><span>BEYOND THE CHAPTERS</span><h2>The synopsis &amp; the author</h2><p>The homepage verse appears in the Chinese synopsis and as a later verse spoken by Fang Yuan. Its opening echoes Mao Zedong’s “忆秦娥·娄山关”; the original Qidian listing has not been independently verified. <a href="https://weread.qq.com/web/bookDetail/ca232fc0577a61ca2b08758" target="_blank" rel="noopener noreferrer">Chinese synopsis ↗</a></p><a href="/reader/preface/">Read Gu Zhen Ren’s preface →</a></section></div>';}
    var number=Number(match[1]),volume=volumes.find(function(v){return v.number===number;}),title=volume?volume.title:'Volume '+number,section=QUOTE_SECTIONS.find(function(x){return x[0]===match[2]});
    var header='<div class="quote-house quote-volume-page"><a class="house-back" href="/wiki/quotes/">← All volumes</a><header class="house-volume-header"><span>VOLUME 0'+number+' · QUOTES</span><h2>'+esc(title)+'</h2><p>'+(number===1?'Words from the first fourteen chapters.':'Translation to come.')+'</p></header>';
    if(number!==1)return header+'<section class="house-empty"><h3>Translation in progress</h3><p>This volume has not yet entered the encyclopedia Reader. Its quote collection will open as chapters become available.</p><a href="/wiki/quotes/">Return to all volumes →</a></section></div>';
    if(section){var entries=QUOTE_HOUSE.filter(function(q){return q.group===section[0]});return header+'<a class="house-back" href="/wiki/quotes-volume-1/">← Volume 1 collections</a><section class="house-section house-section-page"><div class="house-heading"><span>'+entries.length+' '+(entries.length===1?'EXCERPT':'EXCERPTS')+'</span><h3>'+esc(section[1])+'</h3><p>'+esc(section[2])+'</p></div><div class="house-cards">'+entries.map(function(q,i){return '<div class="house-quote-wrap"'+(i>=9?' hidden':'')+'>'+quoteCard(q)+'</div>';}).join('')+'</div>'+(entries.length>9?'<button class="house-load-more" type="button" data-quote-more>Show more quotes</button>':'')+'</section></div>';}
    return header+'<nav class="house-section-links" aria-label="Quote collections">'+QUOTE_SECTIONS.map(function(item){return '<a href="#house-'+item[0]+'" data-house-scroll>'+esc(item[1])+'</a>';}).join('')+'</nav>'+QUOTE_SECTIONS.map(function(item){var rows=QUOTE_HOUSE.filter(function(q){return q.group===item[0]});return '<section class="house-section" id="house-'+item[0]+'"><div class="house-heading"><div><span>'+rows.length+' '+(rows.length===1?'EXCERPT':'EXCERPTS')+'</span><h3>'+esc(item[1])+'</h3><p>'+esc(item[2])+'</p></div></div><div class="house-cards">'+rows.slice(0,3).map(quoteCard).join('')+'</div>'+(rows.length>3?'<a class="house-see-more" href="/wiki/quotes-volume-1-'+item[0]+'/">See all '+rows.length+' excerpts →</a>':'')+'</section>';}).join('')+'</div>';
  }
  function categoryMap(){return '<section class="index-directory" id="category-map"><div class="index-heading"><div><small>HOW THE ENCYCLOPAEDIA IS ORGANISED</small><h2>Category map</h2></div></div><p>Branches show broader and narrower subjects. A category can have more than one parent; counts are direct pages, not totals including subcategories. The glossary is an alphabetical guide to terms, not a category containing everything.</p><div class="category-map-grid">'+CATEGORY_ROOTS.filter(function(c){return !!A[catKey(c)];}).map(function(c){return '<div><ul>'+categoryBranch(c,[])+'</ul></div>';}).join('')+'</div><p>Only categories with documented pages or active subcategories are shown. This map grows with the translation.</p></section>';}
  function adaptationsPortal(){
    var items=[
      {title:'Kodoku Studio',kind:'FAN MANHUA',image:'/assets/collection/art-5c74a5ce3b04e09d-thumb.webp',credit:'Artwork: Kodoku Studio',description:'A fan-made manhua adaptation by Kodoku Studio.',href:'https://kodokustudio.com/manhua/reverend-insanity-manhwa-en/',more:'/wiki/community-kodoku/',action:'Read at Kodoku Studio'},
      {title:'Reverend Insanity',kind:'MANHUA · RANHUI CULTURE',image:'/assets/inline/ranhui-webnovel-cover.webp',imageClass:' adaptation-image--cover',credit:'Cover: Ranhui Culture / Webnovel',description:'The earlier manhua adaptation, available in English on Webnovel.',href:'https://www.webnovel.com/comic/reverend-insanity_16914029906866101',more:'/wiki/community-webnovel/',action:'Read on Webnovel'},
      {title:'Fan-Made Donghua',kind:'AI ANIMATION · 纵横AIGC',image:'https://i.ytimg.com/vi/e8SkqCzoqDs/hqdefault.jpg',credit:'Animation: 纵横AIGC · subtitles: The Omniarch',description:'Fan-made AI animation by 纵横AIGC, shared with subtitles by The Omniarch.',href:'https://www.youtube.com/watch?v=e8SkqCzoqDs',more:'/wiki/videos/',action:'Watch on YouTube'},
      {title:'Infinite Aperture',kind:'FAN GAME · ROBLOX',image:'https://i.ytimg.com/vi/lSFNtn0N0_s/hqdefault.jpg',credit:'Preview: Dostoevsky, Fyodor / YouTube',description:'A fan-made Roblox project. Explore a gameplay preview and project updates.',href:'https://www.youtube.com/watch?v=lSFNtn0N0_s',more:'/wiki/community-infinite-aperture/',action:'Watch preview'}
    ];
    return portalTabs('adaptations')+'<section class="adaptations-portal"><p class="adaptations-intro">Explore comics, animation and games inspired by Gu Zhen Ren. These projects are separate from the novel and translation, and may contain later-story spoilers. Fan projects are labelled below.</p><div class="adaptation-grid">'+items.map(function(x){return '<article class="adaptation-card"><a class="adaptation-image'+(x.imageClass||'')+'" href="'+esc(x.href)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(x.action)+': '+esc(x.title)+'"><img src="'+esc(x.image)+'" alt="" loading="lazy"><span>'+esc(x.credit)+'</span></a><div class="adaptation-copy"><small>'+esc(x.kind)+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.description)+'</p><a href="'+esc(x.href)+'" target="_blank" rel="noopener noreferrer">'+esc(x.action)+' ↗</a><a href="'+esc(x.more)+'">See more →</a></div></article>';}).join('')+'</div></section>';
  }
  // The main index is a curated door into the story, not a gallery-file dump.
  function encyclopediaIndex(){
    var subjects=[
      ['reader','Reader','Read the translation','/assets/collection/art-4dff79b85fa74993-thumb.webp','mc人祖','/reader/'],
      ['characters','Characters','People of the Gu world','/assets/inline/liu-guanyi-fang-yuan.webp','Liu Guanyi'],
      ['gu','Gu Worms','Refine · nurture · use','/assets/inline/art-spring-autumn-cicada.webp','mc人祖'],
      ['cultivation','Cultivation System','Aptitude, apertures and methods','/assets/inline/tile-cultivation.webp','Artist not credited'],
      ['the-legends-of-ren-zu','The Legends of Ren Zu','The ancestral stories','/assets/inline/art-ren-zu.webp','mc人祖'],
      ['locations','Locations & World','Places of the story','/assets/inline/qing-mao-mountain.webp','Artist not credited'],
      ['clans','Clans & Sects','Groups and their histories','/assets/inline/tile-clans.webp','Artist not credited'],
      ['category-objects','Objects & Treasures','Possessions, property and treasures','/assets/collection/art-61c6e65731c760b6-thumb.webp','mc人祖'],
      ['timeline','Timeline & History','Events and chronology','/assets/inline/tile-timeline.webp','Artist not credited'],
      ['gallery','Gallery','Artwork and artists','/assets/inline/art-gu-zhen-ren.webp','Artist not credited'],
      ['glossary','Glossary','Terms and ideas','/assets/collection/art-f05e207e90cde76b-thumb.webp','Collection: mc人祖'],
      ['adaptations','Adaptations & Media','Comics, animation and games','/assets/inline/tile-adaptations.webp','Kodoku Studio'],
      ['community','Community Hub','People and projects','/assets/inline/tile-community.webp','Artist not credited']
    ];
    var feature=['fang-yuan','spring-autumn-cicada','ren-zu','fang-zheng','bai-ning-bing','qing-mao-mountain'];
    var excluded=['contents','community','gallery','adaptations','about','privacy'];
    var keys=Object.keys(A).filter(function(k){return A[k].k!=='Category' && A[k].k!=='Chapter' && A[k].index!=='quote-volume' && excluded.indexOf(k)<0 && !/^gallery-/.test(k) && !/^community-/.test(k);});
    var groups={};keys.sort(function(a,b){return A[a].t.localeCompare(A[b].t);}).forEach(function(k){var letter=A[k].t.charAt(0).toUpperCase();(groups[letter]=groups[letter]||[]).push(k);});
    var letters=Object.keys(groups).sort();
    return portalTabs('contents')+'<div class="encyclopedia-index"><header class="encyclopedia-intro"><span>THE GU ZHEN REN ENCYCLOPAEDIA</span><h2>Explore the Gu world.</h2><p>Characters, Gu, places and ideas from the Gu world.</p><a href="/reader/">Open the reader →</a></header>'
      +'<p><a href="#category-map">Explore the category map ↓</a> · <a href="#browse-categories">All categories</a></p><section aria-labelledby="index-subjects"><div class="index-heading"><div><small>EXPLORE BY SUBJECT</small><h2 id="index-subjects">Browse the encyclopedia</h2></div></div><div class="index-subjects">'+subjects.map(function(item){return '<a class="index-subject" href="'+(item[5]||('/wiki/'+item[0]+'/'))+'"><div class="index-subject-image">'+(item[3]?'<img src="'+item[3]+'" alt="" loading="lazy"><span>'+esc(item[4]==='Artist not credited'||item[4].startsWith('Collection: ')?item[4]:'Art: '+item[4])+'</span>':'<div class="index-subject-symbol" aria-hidden="true">✦</div>')+'</div><strong>'+esc(item[1])+'</strong><small>'+esc(item[2])+' →</small></a>';}).join('')+'</div></section>'
      +'<section aria-labelledby="index-featured"><div class="index-heading"><div><small>START HERE</small><h2 id="index-featured">Featured articles</h2></div></div><div class="index-features">'+feature.filter(function(k){return A[k]&&A[k].img;}).map(function(k){var a=A[k];return '<a class="index-feature" href="/wiki/'+k+'/"><img src="'+esc(a.img)+'" alt="" loading="lazy"><div><small>'+esc(a.k)+' · '+esc(a.art||'Artist not credited')+'</small><strong>'+esc(a.t)+'</strong><span>Read article →</span></div></a>';}).join('')+'</div></section>'
      +'<section class="index-directory" aria-labelledby="index-directory-title"><div class="index-heading"><div><small>FIND A PAGE</small><h2 id="index-directory-title">Encyclopaedia A–Z</h2></div><span>'+keys.length+' pages</span></div><label for="index-filter">Filter pages by title</label><input type="search" id="index-filter" placeholder="Search the index" autocomplete="off"><p id="index-filter-status" role="status">'+keys.length+' pages</p><nav class="index-alphabet" aria-label="Browse index by letter">'+letters.map(function(c){return '<a href="#index-letter-'+esc(c)+'" data-index-letter="'+esc(c)+'">'+esc(c)+'</a>';}).join('')+'</nav><div class="index-directory-grid">'+letters.map(function(c){return '<section class="index-letter" id="index-letter-'+esc(c)+'"><h3>'+esc(c)+'</h3><ul>'+groups[c].map(function(k){return '<li data-index-title="'+esc(A[k].t.toLowerCase())+'">'+link(k)+'</li>';}).join('')+'</ul></section>';}).join('')+'</div><p id="index-no-results" hidden>No pages match your search.</p></section>'
      +categoryMap()
      +'<section class="index-directory" id="browse-categories" aria-labelledby="categories-title"><div class="index-heading"><div><small>EXPLORE BY CATEGORY</small><h2 id="categories-title">All categories</h2></div></div><p>Browse subjects grouped by their relationships.</p><div class="index-directory-grid">'+Object.keys(catMembers).sort(function(a,b){return a.localeCompare(b);}).map(function(c){return '<div>'+link(catKey(c),c)+' <small>('+catMembers[c].length+')</small></div>';}).join('')+'</div></section>'
      +'<section class="index-more" aria-labelledby="index-more-title"><div class="index-heading"><div><small>BEYOND THE STORY</small><h2 id="index-more-title">Art & community</h2></div></div><div class="index-more-grid"><a href="/wiki/gallery/"><strong>Artwork gallery →</strong><span>Explore the collection. May contain later-story spoilers.</span></a><a href="/wiki/community/"><strong>Community hub →</strong><span>Meet readers and creators. External spaces may contain spoilers.</span></a></div></section></div>';
  }
  function mountEncyclopediaIndex(){
    var input=document.getElementById('index-filter'), status=document.getElementById('index-filter-status'), empty=document.getElementById('index-no-results');
    function filter(){var q=input.value.trim().toLocaleLowerCase(), count=0;articleEl.querySelectorAll('.index-letter').forEach(function(group){var shown=0;group.querySelectorAll('li').forEach(function(row){var match=row.getAttribute('data-index-title').indexOf(q)>=0;row.hidden=!match;if(match){shown++;count++;}});group.hidden=!shown;});status.textContent=count+' '+(count===1?'page':'pages');empty.hidden=count!==0;}
    input.addEventListener('input',filter);
    articleEl.querySelectorAll('[data-index-letter]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();if(input.value){input.value='';filter();}var target=document.getElementById('index-letter-'+a.getAttribute('data-index-letter'));if(target)target.scrollIntoView({behavior:'smooth',block:'start'});});});
  }

  function chapterSequence(keys){
    var byNumber={};keys.forEach(function(k){var m=/^chapter-(\d+)$/.exec(k);if(m && A[k])byNumber[Number(m[1])]=k;});
    return '<div class="reading-chapter-list">'+Object.keys(byNumber).map(Number).sort(function(a,b){return a-b;}).map(function(n){var k=byNumber[n];return '<article class="reading-chapter"><span class="reading-chapter-number">'+String(n).padStart(2,'0')+'</span><div><small>CHAPTER '+n+'</small><h3>'+esc(A[k].t.replace(/^Chapter \d+:\s*/,''))+'</h3></div><div class="reading-chapter-actions"><a href="/reader/chapter-'+n+'/">Read <span aria-hidden="true">→</span></a><a href="/wiki/'+k+'/">Guide <span aria-hidden="true">→</span></a></div></article>';}).join('')+'</div>';
  }
  function chaptersHTML(){
    var volumes=(window.GZR_GALLERY&&window.GZR_GALLERY.volumes)||[],files=(window.GZR_GALLERY&&window.GZR_GALLERY.files)||[],artists=(window.GZR_GALLERY&&window.GZR_GALLERY.artists)||[];
    return portalTabs('chapters')+'<div class="reading-hub"><header class="reading-hub-hero"><span>GU ZHEN REN</span><h2>Follow the story, chapter by chapter.</h2><p>Explore the volumes and start reading.</p><div><a href="/reader/preface/">Author’s Preface →</a><a href="/reader/chapter-1/">Start reading →</a></div></header><div class="reading-hub-heading"><div><small>THE STORY SO FAR</small><h2>Explore the volumes</h2><p>Volume 1 is in progress. Later volumes will open as the translation grows.</p></div></div><div class="reading-volume-grid">'+volumes.map(function(v){var f=files.find(function(x){return x.id===v.coverId;}),artist=f&&artists.find(function(x){return x.id===f.artist;}),open=v.number===1,tag=open?'a':'div';return '<'+tag+' class="reading-volume'+(open?' is-available':' is-coming')+'"'+(open?' href="/wiki/volume-1/"':'')+'>'+(f?'<img src="'+esc(f.thumbnail||f.image)+'" alt="" loading="lazy">':'')+'<span class="reading-volume-shade"></span><span class="reading-volume-copy"><small>VOLUME '+String(v.number).padStart(2,'0')+'</small><strong>'+esc(v.title)+'</strong><span>'+(open?'Explore Volume 1 →':'Translation to come')+'</span></span>'+(artist?'<span class="reading-volume-credit">Art: '+esc(artist.name)+'</span>':'')+'</'+tag+'>';}).join('')+'</div><section class="reading-available"><div class="reading-hub-heading"><div><small>VOLUME 01 · AVAILABLE NOW</small><h2>Read in order</h2><p>Explore the published translation or open a chapter guide.</p></div><span>'+S.chapters.length+' chapters</span></div>'+chapterSequence(S.chapters.slice(0,10).map(function(c){return 'chapter-'+c.n;}))+'<div class="reading-more"><a href="/reader/">See more in the Reader →</a><a href="/wiki/category-volume-1/">All chapter guides →</a></div></section></div>';
  }

  function portalHTML(slug,a){
    if((slug==='gallery' || a.index==='art-library') && window.renderImagesGallery) return portalTabs(slug)+window.renderImagesGallery(slug);
    var kind=a.index, keys=(PORTAL_ROOTS[slug]?portalMembers(slug):indexKeys(kind)).filter(function(k){return k!==slug;});
    if(!keys.length && a.see) keys=a.see.filter(function(k){return k!==slug && A[k];});
    var tabs=portalTabs(slug);
    if(slug==='gu')tabs+='<section class="gu-introduction"><h2>What are Gu?</h2><p>Gu are living beings with wills of their own. Gu Masters refine them with primeval essence (Chapter 10).</p><a href="/wiki/gu-worm/">Read the Gu article →</a></section>';
    if(!keys.length) return tabs+catBoxes(slug);
    var gridKeys = keys.filter(function(k){return A[k].img;});
    var grid = gridKeys.length ? '<div class="tg-section-divider"><span>Featured</span></div><div class="portal-grid">'+gridKeys.map(function(k){return '<a href="/wiki/'+k+'"><div class="sq" style="background-image:url(\''+A[k].img+'\')"></div><div class="lb">'+esc(A[k].t)+'</div></a>';}).join('')+'</div>' : '';
    var groups={};
    keys.forEach(function(k){ var g=A[k].k||'Other'; (groups[g]=groups[g]||[]).push(k); });
    var gk=Object.keys(groups);
    var boxes=catBoxes(slug);
    var have={}; keys.forEach(function(k){ if(A[k]) have[A[k].t.charAt(0).toUpperCase()]=true; });
    var letters=Object.keys(have).sort();
    var az=letters.length?'<div class="tg-section-divider"><span>'+esc(a.t)+' A-Z</span></div><div class="az-bar"><span class="az-label">Browse</span>'+letters.map(function(c){
      return '<a href="#az-'+c+'" data-sec="az-'+c+'">'+c+'</a>';
    }).join('')+'</div>':'';
    var all='<div class="tg-section-divider"><span>All pages</span></div>'+letterList(keys,'az-',false);
    return tabs+az+grid+boxes+all;
  }

  function infoboxHTML(a){
    var rows=(a.ib||[]).map(function(r){var label=r[0]==='Primeval sea' && A['primeval-sea'] && a!==A['primeval-sea'] ? '<a class="wiki-prose-link" href="/wiki/primeval-sea/">'+esc(r[0])+'</a>' : esc(r[0]);return '<tr><th>'+label+'</th><td>'+chapterRefs(r[1])+'</td></tr>';}).join('');
    var img=a.img ? '<div class="ib-img"><img src="'+esc(a.img)+'" alt="'+esc(a.imageAlt||(a.artRoute?'Fan artwork related to '+a.t:a.t))+'"><div class="ib-cap">'+(a.artRoute?'<a href="/wiki/gallery-file-'+esc(a.artRoute)+'/">Fan artwork · Collection: '+esc(a.art)+' ↗</a>':(a.imageCaption?esc(a.imageCaption):'Art: '+esc(a.art||'community artist')+', '+esc(a.t)+'.'))+'</div></div>' : '';
    return '<aside class="infobox"><div class="ib-name">'+esc(a===A['reverend-insanity']?displayTitle('reverend-insanity',a.t):a.t)+'</div><div class="ib-kind">'+esc(a.k||'')+'</div>'+img
      +(rows ? '<div class="ib-gen">General Information</div><table class="ib-table">'+rows+'</table>' : '')+'</aside>';
  }
  function prefaceEditorialHTML(){
    return '<div class="preface-page">'
      +'<section class="preface-intro" aria-labelledby="preface-intro-title"><div class="preface-intro-copy"><span class="preface-kicker">A NOTE BEFORE CHAPTER ONE</span><h2 id="preface-intro-title">The dream before the story.</h2><p>He opens with months of physical and mental strain, a long pause after his previous book, and the need to recover the reason he began. Then he returns to the frustration that gave rise to his imagined villain—and to the dream that became this novel.</p><div class="preface-facts"><span><small>AUTHOR</small><strong>Gu Zhen Ren</strong></span><span><small>POSITION</small><strong>Before Chapter One</strong></span><span><small>FORM</small><strong>Origin · promise · warning</strong></span></div><div class="preface-actions"><a class="preface-action-primary" href="/reader/preface/">Read the complete preface <span aria-hidden="true">↗</span></a><a class="preface-action-secondary" href="/reader/chapter-1/">Begin Chapter One <span aria-hidden="true">→</span></a></div></div><figure class="preface-intro-art"><img src="/assets/inline/tile-authors-preface.webp" alt="Illustration of a seated young man in traditional clothing"><figcaption>The page before the first page.</figcaption></figure></section>'
      +'<nav class="preface-map" aria-label="In this preface"><a href="#preface-wish"><span>01</span><strong>The wish</strong><small>A villain worth writing</small></a><a href="#preface-name"><span>02</span><strong>The name</strong><small>A dream takes its title</small></a><a href="#preface-warning"><span>03</span><strong>The warning</strong><small>A declaration to the reader</small></a></nav>'
      +'<div class="preface-sections">'
      +'<section class="preface-turn" id="preface-wish"><div class="preface-turn-index">01 <span>THE WISH</span></div><div class="preface-turn-copy"><h2>A villain without the usual escape hatch.</h2><p>After years of reading stories where villains folded at the decisive moment, the author wanted to write someone who would not retreat into sentiment or convenient mercy: a figure who could stand alone, act decisively and accept the world’s hatred. As the 2012 prophecy drew near, he decided to begin a new book and return to that original dream.</p><blockquote><p>“So I began to think that I wanted to see a truly great villain.”</p><cite>Gu Zhen Ren · Author’s Preface</cite></blockquote></div></section>'
      +'<section class="preface-turn" id="preface-name"><div class="preface-turn-index">02 <span>THE NAME</span></div><div class="preface-turn-copy"><h2>A name born before the novel.</h2><p>The imagined villain needed a name. Gu Zhen Ren recalls rejecting grander, more familiar titles before settling on the one that became his Qidian ID. Years later, he gave the novel that same name—not as self-celebration, but to return to the dream that first moved him.</p><blockquote><p>“After thinking it over, I thought, why not call him Gu Zhen Ren?”</p><cite>A name first chosen for the imagined villain</cite></blockquote></div></section>'
      +'<section class="preface-turn" id="preface-warning"><div class="preface-turn-index">03 <span>THE WARNING</span></div><div class="preface-turn-copy"><h2>Not a hero’s promise. A declaration.</h2><p>The preface is plain about the story’s values and its violence. Its protagonist is a villain who pursues his aims without restraint; readers who find that unpleasant are invited to leave the book. Those who stay are welcomed without apology.</p><blockquote class="preface-final-quote"><p>“If he was not walking towards success, then he was walking towards destruction.”</p><p>“The above is the preface to this book, and also a declaration.”</p><cite>Gu Zhen Ren · Author’s Preface</cite></blockquote></div></section>'
      +'</div>'
      +'<aside class="preface-caution"><span class="preface-caution-mark" aria-hidden="true">!</span><div><small>READER’S NOTE</small><p>The author explicitly warns that the novel’s values are warped and that it contains unrestrained violence. This page is an introduction, not a substitute for the full preface.</p></div><a href="/reader/preface/">Read the source text ↗</a></aside>'
      +'<section class="preface-next" aria-labelledby="preface-next-title"><div><span class="preface-kicker">THE STORY BEGINS</span><h2 id="preface-next-title">From declaration to first chapter.</h2><p>Continue in reading order, or explore the volume guide alongside the translation.</p></div><div class="preface-next-links"><a href="/reader/preface/">Read the preface <span>↗</span></a><a href="/reader/chapter-1/">Chapter One <span>↗</span></a><a href="/wiki/volume-1/">Volume One guide <span>↗</span></a></div></section>'
      +'<h2 class="sec" id="sec-see"><span class="caret">⌃</span>Continue exploring</h2><div class="sec-body"><ul class="index-list"><li><a href="/wiki/gu-zhen-ren/">Gu Zhen Ren</a></li><li><a href="/wiki/volume-1/">Volume 1: Demonic Nature Never Changes</a></li><li><a href="/wiki/fang-yuan/">Fang Yuan</a></li></ul></div></div>';
  }
  // Build contents from what was actually rendered, rather than guessing which
  // headings exist. IDs are local to the page and stable across rerenders.
  function sideHTML(a,slug){
    var scope=articleEl.querySelector('.news-article')||articleEl, items=[], used={};
    var intro=scope.querySelector('.news-article-head, .lead');
    if(intro){intro.id='article-overview';items.push({id:intro.id,label:'Overview',level:2});used[intro.id]=true;}
    Array.prototype.forEach.call(scope.querySelectorAll('h2,h3'),function(heading){
      if(heading.closest('.live-community,.community-comments,.profile-panel,.news-back,.news-sources,.news-related,.news-ending'))return;
      var label=heading.textContent.replace(/^[⌃⌄\s]+/,'').trim();if(!label)return;
      var base=heading.id||'section-'+label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(base==='section-')base='section';
      var id=base,i=2;while(used[id] || (document.getElementById(id) && document.getElementById(id)!==heading))id=base+'-'+i++;
      heading.id=id;used[id]=true;items.push({id:id,label:label,level:heading.tagName==='H3'?3:2});
    });
    return items.length?'<nav class="side-box" aria-label="Contents"><a class="toc-top" href="#wiki-title" data-top="true">↑ Back to top</a><h4>Contents</h4><div class="toc">'+items.map(function(item){return '<a href="#'+esc(item.id)+'" data-sec="'+esc(item.id)+'"'+(item.level===3?' class="toc-sub"':'')+'>'+esc(item.label)+'</a>';}).join('')+'</div></nav>':'';
  }

  function talkHTML(a,slug){
    return '<div class="talk-banner"><h3>Want to talk about '+esc(a.t)+' in real-time?</h3><p>Join the Discord server for discussions, readings and theories between typesettings.</p><a class="tg-button tg-button--progressive" href="https://discord.gg/UgwTKn4sQf" target="_blank" rel="noreferrer noopener">Join our Discord</a></div>'
      + '<h2 class="sec" id="sec-overview"><span class="caret">⌃</span>Start a discussion about '+esc(a.t)+'</h2><div class="sec-body"><p>Discussion pages are where readers weigh how to make the encyclopedia the best it can be, corrections, glossary notes, theories. The bench gathers on Discord; pull up a chair and start the thread for '+link(slug)+'.</p><a class="tg-button" href="https://discord.gg/UgwTKn4sQf" target="_blank" rel="noreferrer noopener">Start a discussion</a></div>';
  }

  // Information pages are documents, not encyclopedia articles with infoboxes.
  function informationHTML(slug){
    var sections = slug==='privacy' ? [
      ['scope','About this notice',[
        'This notice describes how the Gu Zhen Ren Encyclopaedia works and the information that may be involved when you use it. It covers this site, not the independent services we link to. Features and providers can change, so this notice will be updated as the site develops.'
      ]],
      ['hosting','Information involved in a visit',[
        'When your browser requests a page, image or other file, the hosting provider and network services may receive technical information such as your IP address, request time, browser information and the address requested. This information is used to deliver and protect the service; the hosting provider determines its own logging and retention practices.',
        'The encyclopedia offers email and Google sign-in through Supabase for the community. Following a link or contacting us on a third-party service is subject to that service’s own practices.'
      ]],
      ['accounts','Google sign-in and community accounts',[
        'If you choose to sign in, Google authenticates you and Supabase manages your account and session. Basic account information such as your email address, Google account identifier, name and profile picture may be provided for sign-in. The site does not receive your Google password. Supabase may process technical and authentication information to operate and secure the service; Google and Supabase have their own privacy practices.',
        'Your browser stores a Supabase session so you can remain signed in. You can sign out using the community interface or clear site data in your browser. Clearing browser data does not delete your server-side account. To request account deletion or raise a privacy concern, contact the project through the contact option below; deletion and any retained records are subject to operational and legal requirements.',
        'Profile images you upload are public alongside your visible comments, discussions and replies. You can remove your image in Edit profile; removing it returns your posts to an initial. Your watchlist, sandbox, notifications and edit suggestions are not made public by this.',
        'If you use the account tools, your chosen account display name, private sandbox draft and watchlist are stored with your account. Edit suggestions and their review decisions are stored for the review process; moderators can read suggestions, and site operators may access stored data. Notifications about review decisions are stored with your account. Do not put sensitive personal information in drafts or submissions.'
      ]],
      ['storage','Browser storage and preferences',[
        'The site uses local browser storage to remember appearance settings, and Reader settings and reading progress. Reader settings can include your chosen theme, font, text size, width and line spacing. These preferences remain in the browser on the device where they are saved; they are not an account or a cross-device sync service.',
        'Unposted comment and discussion text may be saved in browser storage on this device so you can resume it. Drafts are separated by account and destination but are accessible to anyone who can access this browser. Discard them in the composer or clear site data. Drafts are removed after posting, and drafts older than 30 days are removed when reopened. Selected images are not saved. Do not write sensitive information in drafts.',
        'The Reddit community feature may cache public post information locally for up to a week before requesting a refresh. Your browser may retain older cache entries until they are replaced or cleared. You can remove this site’s stored data through your browser settings; doing so also resets saved preferences and reading progress. Blocking storage may prevent these features from remembering your choices.'
      ]],
      ['external-services','External services and embeds',[
        'Some pages request resources from other providers: Google Fonts, YouTube video thumbnails and a Discord-hosted community image. These requests can disclose your IP address and other technical request information to those providers. Playing an embedded video connects to YouTube. The TikTok profile embed loads when you choose to load it and connects to TikTok.',
        'The Reddit community feature requests public rankings from Reddit without sending credentials in that request. Links to Discord, Reddit, YouTube, TikTok, Webnovel, Google Drive, the translation reader and other sites take you to services operated independently of this encyclopedia. Those services may use their own cookies, accounts and analytics; review their privacy notices and settings before using them.'
      ]],
      ['sharing','Sharing and community contact',[
        'The Share and copy-link controls use your device’s sharing or clipboard features where available, with a manual fallback. An article topic may be included in the Discussion Center URL so the center can identify the page; avoid adding personal information to a shared link.',
        'If you contact the project through Discord, the information you send is visible to the people and services involved in that conversation. Do not share sensitive personal information in public channels. Discord’s own privacy practices and community rules apply.'
      ]],
      ['advertising','Advertising, analytics and changes',[
        'The site does not currently include Google advertising code. Third-party services may have their own advertising or analytics practices. If the encyclopedia adds advertising or analytics, we will revise this notice and provide any consent controls required for the implementation.'
      ]],
      ['privacy-contact','Questions and requests',[
        'For questions about this notice or a privacy concern relating to the encyclopedia, contact the project through its Discord community. Please avoid posting private details in a public channel; ask how to communicate them privately instead. For data held by an external provider, contact that provider directly.'
      ]]
    ] : slug==='terms-of-service' ? [
      ['using-site','Using the encyclopedia',[
        'The Gu Zhen Ren Encyclopaedia is an independent fan project. These terms apply when you browse the site or use its community features. Please use the site lawfully, respect other readers and creators, and do not interfere with its operation or security.',
        'The encyclopedia is provided for information and discussion. Content may be incomplete or contain errors, spoilers or interpretations. Features may change or be unavailable; we do not guarantee uninterrupted service or that all information is accurate or up to date.'
      ]],
      ['accounts','Accounts and community',[
        'Google sign-in is provided through Supabase. Keep your account secure and do not impersonate others, attempt unauthorized access, or use automated activity to abuse the service. Posting may be unavailable while community features are being prepared.',
        'Where posting is available, do not harass or threaten others, share private information without permission, post unlawful or abusive material, spam, or upload malicious files. Respect spoiler labels and mark spoilers where a feature provides that option. Moderators may hide or remove material and restrict accounts to protect the community or respond to complaints.'
      ]],
      ['content-rights','Content and rights',[
        'The original novel and its characters belong to their respective rights holders; translations, artwork and other contributions belong to their respective creators or rights holders. The encyclopedia is not an official publication or a claim of ownership of those works.',
        'If community submissions become available, share only material you have the right to share and respect creators and applicable law. Public contributions may be seen by other readers. Contact us if you wish to report a rights concern, incorrect credit or other problem.'
      ]],
      ['third-party','External services and privacy',[
        'Links and embeds may lead to services run by others, including Google, Supabase and Discord. Their terms and privacy practices apply to their services. Our Privacy Policy explains how this site handles sign-in and other information.'
      ]],
      ['terms-contact','Changes and contact',[
        'These terms may be updated as the site develops. The current version will be available on this page. For questions, corrections or rights concerns, contact the project through its Discord community; avoid sharing sensitive details in a public channel.'
      ]]
    ] : [
      ['our-project','An encyclopedia for the Gu world',[
        'Gu Zhen Ren Encyclopaedia, also known as Reverend Insanity Encyclopaedia, is a wiki and information center devoted to Gu Zhen Ren and the community around it. Created by The Omniarch, it brings the novel’s people, places, ideas and creative community together in a considered, accessible home.',
        'At its heart is a simple ambition: to make a vast and intricate world inviting to explore without losing the detail that gives it life. Whether you have just opened the first chapter or are returning to a familiar idea, the encyclopaedia is designed to offer a path into the story and room to look more closely.',
        'The project also aspires to create a masterpiece of an encyclopaedia for the Reverend Insanity community: a richly detailed, carefully sourced and welcoming reference worthy of standing among the best fan wikis. Tolkien Gateway, A Wiki of Ice and Fire and Bulbapedia are examples of the kind of depth and dedication we admire. This is an ambition to work towards, not a claim that the project has already reached it.'
      ]],
      ['the-work','The novel and its translation',[
        '《Gu Zhen Ren》 (蛊真人), widely known in English as Reverend Insanity, is a xianxia novel by the author Gu Zhen Ren. It follows Fang Yuan through a world shaped by Gu, cultivation, ambition and consequence. The encyclopedia follows the literary translation published by The Omniarch Translations, using its terminology and its published progress as the foundation for story coverage.',
        'Translation is an act of interpretation as well as language. Names and terms may differ from those used by other translations. Skyfarrow and ChibiGeneral helped introduce the novel to English readers through the early translation; their contribution is part of the wider community’s history.'
      ]],
      ['explore-encyclopedia','What you can explore',[
        'The encyclopedia connects character profiles, Gu, cultivation, clans, locations, the Glossary and other guides through a searchable, browsable structure. Chapter and volume guides offer a companion to reading: they gather context and connections without replacing the prose itself.',
        'The Reader presents the published translation with adjustable typography, appearance and reading preferences. The Author’s Preface has its own reading page, distinct from its encyclopedia summary. The gallery brings together artwork and artists, while the community pages point toward conversations, adaptations and independent creative projects.'
      ]],
      ['editorial','Our approach to coverage',[
        'We aim for clear, useful entries grounded in the available translation. Story guides grow progressively with the chapters published in the Reader rather than pretending that unpublished material has already been covered. References to chapters help readers find the passages behind a claim; omissions, interpretations and terminology can be improved as the project grows.',
        'The encyclopedia is a guide, not a substitute for reading the novel. Some sections, especially artwork, community links and adaptations, can depict later events or fan interpretations. External communities may contain unmarked spoilers. Readers who want to discover the story in order should browse with care.'
      ]],
      ['design','Made for discovery',[
        'The site pairs a structured reference work with an editorial reading experience: considered typography, artwork, navigation and responsive layouts are intended to make exploration as rewarding as the information itself. From a chapter to a concept, and from an artist to a community, each connection is an invitation to see the world from another angle.',
        'This is a living project, not a finished catalogue. Its guides, presentation and coverage will continue to develop, with attention to accuracy, readability and the many ways readers encounter the story.'
      ]],
      ['community','A community of readers and creators',[
        'The story’s reach extends beyond its pages. Readers discuss theories and translations; artists, translators and creators bring their own perspectives to the Gu world. The community hub highlights some of these spaces and projects, and the Discussion Center points readers to conversations on Discord and Reddit. Posting directly on this site is not currently available.',
        'Heaven is The Omniarch’s community and a place to join the translation team. Corrections, thoughtful discussion and contributions help the encyclopedia grow; external communities have their own rules and are independently operated.'
      ]],
      ['rights','Independence, rights and credits',[
        'The encyclopedia is an independent fan project. The original novel and its characters belong to their respective rights holders; translations, artwork and adaptations belong to their respective creators or rights holders. Inclusion here is not a claim of ownership or an endorsement by those creators.',
        'We show artwork credits and source information where known. Some gallery attributions or classifications remain provisional. If you are a creator or rights holder and wish to discuss a credit, correction or use of material, please contact the project.'
      ]],
      ['get-in-touch','Help the encyclopedia grow',[
        'Found a mistake, a missing credit or a passage that deserves a closer look? Share the page and the relevant chapter or source when contacting us. Questions, corrections and constructive feedback are welcome through the community.'
      ]]
    ];
    var title=slug==='privacy'?'Privacy Policy':slug==='terms-of-service'?'Terms of Service':'About the Encyclopaedia';
    var intro=slug==='privacy'?'How this site uses browser storage and connects to other services.':slug==='terms-of-service'?'Guidelines for using the encyclopedia and its community.':'A guide to the story, its world and the community around it.';
    return '<div class="info-page"><div class="info-heading"><h1>'+esc(title)+'</h1><p>'+esc(intro)+'</p></div><div class="info-layout"><nav class="info-toc" aria-label="On this page"><strong>ON THIS PAGE</strong>'+sections.map(function(x){return '<a href="#'+x[0]+'">'+esc(x[1])+'</a>';}).join('')+'</nav><div class="info-content">'+sections.map(function(x){return '<section id="'+x[0]+'"><h2>'+esc(x[1])+'</h2>'+x[2].map(function(p){return '<p>'+esc(p)+'</p>';}).join('')+((x[0]==='privacy-contact'||x[0]==='get-in-touch'||x[0]==='terms-contact')?'<a href="https://discord.gg/UgwTKn4sQf" target="_blank" rel="noopener noreferrer">Contact via Discord ↗</a>':'')+'</section>';}).join('')+'<div class="info-more"><a href="/wiki/'+(slug==='privacy'?'about':'privacy')+'/">'+(slug==='privacy'?'About the encyclopedia':'Privacy policy')+' →</a><a href="/wiki/contents/">Encyclopaedia index →</a></div></div></div></div>';
  }

  function render(slug){
    if(slug==='authors-archive'){
      var legacy=location.hash.match(/^#(?:writing-(326|1318|1403|1753|1998|2060|2218|2250|2272)|compiler-commentary-(326))$/);
      if(legacy){history.replaceState(null,'','/wiki/author-writing-'+(legacy[1]||legacy[2])+'/'+(legacy[2]?'#compiler-commentary-326':''));return render('author-writing-'+(legacy[1]||legacy[2]));}
    }
    var a = A[slug];
    if(!a){ // A-to-Z or unknown
      if(/^atoz\/[A-Z]$/.test(slug||'')){
        var L = slug.slice(5).toUpperCase();
        var keys = Object.keys(A).filter(function(k){ return A[k].t.toUpperCase().indexOf(L)===0; }).sort(function(x,y){return A[x].t.localeCompare(A[y].t);});
        titleEl.textContent='Articles beginning with '+L; subEl.textContent='From the Gu Zhen Ren Encyclopaedia'; talkLabel.textContent='Discussion';
        articleEl.innerHTML = (keys.length ? '<ul class="index-list">'+keys.map(function(k){return '<li>'+link(k)+'</li>';}).join('')+'</ul>' : '<div class="stub-note">No articles under this letter yet, the encyclopedia grows with the bench.</div>');
        sideEl.innerHTML='';
        crumbEl.textContent = 'Articles beginning with '+L;
        retrievedEl.textContent = 'Retrieved from “Gu Zhen Ren Encyclopaedia, Index: '+L+'”. Growth ledger: '+S.chapters.length+' of '+fmt(S.total)+' chapters typeset.';
        return true;
      }
      return false;
    }
    curSlug = slug;
    wikiView.classList.toggle('is-author-archive',slug==='authors-archive'||a.index==='author-writing');
    var talk = routeMode==='talk';
    wikiView.classList.toggle('is-preface',slug==='authors-preface'&&!talk);
    titleEl.textContent = (talk?'Talk: ':'')+displayTitle(slug,a.t);
    var headerTitle=document.getElementById('site-header-title'); if(headerTitle) headerTitle.textContent=titleEl.textContent;
    subEl.innerHTML = talk ? 'Discussion page of '+esc(a.t) : (a.k && a.k!=='Index' ? '<span class="wiki-kind">'+esc(a.k)+' · </span>' : '')+'<span class="wiki-source">From the Gu Zhen Ren Encyclopaedia</span>';
    talkLabel.textContent = talk ? 'Page' : 'Discussion';
    document.querySelectorAll('[data-act="talk"]').forEach(function(e){ e.style.display = (A[slug].k==='Index' && !talk) ? 'none' : ''; });
    if(talkTab) talkTab.style.display = (A[slug].k==='Index' && !talk) ? 'none' : '';
    crumbEl.textContent = (talk?'Talk · ':'')+((a.k && a.k!=='Category') ? a.k+' · '+displayTitle(slug,a.t) : displayTitle(slug,a.t));
    var html='', prose=proseLinker(slug);
    if(!talk && isAccountRoute(slug)){articleEl.innerHTML='';sideEl.innerHTML='';retrievedEl.innerHTML='';return true;}
    if(!talk && (slug==='about' || slug==='privacy' || slug==='terms-of-service')){
      articleEl.innerHTML=informationHTML(slug);sideEl.innerHTML='';retrievedEl.innerHTML='';updateInformationNavigation();return true;
    }
    if(talk){ html = talkHTML(a,slug); }
    else if(slug==='authors-preface'){ html = prefaceEditorialHTML(); }
    else{
      if(/^chapter-\d+$/.test(slug)) html += '<p class="read-cta"><a href="/reader/chapter-'+slug.slice(8)+'/">Read '+esc(a.t.split(":")[0])+' in the reader →</a></p>';

      var isNews = !!a.news;
      var lean = a.k==='Index' || a.k==='Category' || a.index || isNews || slug==='quotes';
      var isArt = a.k!=='Index' && a.k!=='Category' && !isNews && slug!=='quotes';
      if(isNews){
        html += newsArticleHTML(a);
      } else if(isArt){
        html += infoboxHTML(a);
        html += '<div class="lead">'+a.b.map(function(p){return '<p>'+prose(p)+'</p>';}).join('')+'</div>';
        if(Array.isArray(a.sections)) html += a.sections.map(function(section){return '<section class="wiki-article-section"><h2>'+esc(section.title)+'</h2>'+section.paragraphs.map(function(p){return '<p>'+prose(p)+'</p>';}).join('')+'</section>';}).join('');
      } else {
        if(a.img && !a.index) html += '<div class="wiki-fig"><img src="'+a.img+'" alt="'+esc(a.imageAlt||a.t)+'"><div class="cap">'+(a.imageCaption?esc(a.imageCaption):'Art: '+esc(a.art||'community artist')+', '+esc(a.t)+'.')+'</div></div>';
        if(!lean) html += '<h2 class="sec" id="sec-overview"><span class="caret">⌃</span>Overview</h2><div class="sec-body">'+a.b.map(function(p){return '<p>'+prose(p)+'</p>';}).join('')+'</div>';
        if(!lean && a.ib&&a.ib.length) html += '<h2 class="sec" id="sec-details"><span class="caret">⌃</span>Details</h2><div class="sec-body"><table class="wiki-table">'+a.ib.map(function(r){return '<tr><th>'+esc(r[0])+'</th><td>'+chapterRefs(r[1])+'</td></tr>';}).join('')+'</table></div>';
      }
      if(slug==='quotes'||a.index==='quote-volume') html += quotesPortal(slug);
      else if(a.index==='author-archive') html += authorArchiveHTML();
      else if(a.index==='author-writing') html += authorArchiveHTML(a.writingId);
      else if(slug==='chapters') html += chaptersHTML();
      else if(a.index && slug==='contents') html += encyclopediaIndex();
      else if(a.index && slug==='community') html += renderCommunityPortal(slug,a);
      else if(a.index==='adaptations') html += adaptationsPortal();
      else if(a.index==='discussion-center') html += discussionCenterHTML();
      else if(a.index==='site-menu') html += '<section class="site-menu-page"><p>Explore the encyclopedia, the reader and the community.</p><div class="site-menu-grid">'+[['Home','/'],['Encyclopaedia','/wiki/contents/'],['Reader','/reader/'],['Posts','/wiki/articles/'],['Gallery','/wiki/gallery/'],['Community','/wiki/community/'],['Discussion Center','/wiki/discussion-center/'],['Characters','/wiki/characters/'],['Gu Worms','/wiki/gu/'],['Cultivation System','/wiki/cultivation/'],['Locations & World','/wiki/locations/'],['Clans & Sects','/wiki/clans/'],['Chapters','/wiki/chapters/'],['Timeline & History','/wiki/timeline/'],['Glossary','/wiki/glossary/']].map(function(item){return '<a href="'+item[1]+'">'+item[0]+' <span aria-hidden="true">→</span></a>';}).join('')+'</div></section>';
      else if(a.index==='community-profile') html += renderCommunityProfile(slug);
      else if(a.index==='news-portal') html += renderNewsPortal();
      else if(a.index==='donghua-videos') html += renderDonghuaVideosPortal();
      else if(a.index && (slug==='gallery' || a.index==='art-library')) html += portalHTML(slug,a);
      else if(a.index) html += '<h2 class="sec" id="sec-portal"><span class="caret">⌃</span>Explore</h2><div class="sec-body">'+portalHTML(slug,a)+'</div>';
      if(slug==='volume-1'){
        html += '<div class="volume-guide"><p class="guide-status"><strong>In progress · Chapters 1–17</strong><br>This guide covers only the chapters currently published in the reader, not the completed volume. The sections below contain spoilers through Chapter 17.</p><div class="volume-guide-actions"><a href="/reader/">Open the reader →</a><a href="/wiki/chapters/">Browse chapter guides →</a></div>';
        var volumeSections=[
          ['Return to Green Thatch Mountain','Fang Yuan is besieged over the Spring Autumn Cicada, then finds himself five hundred years in the past. The clan is preparing to test its youths, while his memories give him a very different view of the village and his family (Ch. 1, Ch. 2, Ch. 3).'],
          ['The opening ceremony','The clan’s hopes are fixed on its next generation of Gu Masters. Fang Yuan opens his aperture with Grade C aptitude, while Fang Zheng discovers Grade A aptitude and becomes the focus of the clan leaders’ attention (Ch. 4, Ch. 5, Ch. 6).'],
          ['The academy and an inheritance','The students learn the fundamentals of cultivation and must refine a vital Gu. Fang Yuan is drawn instead to the Liquor Worm and the hidden inheritance connected to the Flower-Wine Monk, even as he takes a Moonlight Gu (Ch. 7, Ch. 8).'],
          ['Family, resources and ambition','Fang Zheng’s rise changes his position within the household. Meanwhile Fang Yuan confronts the costs of cultivation: aptitude affects his primeval essence, and refining Gu consumes stones he can scarcely spare. He leaves the household and continues his search (Ch. 9, Ch. 10, Ch. 11).'],
          ['An encounter at the inn','Fang Yuan watches Jiang Ya intimidate hunters over Green Bamboo Wine, then orders a jar himself. The encounter reveals the gulf in power between Gu Masters and mortals (Ch. 12).'],
          ['The moonlit search','Fang Yuan questions the accounts surrounding the Flower-Wine Monk and uses his Green Bamboo Wine to search a bamboo grove. As he is about to leave, he sees the Liquor Worm clinging to a stalk of bamboo (Ch. 13).'],
          ['A hidden chamber','Fang Yuan lets the Liquor Worm drink until it is drunk, then follows it to a crevice behind a waterfall. He captures it among the roots in a dry chamber and finds a skeleton he identifies as the Flower-Wine Monk. An unidentified voice interrupts him before he can clear away the vines (Ch. 14).'],
          ['A history revised','A scene across the chamber wall names the fourth clan leader as Gu Yue Ying Xiong and shows Flower-Wine Monk killing him before fighting the elders and fleeing wounded. An Audiovisual Recording Gu later reveals that the Monk died from the lingering effects of Moon Shadow Gu. Fang Yuan concludes that surviving elders changed the story to conceal Ying Xiong’s defeat; the recording revises the clan’s Chapter 7 account, though the hidden chamber’s full history remains unknown (Ch. 7, Ch. 15, Ch. 16).'],
          ['The first refinement','Fang Yuan takes the chamber’s contents and begins refining the Liquor Worm. After half a night, less than one percent of its body has changed; he attributes its resistance to the Monk’s lingering will and estimates that he will need at least thirty primeval stones. He has seventeen and continues the effort, but the worm remains unrefined at the chapter’s end (Ch. 16, Ch. 17).']
        ];
        html += volumeSections.map(function(x,i){return '<section'+(i===0?' id="volume-story"':'')+'><h2>'+esc(x[0])+'</h2><p>'+prose(x[1])+'</p></section>';}).join('');
        html += '<section id="volume-ideas"><h2>Ideas to follow</h2><p>The opening chapters contrast public expectations with personal ambition: the clan measures promise through aptitude, while Fang Yuan’s long experience shapes a different idea of opportunity. The brothers’ changing treatment also shows how resources and status shape family relationships (Ch. 3, Ch. 6, Ch. 9, Ch. 10).</p></section>'.replace(/Ch\. (\d+)/g,function(m,n){return chapterRefs(m);});
        html += '<section id="volume-chapters"><h2>Chapter by chapter</h2><p>Read each chapter or open its guide for a closer look.</p><div class="volume-chapter-grid">'+S.chapters.map(function(c){return '<div><span>CHAPTER '+esc(c.n)+'</span><strong>'+esc(c.title)+'</strong><div><a href="/reader/chapter-'+c.n+'/">Read →</a><a href="/wiki/chapter-'+c.n+'/">Guide →</a></div></div>';}).join('')+'</div></section></div>';
      }
      var chapterNo=/^chapter-(\d+)$/.exec(slug);
      if(chapterNo && CHAPTER_SUMMARIES[chapterNo[1]]) html += '<section class="chapter-summary" id="chapter-summary"><h2>Chapter summary</h2><p class="guide-status">Spoilers for this chapter.</p><p>'+prose(CHAPTER_SUMMARIES[chapterNo[1]])+'</p></section>';
      if(!lean && window.renderArticleArtLinks) html += window.renderArticleArtLinks(a);
      if(!lean && a.see&&a.see.length) html += '<h2 class="sec" id="sec-see"><span class="caret">⌃</span>See also</h2><div class="sec-body"><ul class="index-list">'+a.see.filter(function(x){return A[x];}).map(function(x){return '<li>'+link(x)+'</li>';}).join('')+'</ul></div>';
      if(a.k==='Category' && a.b&&a.b.length) html += '<div class="category-description">'+a.b.map(function(p){return '<p>'+prose(p)+'</p>';}).join('')+'</div>';
      if(a.subcategories&&a.subcategories.length) html += '<h2 class="sec" id="sec-subcategories"><span class="caret">⌃</span>Subcategories</h2><div class="sec-body">'+letterList(a.subcategories)+'</div>';
      if(a.members&&a.members.length) {var sequenceCategory=/^category-(?:chapters|volume-\d+)$/.test(slug);html += '<h2 class="sec" id="sec-members"><span class="caret">⌃</span>'+(sequenceCategory?'Chapters in reading order':'Pages in this category')+'</h2><div class="sec-body">'+(sequenceCategory?chapterSequence(a.members)+letterList(a.members.filter(function(k){return !/^chapter-\d+$/.test(k);})):letterList(a.members))+'</div>';}
    }
    articleEl.innerHTML = html;
    if(!talk && slug==='authors-archive') updateArchiveSection();
    if(!talk && slug==='contents') mountEncyclopediaIndex();
    if(!talk) mountCommunityExtras(slug);
    if(a.index==='news-portal') filterPosts();
    if((slug==='gallery' || a.index==='art-library') && !talk && window.mountImagesGallery) window.mountImagesGallery();
    sideEl.innerHTML = (talk || a.k==='Index' || a.k==='Category' || a.index) ? '' : sideHTML(a,slug);
    retrievedEl.innerHTML = (a.cat&&a.cat.length ? '<div class="pf-h">Categories</div><div class="pf-chips">'+a.cat.map(function(c){return '<a class="pf-chip" href="/wiki/'+catKey(c)+'">'+esc(c)+'</a>';}).join('')+'</div>' : '')+'<div class="pf-cols"><div><div class="pf-h">About this project</div><div>Novel and artwork rights belong to their respective holders.</div></div></div>';
    return true;
  }

  // Track the section at the reading line without changing focus or the URL.
  function updateInformationNavigation(){
    var page=articleEl.querySelector('.info-page');
    if(!page || wikiView.hidden) return;
    var sections=Array.from(page.querySelectorAll('.info-content section[id]'));
    var links=page.querySelectorAll('.info-toc a');
    if(!sections.length)return;
    var line=Math.max(100,window.innerHeight*.28),current=sections[0];
    sections.forEach(function(section){if(section.getBoundingClientRect().top<=line)current=section;});
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2)current=sections[sections.length-1];
    links.forEach(function(link){if(link.getAttribute('href')==='#'+current.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  var infoScrollPending=false;
  function requestInformationNavigation(){if(infoScrollPending)return;infoScrollPending=true;requestAnimationFrame(function(){infoScrollPending=false;updateInformationNavigation();});}
  function updateArticleNavigation(){
    var links=sideEl.querySelectorAll('.toc a[data-sec]');if(!links.length||wikiView.hidden)return;
    var current=null,line=Math.max(100,window.innerHeight*.25);links.forEach(function(link){var target=document.getElementById(link.getAttribute('data-sec'));if(target&&target.getBoundingClientRect().top<=line)current=link;});
    if(!current)current=links[0];links.forEach(function(link){if(link===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  }
  var articleScrollPending=false;function requestArticleNavigation(){if(articleScrollPending)return;articleScrollPending=true;requestAnimationFrame(function(){articleScrollPending=false;updateArticleNavigation();});}
  window.addEventListener('scroll',requestArticleNavigation,{passive:true});window.addEventListener('resize',requestArticleNavigation,{passive:true});window.addEventListener('route',requestArticleNavigation);
  window.addEventListener('scroll',requestInformationNavigation,{passive:true});
  window.addEventListener('resize',requestInformationNavigation,{passive:true});
  window.addEventListener('route',requestInformationNavigation);

  // Prefer the device's native share sheet; keep copy-link and manual fallback
  // for browsers without it, and do nothing if the visitor dismisses sharing.
  function shareLink(url,label,status){
    var original=label && label.textContent;
    function done(message,labelText){if(status)status.textContent=message;if(label){label.textContent=labelText;setTimeout(function(){label.textContent=original;},1800);}}
    function fallback(){
      if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function(){done('Link copied.','Copied');},manual);
      else manual();
    }
    function manual(){if(status)status.textContent='Copy the link from the dialog.';window.prompt('Copy this link:',url);}
    if(navigator.share){
      navigator.share({title:document.title,url:url}).then(function(){done('Link shared.','Shared');}).catch(function(error){if(error&&error.name==='AbortError')return;fallback();});
    }else fallback();
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-share-page],[data-share-url]');if(!b)return;
    var url=b.hasAttribute('data-share-page')?location.href:new URL(b.getAttribute('data-share-url'),location.origin).href;
    var status=b.parentElement.querySelector('.share-status');shareLink(url,b.querySelector('span'),status);
  });

  wikiView.addEventListener('click', function(e){
    var b=e.target.closest('#page-tools a[data-act]'); if(!b) return; e.preventDefault();
    var act=b.getAttribute('data-act');
    if(act==='share') shareLink(location.href, b.querySelector('.lbl'));
    if(act==='talk') goTo('/wiki/discussion-center/');
    if(act==='search') toggleSearch();
  });

  if(talkTab) talkTab.addEventListener('click', function(e){
    e.preventDefault();
    if(!curSlug) return;
    routeMode = routeMode==='talk' ? 'article' : 'talk';
    render(curSlug);
  });

  function filterPosts(){var portal=articleEl.querySelector('.news-portal');if(!portal)return;var search=portal.querySelector('[data-post-search]').value.trim().toLowerCase(),topic=portal.querySelector('[data-post-topic]').value,count=0;portal.querySelectorAll('.news-filter-item').forEach(function(item){item.hidden=!!((search&&!item.dataset.search.includes(search))||(topic&&item.dataset.topic!==topic));if(!item.hidden)count++;});portal.querySelector('.news-result-count').textContent=count+' '+(count===1?'post':'posts');}
  function updateArchiveSection(hash){
    var archive=articleEl.querySelector('.author-archive');
    if(!archive)return;
    var fragment=hash || location.hash;
    // Deep links to an entry or its commentary must reveal the containing card.
    var targetId=fragment.slice(1);
    var target=targetId && document.getElementById(targetId);
    if(target && archive.contains(target)){
      var card=target.closest('.archive-essay-card');
      if(card)card.open=true;
    }
    var posts=fragment==='#chapter-postscripts' || /^#chapter-\d+$/.test(fragment);
    archive.querySelector('#standalone-essays').hidden=posts;
    archive.querySelector('#chapter-postscripts').hidden=!posts;
    archive.querySelectorAll('.archive-sections a').forEach(function(link){
      if(link.getAttribute('href')===(posts?'#chapter-postscripts':'#standalone-essays')) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('hashchange',function(){updateArchiveSection();});
  articleEl.addEventListener('click',function(e){
    var link=e.target.closest('.archive-sections a');
    if(link)updateArchiveSection(link.getAttribute('href'));
  });
  articleEl.addEventListener('click',function(e){
    var button=e.target.closest('[data-archive-copy]');if(!button)return;
    var card=button.closest('.archive-entry'),current=card.querySelector('.archive-writing-text:not([hidden])');
    var text=current?Array.from(current.querySelectorAll('p')).map(function(p){return p.textContent.trim();}).join('\n\n'):card.querySelector('blockquote').textContent.trim();
    function success(){button.classList.add('is-copied');button.setAttribute('aria-label','Copied');button.title='Copied';button.querySelector('.archive-copy-status').textContent='Copied';setTimeout(function(){if(button.isConnected){button.classList.remove('is-copied');button.setAttribute('aria-label','Copy text');button.title='Copy text';button.querySelector('.archive-copy-status').textContent='';}},2000);}
    function fallback(){window.prompt('Copy this text:',text);}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(success,fallback);else fallback();
  });
  articleEl.addEventListener('click',function(e){var button=e.target.closest('[data-writing-language]');if(!button)return;var card=button.closest('.archive-essay-card'),english=card.querySelector('[data-writing-text="en"]'),chinese=card.querySelector('[data-writing-text="zh"]'),showChinese=chinese.hidden;english.hidden=showChinese;chinese.hidden=!showChinese;button.setAttribute('aria-pressed',String(showChinese));button.setAttribute('aria-label',showChinese?'Switch to English':'Switch to Chinese');button.querySelector('.archive-language-label').textContent=showChinese?'English':'中文';});
  articleEl.addEventListener('input',function(e){if(e.target.matches('[data-post-search]'))filterPosts()});
  articleEl.addEventListener('change',function(e){if(e.target.matches('[data-post-topic]'))filterPosts()});
  document.addEventListener('click', function(e){
    var more=e.target.closest('[data-news-more]'); if(!more) return;
    var hidden=more.previousElementSibling;
    if(hidden && hidden.classList.contains('news-grid-more')){ hidden.hidden=false; more.remove(); }
  });

  wikiView.addEventListener('click', function(e){
    var caret=e.target.closest('h2.sec .caret');
    if(caret){ caret.parentElement.classList.toggle('collapsed'); e.preventDefault(); return; }
    var t=e.target.closest('a[data-sec]');
    if(t){ e.preventDefault(); var el=document.getElementById(t.getAttribute('data-sec')); if(el){if(el.classList.contains('collapsed'))el.classList.remove('collapsed');el.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});} }
    var top=e.target.closest('[data-top]');if(top){e.preventDefault();window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  });

  var BASE_TITLE='Reverend Insanity Wiki | Gu Zhen Ren Encyclopaedia';
  var PAGE_TITLE_SUFFIX=' | Reverend Insanity Wiki';
  function setPageMeta(slug){
    var letter=/^atoz\/([A-Z])$/.exec(slug);
    var a=A[slug] || (letter ? {t:'Articles beginning with '+letter[1], b:['Browse Gu Zhen Ren Encyclopaedia articles beginning with '+letter[1]+', covering Reverend Insanity and its community.']} : null); if(!a) return;
    var pageName=displayTitle(slug,a.t||slug)+(a.index==='art-library' && slug.indexOf('gallery-file-')!==0?' · Gallery':'');
    var t=pageName+PAGE_TITLE_SUFFIX;
    document.title=t;
    var shareTitle=a.news&&a.news.title?a.news.title:t;
    var metaText=a.index==='author-writing'?a.t+': an author writing attributed to Gu Zhen Ren, with Chinese text and English translation.':((a.b&&a.b[0])||a.t||'');
    var d=metaText?String(metaText).replace(/\[\[[a-z0-9-]+\|([^\]]+)\]\]/g,'$1').replace(/\s+/g,' ').trim():'';if(d.length>155){var end=d.lastIndexOf('. ',155),cut=d.lastIndexOf(' ',152);d=end>=70?d.slice(0,end+1):d.slice(0,cut>0?cut:152).trimEnd()+'…';}
    var m=document.querySelector('meta[name="description"]'); if(m&&d) m.setAttribute('content',d);
    var og=document.querySelector('meta[property="og:title"]'); if(og) og.setAttribute('content',shareTitle);
    var ogDesc=document.querySelector('meta[property="og:description"]');if(ogDesc&&d)ogDesc.setAttribute('content',d);
    var twitterTitle=document.querySelector('meta[name="twitter:title"]');if(twitterTitle)twitterTitle.setAttribute('content',shareTitle);
    var twitterDesc=document.querySelector('meta[name="twitter:description"]');if(twitterDesc&&d)twitterDesc.setAttribute('content',d);
    var ogUrl=document.querySelector('meta[property="og:url"]');if(ogUrl)ogUrl.setAttribute('content','https://reverendinsanity.com.ng/wiki/'+slug+'/');
    var c=document.querySelector('link[rel="canonical"]');
    if(!c){ c=document.createElement('link'); c.setAttribute('rel','canonical'); document.head.appendChild(c); }
    c.setAttribute('href','https://reverendinsanity.com.ng/wiki/'+slug+'/');
  }
  function route(){
    // The former help page is now the site guide; preserve old links.
    if (/^\/wiki\/how-to-use\/?$/.test(location.pathname)){var helpHash=location.hash.replace(/^#(start|explore|quotes-gallery|community|tag-pages|contribute)$/, '#help-$1');history.replaceState(history.state,'','/wiki/articles-using-the-encyclopaedia/'+location.search+helpHash);}
    // Preserve old account section links while giving each tool its own page.
    var oldSection=location.pathname.match(/^\/wiki\/account\/?$/)&&new URLSearchParams(location.search).get('section');
    if(/^(notifications|sandbox|watchlist|contributions)$/.test(oldSection||'')){var params=new URLSearchParams(location.search);params.delete('section');history.replaceState(history.state,'','/wiki/account-'+oldSection+'/'+(params.toString()?'?'+params.toString():'')+location.hash);}
    // Preserve old Images links (including browser history and query/fragment)
    // while keeping Gallery as the address shown to visitors.
    var galleryPath=location.pathname.replace(/^\/wiki\/images(?=-|\/|$)/, '/wiki/gallery');
    var legacyArtist=galleryPath.match(/^\/wiki\/(gallery-artist-\d+)\/?$/);
    if(legacyArtist && window.GZR_ARTIST_LEGACY_ROUTES && window.GZR_ARTIST_LEGACY_ROUTES[legacyArtist[1]])
      galleryPath='/wiki/'+window.GZR_ARTIST_LEGACY_ROUTES[legacyArtist[1]]+'/';
    if(galleryPath!==location.pathname) history.replaceState(history.state, '', galleryPath+location.search+location.hash);
    var h = hashOf() || '#main';
    if(h.indexOf('#/wiki/')===0){
      var slug = h.slice(7);
      var routeArticle=A[slug];
      var galleryDependent=slug==='gallery'||slug.indexOf('gallery-')===0||slug==='chapters'||slug==='quotes'||/^quotes-volume-[1-6](?:-|$)/.test(slug)||(routeArticle&&routeArticle.index==='art-library');
      if(galleryDependent&&!window.GZR_GALLERY&&window.loadGalleryData){
        var canonical=document.querySelector('link[rel="canonical"]'),canonicalPath=canonical&&new URL(canonical.href,location.href).pathname.replace(/\/$/,''),staticRoute=location.pathname.indexOf('/wiki/')===0&&canonicalPath===location.pathname.replace(/\/$/,'');
        mainView.hidden=true;wikiView.hidden=false;
        if(!staticRoute)articleEl.innerHTML='<p role="status">Loading collection details…</p>';
        window.loadGalleryData().then(function(){window.dispatchEvent(new Event('route'));},function(){var error='<p role="alert">Interactive collection details could not be loaded. Check your connection, then <button type="button" data-retry-gallery>try again</button>.</p>';if(staticRoute)articleEl.insertAdjacentHTML('beforeend',error);else articleEl.innerHTML=error;});
        return;
      }
      if(slug!==curSlug) routeMode='article';
      if(render(slug)){
        setPageMeta(slug);
        mainView.hidden = true; wikiView.hidden = false; document.documentElement.classList.remove('initial-wiki-route'); setSkipTarget(wikiView);
        wikiView.classList.toggle('is-account', isAccountRoute(slug) && routeMode!=='talk');
        document.getElementById('profile-panel').hidden=!isAccountRoute(slug) || routeMode==='talk';
        var routeArticle=A[slug] || {k:'Index'};
        wikiView.classList.toggle('wide', (routeArticle.k==='Index' || routeArticle.k==='Category') && routeArticle.k!=='Article');
        wikiView.classList.toggle('is-index', routeArticle.k==='Index');
        wikiView.classList.toggle('is-news-portal', routeArticle.index==='news-portal');
        wikiView.classList.toggle('is-quote-house',(slug==='quotes'||routeArticle.index==='quote-volume') && routeMode!=='talk');
        wikiView.classList.toggle('is-article', routeArticle.k!=='Index' && routeArticle.k!=='Category');
        wikiView.classList.toggle('is-news', !!routeArticle.news);
        wikiView.classList.toggle('is-information', (slug==='about' || slug==='privacy' || slug==='terms-of-service') && routeMode!=='talk');
        window.scrollTo(0,0);
        updateNewsReadingProgress();
        if(location.hash.indexOf('#find=')===0){var needle='';try{needle=decodeURIComponent(location.hash.slice(6)).toLocaleLowerCase()}catch(e){}if(needle){var match=Array.prototype.find.call(articleEl.querySelectorAll('p,li,blockquote,dd,td'),function(el){return el.textContent.toLocaleLowerCase().indexOf(needle)!==-1});if(match){match.classList.add('search-passage');setTimeout(function(){if(match.isConnected)match.scrollIntoView({block:'center'});},0);}}}
        if(slug==='articles-using-the-encyclopaedia' && /^#help-(start|explore|quotes-gallery|community|tag-pages|contribute)$/.test(location.hash)){var helpTarget=document.getElementById(location.hash.slice(1));if(helpTarget)setTimeout(function(){if(helpTarget.isConnected)helpTarget.scrollIntoView({block:'start'});},0);}
        if(slug==='authors-archive' && /^#chapter-\d+$/.test(location.hash)){
          var noteTarget=document.getElementById(location.hash.slice(1));
          if(noteTarget)setTimeout(function(){if(noteTarget.isConnected)noteTarget.scrollIntoView({block:'start'});},0);
        }
        if(/^quotes-volume-1-/.test(slug) && /^#quote-[a-z-]+-[a-f0-9]+$/.test(location.hash)){
          var selected=document.getElementById(location.hash.slice(1));
          if(selected){var wrapper=selected.closest('.house-quote-wrap');if(wrapper)wrapper.hidden=false;setTimeout(function(){if(selected.isConnected)selected.scrollIntoView({block:'center'});},0);}
        }
        return;
      }
    }
    document.title=BASE_TITLE;
    var homeMeta={'meta[name="description"]':'Reverend Insanity Wiki covering characters, Gu, cultivation, story guides, chapters and worldbuilding. Independent fan project by The Omniarch.','meta[property="og:title"]':BASE_TITLE,'meta[property="og:description"]':'Reverend Insanity Wiki covering characters, Gu, cultivation, story guides, chapters and worldbuilding. Independent fan project by The Omniarch.','meta[property="og:url"]':'https://reverendinsanity.com.ng/'};
    Object.keys(homeMeta).forEach(function(selector){var meta=document.querySelector(selector);if(meta)meta.setAttribute('content',homeMeta[selector]);});
    var homeCanonical=document.querySelector('link[rel="canonical"]');if(homeCanonical)homeCanonical.setAttribute('href','https://reverendinsanity.com.ng/');
    document.getElementById('profile-panel').hidden=true; wikiView.classList.remove('is-account');
    mainView.hidden = false; wikiView.hidden = true; document.documentElement.classList.remove('initial-wiki-route'); setSkipTarget(mainView);
    window.dispatchEvent(new Event('resize'));
    if(h==='#main') window.scrollTo(0,0);
  }
  window.addEventListener('route', route);
  document.addEventListener('click',function(e){if(e.target.closest('[data-retry-gallery]')){e.preventDefault();window.dispatchEvent(new Event('route'));}});
  route();

  document.addEventListener('click',function(e){var copy=e.target.closest('[data-copy-quote]');if(!copy)return;var text=decodeURIComponent(copy.getAttribute('data-copy-quote'));function success(){copy.classList.add('is-copied');copy.setAttribute('aria-label','Copied');copy.title='Copied';copy.querySelector('.house-copy-status').textContent='Copied';setTimeout(function(){if(copy.isConnected){copy.classList.remove('is-copied');copy.setAttribute('aria-label','Copy quote');copy.title='Copy quote';copy.querySelector('.house-copy-status').textContent=''}},2000)}function fallback(){window.prompt('Copy this quote:',text)}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(success,fallback);else fallback();});
  document.addEventListener('click',function(e){var anchor=e.target.closest('[data-house-scroll]');if(anchor){var target=document.getElementById(anchor.getAttribute('href').slice(1));if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth',block:'start'});}}var more=e.target.closest('[data-quote-more]');if(more){var cards=more.parentElement.querySelectorAll('.house-quote-wrap[hidden]');Array.prototype.slice.call(cards,0,9).forEach(function(card){card.hidden=false});if(more.parentElement.querySelectorAll('.house-quote-wrap[hidden]').length===0)more.hidden=true;}});

  /* ---- random article ---- */
  var rnd = document.getElementById('random-article');
  if(rnd) rnd.addEventListener('click', function(e){
    e.preventDefault();
    var keys = Object.keys(A).filter(function(k){return k.indexOf('atoz')!==0;});
    goTo('/wiki/'+keys[Math.floor(Math.random()*keys.length)]);
  });

  /* ---- search ---- */
  var box=document.getElementById('search-box'), input=document.getElementById('search-input'), sug=document.getElementById('search-suggest');
  document.body.appendChild(box);
  var searchClose=document.getElementById('search-close');
  function searchEmpty(){sug.innerHTML='<div class="s-empty"><strong>Search the Gu Zhen Ren Encyclopaedia</strong><p>Type to search articles, quotes, artists and artwork.</p></div>';sug.style.display='block';}
  function toggleSearch(){ box.classList.toggle('open');document.body.classList.toggle('search-active',box.classList.contains('open')); if(box.classList.contains('open')){input.focus();if(!input.value)searchEmpty();} }
  if(searchClose)searchClose.addEventListener('click',function(){box.classList.remove('open');document.body.classList.remove('search-active');sug.style.display='none';});
  document.addEventListener('click',function(ev){if(box.classList.contains('open')&&!box.contains(ev.target)&&!ev.target.closest('[data-act="search"],#search-trigger,#rail-search,#wiki-topbar-search')){box.classList.remove('open');document.body.classList.remove('search-active');}});

  ['search-trigger','rail-search'].forEach(function(id){ var el=document.getElementById(id); if(el) el.addEventListener('click',toggleSearch); });
  document.addEventListener('keydown',function(e){ var target=e.target;var editing=target && (target.isContentEditable || (target.closest && target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))); if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!editing){e.preventDefault();if(!box.classList.contains('open'))toggleSearch();else input.focus();} if(e.key==='Escape'){sug.style.display='none';box.classList.remove('open');document.body.classList.remove('search-active');} });
  /* search: titles and categories rank first; article text and info rows (incl. Chinese) match too */
  // Only public, static page content is indexed. Never read account state,
  // community drafts, private profile data or the live DOM into search.
  var publicSearchCache=Object.create(null);
  function publicRenderedText(k,a){
    if(Object.prototype.hasOwnProperty.call(publicSearchCache,k))return publicSearchCache[k];
    var html='';
    if(['about','privacy','terms-of-service'].indexOf(k)!==-1) html=informationHTML(k);
    else if(a.index==='author-writing') html=authorArchiveHTML(a.writingId);
    else if(a.index==='author-archive') html=authorArchiveHTML();
    else if(a.index==='community-profile') html=renderCommunityProfile(k);
    else if(a.index==='donghua-videos') html=renderDonghuaVideosPortal();
    else if(a.news) html=(a.news.body||[]).join(' ');
    var template=document.createElement('template');template.innerHTML=html;
    function textWithBoundaries(node){
      if(node.nodeType===3)return node.nodeValue||'';
      if(node.nodeType!==1&&node.nodeType!==11)return '';
      var tag=node.nodeType===1?node.tagName.toLowerCase():'';
      if(tag==='br')return ' ';
      var block=/^(?:p|div|section|article|h[1-6]|li|ul|ol|blockquote|details|summary|nav|header|footer|figure|figcaption|a)$/.test(tag),out='',previous=null;
      Array.from(node.childNodes).forEach(function(child){var part=textWithBoundaries(child);if(out&&part&&previous&&previous.nodeType===1&&child.nodeType===1&&/[\p{L}\p{N}]$/u.test(out)&&/^[\p{L}\p{N}]/u.test(part))out+=' ';out+=part;previous=child;});
      return block?' '+out+' ':out;
    }
    publicSearchCache[k]=textWithBoundaries(template.content).replace(/\s+/g,' ').trim();
    return publicSearchCache[k];
  }
  function bodyText(k){
    var a=A[k]||{}, parts=[];
    (a.b||[]).forEach(function(x){ parts.push(String(x)); });
    (a.ib||[]).forEach(function(r){ parts.push(r.join(' ')); });
    (a.sections||[]).forEach(function(section){ parts.push(section.title); (section.paragraphs||[]).forEach(function(p){parts.push(p);}); });
    parts.push(publicRenderedText(k,a));
    return parts.join(' ').replace(/\s+/g,' ').trim();
  }
  function searchWords(value){return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().replace(/['’]s\b/g,'').replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');}
  // Preparing normalized article text for every keystroke repeatedly walks all
  // public entries and can make search feel unresponsive on mobile. Build this
  // immutable index once; artwork/media results remain separately lazy-loaded.
  var preparedSearchIndex=null;
  function prepareSearchIndex(){
    if(preparedSearchIndex)return preparedSearchIndex;
    preparedSearchIndex=[];
    Object.keys(A).forEach(function(k){
      if(!A[k]||k.indexOf('atoz')===0)return;
      var record=A[k],title=searchWords(record.t||''),kind=searchWords(record.k||''),slug=searchWords(k),aliasList=record.aliases||[],aliases=aliasList.map(searchWords),aliasText=aliases.join(' '),body=searchWords(bodyText(k));
      preparedSearchIndex.push({key:k,title:title,kind:kind,slug:slug,aliases:aliases,aliasText:aliasText,body:body,titleWords:title.split(' '),combined:title+' '+slug+' '+aliasText+' '+kind+' '+body});
    });
    return preparedSearchIndex;
  }
  function findHits(q){
    var query=searchWords(q),terms=query.split(' ').filter(Boolean);if(!terms.length)return [];
    var hits=[];
    prepareSearchIndex().forEach(function(entry){
      if(!terms.every(function(term){return entry.combined.indexOf(term)!==-1;}))return;
      var aliasExact=entry.aliases.some(function(alias){return alias===query;});
      var score=entry.title===query?1000:aliasExact?1100:entry.kind===query?900:entry.title.indexOf(query)===0?800:entry.title.indexOf(query)>=0?650:0;
      if(!score&&terms.every(function(term){return entry.titleWords.some(function(word){return word.indexOf(term)===0;});}))score=550;
      if(!score&&entry.aliasText.indexOf(query)>=0)score=500;
      if(!score&&entry.slug.indexOf(query)>=0)score=450;
      if(!score&&entry.kind===query)score=350;
      if(!score)score=entry.body.indexOf(query)>=0?200:100;
      hits.push({key:entry.key,score:score});
    });
    hits.sort(function(a,b){return b.score-a.score||(A[a.key].t||'').localeCompare(A[b.key].t||'');});
    return hits.map(function(hit){return hit.key;});
  }
  function quoteSearch(q){
    var query=searchWords(q);if(!query)return [];
    var quoteRequest=/\b(?:quotes?|monologues?)\b/.test(query),person=query.replace(/\b(?:quotes?|monologues?|by|from|the|of)\b/g,' ').replace(/\s+/g,' ').trim(),results=[];
    if(quoteRequest && (person==='fang yuan'||person==='gu yue fang yuan'))results.push({slug:'quotes-volume-1-fang-yuan/',title:'Gu Yue Fang Yuan’s monologues',kind:'Quote collection · Volume 1'});
    QUOTE_HOUSE.forEach(function(quote){var text=searchWords(quote.text),speaker=searchWords(quoteSpeaker(quote)),phrase=query.length>=3&&text.indexOf(query)>=0,bySpeaker=quoteRequest&&person.length>=3&&speaker===person;if(!phrase&&!bySpeaker)return;results.push({slug:'quotes-volume-1-'+quote.group+'/#'+quoteId(quote),path:'/reader/chapter-'+quote.chapter+'/#passage-'+quote.paragraph,title:quote.text.replace(/\s+/g,' '),kind:quoteSpeaker(quote)+' · '+quote.kind+' · Chapter '+quote.chapter});});
    return results;
  }
  function searchRecords(q){
    if(!q) return [];
    var quoteHits=quoteSearch(q);
    var entries=findHits(q).map(function(k){var record=A[k],art=k.indexOf('gallery-file-')===0&&window.GZR_GALLERY&&window.GZR_GALLERY.files.find(function(f){return 'gallery-file-'+f.id===k;}),text=bodyText(k),at=text.toLocaleLowerCase().indexOf(q.toLocaleLowerCase()),snippet=at<0?'':(at>45?'…':'')+text.slice(Math.max(0,at-45),at+q.length+95).trim()+(at+q.length+95<text.length?'…':'');return {slug:k,title:displayTitle(k,record.t),image:art?art.thumbnail:record.img,mature:!!(art&&art.mature),kind:art?(art.mature?'NSFW artwork':'Artwork'):(k.indexOf('gallery-')===0?'Gallery':(record.k||'')),snippet:snippet};});
    var media=(window.GZR_MEDIA_SEARCH?window.GZR_MEDIA_SEARCH(q):[]);
    var exact=entries.length&&searchWords(entries[0].title)===searchWords(q);
    var seen=Object.create(null);return (exact?entries.concat(quoteHits,media):quoteHits.concat(entries,media)).filter(function(r){if(seen[r.slug])return false;seen[r.slug]=true;return true;});
  }
  function renderHits(q,limit){
    var hits=searchRecords(q);limit=limit||20;
    function marked(t){if(!q)return esc(t);var i=t.toLowerCase().indexOf(q);return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length));}
    sug.innerHTML=(hits.length?hits.slice(0,limit).map(function(r){return '<button data-slug="'+esc(r.slug)+'"'+(r.path?' data-url="'+esc(r.path)+'"':'')+(r.find?' data-find="'+esc(r.find)+'"':'')+'><span class="s-thumb'+(r.image?'':' empty')+'">'+(r.image?'<img src="'+esc(r.image)+'" alt="">':'◇')+(r.mature?'<b class="s-nsfw">NSFW</b>':'')+'</span><span class="s-txt"><span class="s-title">'+marked(r.title)+'</span><span class="s-kind">'+esc(r.kind)+'</span>'+(r.snippet?'<span class="s-snippet">'+esc(r.snippet)+'</span>':'')+'</span></button>';}).join('')+(hits.length>limit?'<button class="search-more" type="button" data-search-more="'+(limit+20)+'" aria-label="Load 20 more search results, '+(hits.length-limit)+' remaining">Load 20 more results · '+(hits.length-limit)+' remaining</button>':''):'<div class="s-empty">No entries match “'+esc(q)+'”.</div>');
    sug.style.display='block';
  }
  input.addEventListener('input', function(){
    var q = input.value.trim().toLowerCase();
    if(!q){searchEmpty();return;}
    renderHits(q);
    // Keep the encyclopedia search immediate; enrich it with artwork matches
    // only once the visitor is actively searching (and only for useful queries).
    if(!window.GZR_GALLERY&&window.loadGalleryData){window.loadGalleryData().then(function(){if(input.value.trim().toLowerCase()===q&&box.classList.contains('open'))renderHits(q);},function(){});}
  });
  input.addEventListener('keydown', function(e){
    if(e.key!=='Enter') return;
    e.preventDefault();
    var q = input.value.trim().toLowerCase();
    if(!q) return;
    var firstRecord=searchRecords(q)[0], first=firstRecord&&firstRecord.slug;
    if(first){ if(firstRecord.path){window.location.href=firstRecord.path;return;} goTo('/wiki/'+first+(firstRecord.find?'#find='+encodeURIComponent(firstRecord.find):'')); sug.style.display='none'; box.classList.remove('open'); document.body.classList.remove('search-active'); input.value=''; }
    else { renderHits(q); }
  });
  sug.addEventListener('click', function(e){
    var more=e.target.closest('button[data-search-more]');if(more){e.stopPropagation();var previous=Number(more.dataset.searchMore)-20;renderHits(input.value.trim().toLowerCase(),Number(more.dataset.searchMore));var next=sug.querySelectorAll('button[data-slug]')[previous];if(next)next.focus();return;}
    var b = e.target.closest('button[data-slug]'); if(!b) return;
    if(b.dataset.url){window.location.href=b.dataset.url;}else goTo('/wiki/'+b.getAttribute('data-slug')+(b.dataset.find?'#find='+encodeURIComponent(b.dataset.find):''));
    sug.style.display='none'; box.classList.remove('open'); document.body.classList.remove('search-active'); input.value='';
  });

  /* sticky bar: once the article heading scrolls away, the top bar shows the page title (Gateway-style) */
  (function(){
    var bar=document.getElementById('wiki-topbar'), tt=document.getElementById('wiki-topbar-title');
    if(!bar||!tt) return;
    function update(){
      var h=wikiView.querySelector('h1, h2'), show=false, txt='';
      if(!wikiView.hidden && h){ txt=h.textContent.trim(); var r=h.getBoundingClientRect(); show = r.bottom < 56 && window.scrollY > 0; }
      bar.classList.toggle('has-title', show);
      if(tt.textContent!==txt) tt.textContent=txt;
    }
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('route', function(){ setTimeout(update,0); });
    update();
  })();

  /* ---- seal: hover swaps to home (CSS); click scrolls top ---- */
  var seal=document.getElementById('seal-btn');
  if(seal) seal.addEventListener('click', function(){
    /* tap: flash the home icon for a few seconds, then return to the 蛊 seal */
    seal.classList.add('tap-home');
    clearTimeout(seal._tapT); seal._tapT=setTimeout(function(){ seal.classList.remove('tap-home'); }, 2600);
    goTo('#main');
  });

  /* ---- drawer (right side) ---- */
  var drawer=document.getElementById('drawer');
  var menuBtn=document.getElementById('rail-menu');
  function setDrawer(open){ drawer.classList.toggle('open', open); if(menuBtn) menuBtn.setAttribute('aria-expanded', String(open)); }
  if(menuBtn) menuBtn.addEventListener('click', function(){ setDrawer(!drawer.classList.contains('open')); });
  var dclose=document.getElementById('drawer-close');
  if(dclose) dclose.addEventListener('click', function(){ setDrawer(false); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') setDrawer(false); });
  drawer.addEventListener('click', function(e){ if(e.target.closest('a')) setDrawer(false); });
  var drand=document.getElementById('drawer-random');
  if(drand) drand.addEventListener('click', function(e){
    e.preventDefault();
    var keys=Object.keys(A);
    goTo('/wiki/'+keys[Math.floor(Math.random()*keys.length)]);
  });
  /* Count published encyclopedia article records, not every route (gallery
     files, indexes, categories and the Featured quotes portal also live in A).
     Typeset chapter guides are article pages and remain included; the Chapters
     counter below is their separately labelled subset. Posts have their own
     published-data source and are excluded from Articles. */
  var publishedArticleCount=Object.keys(A).filter(function(slug){
    var page=A[slug];
    return page && page.k!=='Index' && page.k!=='Category' && page.k!=='Post' && page.k!=='Portal';
  }).length;
  var publishedPostCount=Array.isArray(window.OMNIARCH_NEWS) ? window.OMNIARCH_NEWS.length : 0;
  var sp=document.getElementById('stat-pages'); if(sp) sp.textContent=fmt(publishedArticleCount);
  var spos=document.getElementById('stat-posts'); if(spos) spos.textContent=fmt(publishedPostCount);
  function updateImageCount(){var si=document.getElementById('stat-imgs');if(si&&window.GZR_GALLERY&&Array.isArray(window.GZR_GALLERY.files))si.textContent=fmt(window.GZR_GALLERY.files.length);}
  updateImageCount();if(window.addEventListener)window.addEventListener('gallerydataready',updateImageCount);
  var sc=document.getElementById('stat-ch'); if(sc) sc.textContent=fmt(S.chapters.length);
  var spar=document.getElementById('stat-par'); if(spar) spar.textContent=S.parables;

  var newsHome=document.getElementById('home-news-feed'); if(newsHome) newsHome.innerHTML=renderHomeNewsHTML();
  var donghuaHome=document.getElementById('donghua-carousel'); if(donghuaHome) donghuaHome.innerHTML=renderDonghuaCarouselHTML();

  /* ---- live date ---- */
  (function(){
    var months=['January','February','March','April','May','June','July','August','September','October','November','December'];
    var short=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var nowD=new Date();
    var h=document.getElementById('today-heading');
    if(h)h.textContent=nowD.getDate()+' '+months[nowD.getMonth()];
    for(var o=-2;o<=2;o++){
      var el=document.getElementById(o===0?'d0':'d'+o);
      if(!el)continue;
      var t=new Date(nowD);t.setDate(nowD.getDate()+o);
      el.textContent=t.getDate()+' '+short[t.getMonth()];
    }
  })();
})();

/* inner-page topbar: reuse the masthead wordmark; Enter jumps to the main search */
(function(){
  var logo=document.getElementById('wiki-topbar-logo'), src=document.querySelector('.tg-mainpage-header .wordmark-img');
  if(logo){ document.querySelectorAll('.tg-mainpage-header .wordmark-img').forEach(function(s){ var im=s.cloneNode(true); im.className='wiki-topbar-img '+(s.classList.contains('logo-dark')?'logo-dark':'logo-light'); logo.appendChild(im); }); }
  var f=document.getElementById('wiki-topbar-search'), wi=document.getElementById('wiki-topbar-input');
  if(f&&wi) f.addEventListener('submit',function(e){
    e.preventDefault(); var v=wi.value.trim(); goTo('#main');
    var mi=document.getElementById('search-input'), trig=document.getElementById('search-trigger');
    setTimeout(function(){ if(mi){ mi.value=v; mi.dispatchEvent(new Event('input')); mi.focus(); } if(trig&&!document.getElementById('search-box').classList.contains('open')) trig.click(); },60);
  });
})();

/* masthead: span from the left rail to the right edge of the window, at any width */
(function(){
  function fit(){
    var h=document.querySelector('.tg-mainpage-header');
    if(!h) return;
    var rail=document.querySelector('.rail'), rr=rail?rail.getBoundingClientRect():null, railW=(rr&&rr.width<document.documentElement.clientWidth/2)?rr.right:0;
    h.style.position='relative'; h.style.marginLeft='0'; h.style.marginRight='0'; h.style.maxWidth='none';
    h.style.width=(document.documentElement.clientWidth-railW)+'px'; h.style.left='0px';
    var cur=h.getBoundingClientRect().left;
    h.style.left=(railW-cur)+'px';
  }
  addEventListener('resize',fit); addEventListener('load',fit); fit();
})();

/* tab rail arrows: scroll the category tab strip; arrows dim at either end */
function updTabArrows(){
  document.querySelectorAll('.tabs-wrap').forEach(function(w){
    var strip=w.querySelector('.portal-tabs'); if(!strip) return;
    var max=strip.scrollWidth-strip.clientWidth;
    var l=w.querySelector('.tab-arrow[data-dir="-1"]'), r=w.querySelector('.tab-arrow[data-dir="1"]');
    if(l) l.disabled = strip.scrollLeft<=2;
    if(r) r.disabled = strip.scrollLeft>=max-2;
    var slider=w.querySelector('.tab-scrollbar'); if(slider){slider.disabled=max<=1; slider.value=max>0?Math.round(strip.scrollLeft/max*1000):0;}
  });
}
document.addEventListener('scroll', function(e){ if(e.target && e.target.classList && e.target.classList.contains('portal-tabs')) updTabArrows(); }, true);
document.addEventListener('input',function(e){if(!e.target.matches('.tab-scrollbar'))return;var strip=e.target.parentNode.querySelector('.portal-tabs');if(!strip)return;strip.setAttribute('data-user','1');strip.scrollTo({left:(strip.scrollWidth-strip.clientWidth)*Number(e.target.value)/1000,behavior:'instant'});});
window.addEventListener('resize', updTabArrows);
window.addEventListener('route', function(){ setTimeout(updTabArrows, 60); });
document.addEventListener('click', function(e){
  var b=e.target.closest && e.target.closest('.tab-arrow'); if(!b) return;
  var strip=b.parentNode.querySelector('.portal-tabs'); if(strip){
    var dir=parseInt(b.getAttribute('data-dir'),10);
    strip.setAttribute('data-user','1');
    /* one category per tap: the row moves by exactly one category's width in the tapped direction */
    var sr=strip.getBoundingClientRect(), tabs=Array.prototype.slice.call(strip.querySelectorAll('a'));
    var gap=parseFloat(getComputedStyle(strip).columnGap)||0, first=-1;
    for(var i=0;i<tabs.length;i++){ var r=tabs[i].getBoundingClientRect(); if(r.left>=sr.left-1 && r.right<=sr.right+1){ first=i; break; } }
    var step=0;
    if(dir>0){ var t=tabs[first>=0?first:0]; if(t) step=t.getBoundingClientRect().width+gap; }
    else { var pv=tabs[(first>0?first:1)-1]; if(pv) step=-(pv.getBoundingClientRect().width+gap); }
    if(step) strip.scrollTo({left: Math.max(0,Math.min(strip.scrollLeft+step, strip.scrollWidth-strip.clientWidth)), behavior:'smooth'});
  }
  setTimeout(updTabArrows, 350);
});

/* Mobile/desktop menu: all 12 categories, a blurred backdrop behind the open menu, and labelled header figures */
(function(){
  var d=document.getElementById('drawer'); if(!d) return;
  var P=[['chapters','Volumes & Chapters'],['characters','Characters'],['gu','Gu Worms'],['cultivation','Cultivation System'],['the-legends-of-ren-zu','The Legends of Ren Zu'],['locations','Locations & World'],['clans','Clans & Sects'],['timeline','Timeline & History'],['gallery','Gallery'],['glossary','Glossary'],['adaptations','Adaptations & Media'],['community','Community Hub']];
  var cols=d.querySelectorAll('.drawer-cols > div');
  if(cols[1]) cols[1].innerHTML='<h4>Categories</h4>'+P.map(function(t){return '<a href="/wiki/'+t[0]+'">'+t[1]+'</a>';}).join('');
  d.querySelectorAll('.drawer-stats span[title]').forEach(function(sp){
    if(sp.querySelector('.stat-l')) return;
    var l=document.createElement('small'); l.className='stat-l'; l.textContent=sp.getAttribute('title'); sp.appendChild(l);
  });
  var scrim=document.createElement('div'); scrim.className='menu-scrim'; scrim.setAttribute('aria-hidden','true');
  document.body.appendChild(scrim);
  scrim.addEventListener('click', function(){ var c=document.getElementById('drawer-close'); if(c) c.click(); });
  new MutationObserver(function(){ document.body.classList.toggle('menu-open', d.classList.contains('open')); })
    .observe(d,{attributes:true,attributeFilter:['class']});
})();

/* Category rail: on every page the current category is brought to the middle of the rail (clamped at the two ends).
   Arrows still move the rail manually. */
(function(){
  function place(strip){
    var a=strip.querySelector('a.on'); if(!a) return;
    var sr=strip.getBoundingClientRect(), ar=a.getBoundingClientRect();
    var target=strip.scrollLeft+(ar.left-sr.left)-(strip.clientWidth-ar.width)/2;
    strip.scrollTo({left:Math.max(0,Math.min(target, strip.scrollWidth-strip.clientWidth)), behavior:'instant'});
  }
  function ensure(strip,tries){
    if(strip.clientWidth===0 && tries<60){ setTimeout(function(){ ensure(strip,tries+1); },80); return; }
    place(strip);
  }
  function scan(root){
    var list=(root.matches && root.matches('.tabs-wrap .portal-tabs')) ? [root] : Array.prototype.slice.call(root.querySelectorAll ? root.querySelectorAll('.tabs-wrap .portal-tabs') : []);
    list.forEach(function(strip){
      if(strip.getAttribute('data-centred')) return;
      strip.setAttribute('data-centred','1');
      ensure(strip,0);
      [350,1000,2000].forEach(function(t){ setTimeout(function(){ if(strip.isConnected && strip.clientWidth && !strip.getAttribute('data-user')) place(strip); }, t); });
    });
  }
  new MutationObserver(function(muts){
    muts.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1) scan(n); }); });
  }).observe(document.body,{childList:true,subtree:true});
  scan(document);
})();
/* once the reader touches the rail themselves, the automatic centring stops for that rail */
document.addEventListener('touchstart', function(e){ var st=e.target.closest && e.target.closest('.tabs-wrap'); if(st){ var p=st.querySelector('.portal-tabs'); if(p) p.setAttribute('data-user','1'); } }, {passive:true});
document.addEventListener('wheel', function(e){ var st=e.target.closest && e.target.closest('.tabs-wrap'); if(st){ var p=st.querySelector('.portal-tabs'); if(p) p.setAttribute('data-user','1'); } }, {passive:true});

