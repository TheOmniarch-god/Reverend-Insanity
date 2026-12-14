// NODE_PATH=/tmp/ri-info-test/node_modules node tests/information-pages.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8');
const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://www.reverendinsanity.com.ng/wiki/about/',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const file of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/app.js'])w.eval(fs.readFileSync(file,'utf8'));
function route(path){w.history.replaceState(null,'',path);w.dispatchEvent(new w.Event('route'));return w.document.querySelector('#wiki-article');}
let a=route('/wiki/about/');assert(a.textContent.includes('also known as Reverend Insanity Encyclopaedia'));assert(a.textContent.includes('The Omniarch Translations'));assert(a.textContent.includes('Skyfarrow and ChibiGeneral'));assert(a.querySelectorAll('.info-content section').length>=7);assert(a.querySelectorAll('.info-content section p').length>=12);
a=route('/wiki/privacy/');for(const t of ['IP address','reading progress','Google Fonts','TikTok','Discord','Reddit','Advertising'])assert(a.textContent.includes(t),t);assert(a.querySelectorAll('.info-toc a').length>=6);
a=route('/wiki/terms-of-service/');for(const t of ['Terms of Service','accounts','rights holders','Supabase','Privacy Policy'])assert(a.textContent.toLowerCase().includes(t.toLowerCase()),t);assert(a.querySelectorAll('.info-toc a').length>=5);
a=route('/wiki/community/');assert(a.textContent.includes('Websites & projects') && a.textContent.includes('Servers & groups') && a.textContent.includes('Creators'));assert(a.querySelector('a[href="https://www.youtube.com/@maxwellrak"]'));assert(a.querySelector('a[href="https://www.tiktok.com/@fiction0fixer3"]'));const tiles=[...a.querySelectorAll('.community-tile')];const heaven=tiles.findIndex(x=>x.textContent.includes('Heaven'));const land=tiles.findIndex(x=>x.textContent.includes('Immortal Gu Land'));assert(heaven<land);assert(tiles[heaven].textContent.includes('Join the Translation Team'));assert(tiles[land].textContent.includes('Skyfarrow & ChibiGeneral'));
console.log('Information pages and community cards passed');w.close();
