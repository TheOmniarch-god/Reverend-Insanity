const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const html = fs.readFileSync('reader/index.html', 'utf8');
const data = fs.readFileSync('reader/chapters.js', 'utf8');
const prefaceData = fs.readFileSync('reader/preface.js', 'utf8');
const script = fs.readFileSync('reader/reader.js', 'utf8');
const notes = fs.readFileSync('reader/author-notes.js', 'utf8');
function open(query, saved){
  const dom = new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/'+query,runScripts:'outside-only'});
  const w=dom.window;
  if(saved)w.localStorage.setItem('gzr-reading-room-settings',JSON.stringify(saved));
  w.eval(data);w.eval(prefaceData);w.eval(notes);w.eval(script);
  return w;
}
const library=open('');
assert.equal(library.document.getElementById('reader-library').hidden,false,'reader root opens the volume library');
assert.equal(library.document.getElementById('reader-comments').dataset.wikiSlug,'');
assert(library.document.querySelector('#reader-share[aria-label="Share this Reader page"]'),'reader library has an accessible share control');
let readerSharePayload=null;
Object.defineProperty(library.navigator,'share',{value:payload=>{readerSharePayload=payload;return Promise.resolve();}});
library.document.getElementById('reader-share').click();
assert.equal(readerSharePayload.url,'https://reverendinsanity.com.ng/reader/','reader share sends the canonical library URL');
assert.equal(readerSharePayload.title,'Reader · Gu Zhen Ren Encyclopaedia');
assert(open('chapter-12/').document.querySelector('#reader-share'),'chapter pages keep the share control');
assert(open('preface/').document.querySelector('#reader-share'),'preface keeps the share control');
assert.equal(open('chapter-12/').document.getElementById('reader-comments').dataset.wikiSlug,'chapter-12');
assert.equal(open('preface/').document.getElementById('reader-comments').dataset.wikiSlug,'authors-preface');
assert(library.document.querySelector('.book-cover img[src="/assets/inline/ri-cover.jpg"]'),'reader presents book cover');
assert.equal(library.document.getElementById('book-title').textContent.replace(/\s+/g,' ').trim(), 'Gu Zhen Ren');
assert.equal(library.document.querySelector('.opening-chinese').textContent.trim(),'蛊真人','the Reader presents Gu Zhen Ren as its title');
assert(!library.document.querySelector('.opening-edition'),'the book entrance avoids an oversized author-byline frame');
assert(!library.document.querySelector('.cover-overline, .cover-caption'),'the cover has no redundant decorative labels');
assert(!library.document.querySelector('.book-name-note'),'local synopsis commentary is replaced by the complete source-site synopsis');
assert(!library.document.querySelector('.book-introduction').textContent.includes('/ 01'), 'intro labels are not numbered as volumes');
assert.equal(library.document.querySelector('.book-introduction h2').textContent,'Synopsis');
assert(library.document.querySelector('.volume-feature-copy').textContent.includes('On Green Thatch Mountain'),'the Reader intro follows the updated live translation');
const synopsisSection=library.document.querySelector('.synopsis-section');
assert.equal(synopsisSection.dataset.sourceRevision,'e7d487ad588478403cd99f7bae7d10ebadf7a880','the full synopsis is pinned to the current source-site revision');
const synopsis=library.document.querySelector('.book-synopsis');
assert.deepEqual(Array.from(synopsis.children).slice(0,7).map(p=>p.textContent),[
  'Man is the spirit of all living beings; Gu are the true essence of heaven and earth.',
  'Three views warped; the demon lord is reborn.',
  'An old dream of yesteryear, a new work bearing the same name.',
  'This is the story of a transmigrator continuously reborn through time.',
  'A bizarre world of nurturing, refining, and using Gu.',
  'And a peerless great demon who roams freely as he pleases!',
  'Spring Autumn Cicada, Moonlight Gu, Liquor Worm, One Qi Golden Light Worm, Black Hair Gu, Hope Gu...'
]);
assert.equal(synopsis.querySelector('blockquote').textContent,'Say not that mighty mountains stand unyielding as iron;Today, I stride forward and cross them anew.Facing peril, I fashion my body from the essence of Heaven and Earth;My heart, as ever, gazes at the Heavens.','the entire source-site poem is copied without trailing page content');
assert.equal(library.document.querySelector('.book-source-status').innerHTML,'Re-translation in progress · 17 / 2,334 typeset<br>Original: hiatus since 2019','source progress notes are kept in sync with the synopsis');
library.document.getElementById('settings-toggle').click();
assert.equal(library.document.getElementById('reader-settings').hidden,false,'settings are available at the reader entrance');
library.document.querySelector('[data-theme="night"]').click();
assert.equal(library.document.documentElement.dataset.readerTheme,'night');
library.document.getElementById('settings-close').click();
const siteDark=new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/',runScripts:'outside-only'});
siteDark.window.localStorage.setItem('omniarch-prefs',JSON.stringify({color:'dark'}));
siteDark.window.eval(data);siteDark.window.eval(prefaceData);siteDark.window.eval(script);
assert.equal(siteDark.window.document.documentElement.dataset.readerTheme,'night','reader inherits site dark mode when no reader choice exists');
// Regression: a reader theme saved only because it was the ambient default on a
// past (light-mode) visit must not strand later dark-mode visits on the red
// "paper" accent. Only an explicit in-panel pick should stick across visits.
const staleLight=new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/',runScripts:'outside-only'});
staleLight.window.localStorage.setItem('omniarch-prefs',JSON.stringify({color:'dark'}));
staleLight.window.localStorage.setItem('gzr-reading-room-settings',JSON.stringify({theme:'paper'}));
staleLight.window.eval(data);staleLight.window.eval(prefaceData);staleLight.window.eval(script);
assert.equal(staleLight.window.document.documentElement.dataset.readerTheme,'night','a non-explicit stored theme keeps following the site into dark mode');
const explicitLight=new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/',runScripts:'outside-only'});
explicitLight.window.localStorage.setItem('omniarch-prefs',JSON.stringify({color:'dark'}));
explicitLight.window.localStorage.setItem('gzr-reading-room-settings',JSON.stringify({theme:'paper',themeExplicit:true}));
explicitLight.window.eval(data);explicitLight.window.eval(prefaceData);explicitLight.window.eval(script);
assert.equal(explicitLight.window.document.documentElement.dataset.readerTheme,'paper','an explicit reader theme choice overrides site dark mode');
assert(library.document.querySelector('.book-introduction').textContent.includes('English translation by The Omniarch'),'translation credit is present');
assert.equal(library.document.getElementById('chapter-layout').hidden,true,'chapter prose is not shown in the library');
assert.equal(library.document.querySelectorAll('.library-chapter').length,17,'library lists all imported chapters');
assert.equal(library.document.querySelector('.library-chapter').getAttribute('href'),'/reader/chapter-1/');
library.document.getElementById('show-guide').click();
assert.equal(library.document.getElementById('library-guide').hidden,false);
assert.equal(library.document.getElementById('library-chapters').hidden,true);
assert.equal(library.document.getElementById('show-guide').getAttribute('aria-pressed'),'true');
library.document.getElementById('show-chapters').click();
assert.equal(library.document.getElementById('library-chapters').hidden,false);
const resumeDom=new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/',runScripts:'outside-only'});
resumeDom.window.localStorage.setItem('gzr-reading-room-progress',JSON.stringify({chapter:7,percent:45}));
resumeDom.window.eval(data);resumeDom.window.eval(prefaceData);resumeDom.window.eval(script);
assert.equal(resumeDom.window.document.getElementById('library-resume').getAttribute('href'),'/reader/chapter-7/');
assert.deepEqual(JSON.parse(resumeDom.window.localStorage.getItem('gzr-reading-room-progress')),{chapter:7,percent:45},'visiting library does not overwrite reading progress');
assert.deepEqual(Array.from(library.document.querySelectorAll('.book-introduction a')).map(a=>a.getAttribute('href')), ['/reader/preface/'], 'only the preface is linked before Volume I');
assert.equal(library.document.querySelectorAll('#library-chapters a[href="/reader/chapter-1/"]').length,1,'chapter one has one link in the chapter list');
assert.equal(library.document.querySelectorAll('#reader-library a[href="/reader/preface/"]').length,1,'preface is not repeated');
library.document.getElementById('show-guide').click();
library.document.getElementById('volume-read').click();
assert.equal(library.document.getElementById('library-chapters').hidden,false,'volume reading link opens the chapter list from the guide tab');
const preface=open('preface/');
assert.equal(preface.document.getElementById('reader-library').hidden,true);
assert.equal(preface.document.getElementById('chapter-layout').hidden,false);
assert.equal(preface.document.getElementById('bar-chapter').textContent,'AUTHOR’S PREFACE');
assert.equal(preface.document.querySelector('.hero-overline').textContent,'GU ZHEN REN','the preface hero identifies the work without a volume splash label');
assert(preface.document.body.classList.contains('is-preface'),'the preface uses its own visual identity');
assert.match(fs.readFileSync('reader/reader.css','utf8'),/body\.is-preface \.reader-hero-art,body\.is-preface \.reader-hero::after/,'the preface hero is editorial rather than the chapter artwork splash');
assert.equal(preface.document.querySelectorAll('#chapter-prose p').length,52);
assert(preface.document.querySelector('#chapter-prose').textContent.startsWith('In the past few months'));
assert.equal(preface.document.getElementById('next-chapter').getAttribute('href'),'/reader/chapter-1/');
assert.equal(preface.document.getElementById('previous-chapter').getAttribute('href'),'/reader/');
assert.equal(preface.document.getElementById('source-chapter').getAttribute('href'),'https://ri.theomniarch.com.ng/preface');
assert.equal(preface.document.getElementById('wiki-guide').getAttribute('href'),'/wiki/authors-preface/');
assert.equal(preface.document.querySelector('#chapter-rail a[aria-current="page"]').getAttribute('href'),'/reader/preface/');
const prefaceResume=new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/',runScripts:'outside-only'});
prefaceResume.window.localStorage.setItem('gzr-reading-room-progress',JSON.stringify({chapter:'preface',percent:45}));
prefaceResume.window.eval(data);prefaceResume.window.eval(prefaceData);prefaceResume.window.eval(script);
assert.equal(prefaceResume.window.document.getElementById('library-resume').getAttribute('href'),'/reader/preface/');
const exact=open('chapter-1/#passage-9');
assert.equal(exact.document.querySelector('#chapter-prose p#passage-9').classList.contains('linked-passage'),true,'direct passage links highlight the exact paragraph');
assert.equal(exact.document.querySelector('#chapter-prose p#passage-1').id,'passage-1');
const w=open('?chapter=1');
assert.equal(w.READER_DATA.chapters.length,17);
assert.equal(w.READER_DATA.chapters[15].sourceRevision,'e7d487ad588478403cd99f7bae7d10ebadf7a880','Chapter 16 records the source revision used for this reader build');
assert.equal(w.READER_DATA.chapters[15].sourceBlob,'b8a007ba28d2b01ccc3b0c6df048a8201fb764ac','Chapter 16 records the exact source file blob');
assert.equal(w.READER_DATA.chapters[16].sourceRevision,'e7d487ad588478403cd99f7bae7d10ebadf7a880','Chapter 17 records the source revision used for this reader build');
assert.equal(w.READER_DATA.chapters[16].sourceBlob,'ff0f29af9a2148c40e1157ec2ceefa475c5a501b','Chapter 17 records the exact source file blob');
assert.match(w.READER_DATA.chapters[0].paragraphs[21].html,/Green Thatch Mountain/,'Chapter 1 reflects the source title update');
assert.equal(w.READER_DATA.chapters[6].title,'Gu Masters Have Nine Revolutions; Flower-Wine Monk Leaves His Trove Behind','Chapter 7 follows the revised source title');
assert.equal(w.document.querySelector('.hero-caption'),null,'chapter headings do not add an invented tagline');
for (let n=1;n<=17;n++){
  const chapter=open('chapter-'+n+'/');
  assert.equal(chapter.document.getElementById('chapter-layout').hidden,false);
  assert.equal(chapter.document.getElementById('wiki-guide').getAttribute('href'),'/wiki/chapter-'+n+'/');
  assert.equal(chapter.document.getElementById('source-chapter').getAttribute('href'),'https://ri.theomniarch.com.ng/chapter-'+n);
  assert.equal(chapter.document.getElementById('chapter-title').textContent,chapter.READER_DATA.chapters[n-1].title);
}

assert.deepEqual(Array.from(w.READER_DATA.chapters,c=>c.paragraphs.length),[53,36,28,30,31,51,56,46,76,30,40,54,42,40,41,32,40]);
assert.equal(w.document.querySelectorAll('#chapter-prose p').length,53);
assert(w.document.querySelector('#chapter-prose').textContent.startsWith('“Fang Yuan!'));
assert(w.document.querySelector('#chapter-prose em'),'emphasis from the published text is preserved');
assert.equal(w.document.getElementById('next-chapter').getAttribute('href'),'/reader/chapter-2/');
assert.equal(w.document.getElementById('previous-chapter').getAttribute('href'),'/reader/preface/');
assert.equal(w.document.querySelectorAll('#chapter-rail .chapter-link').length,18,'chapter rail includes the preface and all 17 chapters');
w.document.getElementById('settings-toggle').click();
assert.equal(w.document.getElementById('reader-settings').hidden,false);
w.document.querySelector('[data-theme="night"]').click();
assert.equal(w.document.documentElement.dataset.readerTheme,'night');
assert.equal(JSON.parse(w.localStorage.getItem('gzr-reading-room-settings')).theme,'night');
w.document.querySelector('[data-font="sans"]').click();assert.equal(w.document.documentElement.dataset.readerFont,'sans');
w.document.getElementById('settings-reset').click();assert.equal(w.document.documentElement.dataset.readerTheme,'paper');
w.document.getElementById('settings-close').click();assert(w.document.getElementById('reader-settings').hidden);
const chapter15=open('chapter-15/');
assert.equal(chapter15.document.getElementById('next-chapter').getAttribute('href'),'/reader/chapter-16/','Chapter 15 links forward');
const chapter16=open('chapter-16/');
assert.equal(chapter16.document.getElementById('next-chapter').getAttribute('href'),'/reader/chapter-17/','Chapter 16 links forward to the newly imported chapter');
const last=open('?chapter=17',{theme:'night',themeExplicit:true,font:'serif',size:24,width:60,leading:2});
assert.equal(last.document.documentElement.dataset.readerTheme,'night');
assert.equal(last.document.getElementById('chapter-title').textContent,'First Refinement of the Liquor Worm');
assert(last.document.querySelector('#chapter-prose').textContent.startsWith('“With my Grade C aptitude'));
assert.equal(last.document.getElementById('next-chapter').getAttribute('aria-disabled'),'true');
assert.equal(last.document.getElementById('previous-chapter').getAttribute('href'),'/reader/chapter-16/');
assert.equal(last.document.getElementById('source-chapter').getAttribute('href'),'https://ri.theomniarch.com.ng/chapter-17');
assert.equal(last.document.getElementById('reader-comments').dataset.wikiSlug,'chapter-17','Chapter 17 mounts its own discussion thread');
assert.equal(last.document.querySelector('.rail-label span').textContent,'01–17','the chapter rail range includes Chapter 17');
assert.equal(open('?chapter=5').document.getElementById('chapter-number').textContent,'05','old query links remain valid');
assert.equal(open('?chapter=999').document.getElementById('chapter-number').textContent,'01');
console.log('PASS: seventeen sourced chapters, navigation, reader settings and fallback');

for(const n of [1,2,6,10]){const d=open('chapter-'+n+'/').document;assert.equal(d.getElementById('author-postscript').hidden,false);assert.equal(d.querySelector('#author-postscript a').getAttribute('href'),'/wiki/authors-archive/#chapter-'+n);assert(d.querySelector('#author-postscript').textContent.includes('Gu Zhen Ren'));const details=d.querySelector('#author-postscript details');assert(details&&!details.open);assert.match(details.querySelector('summary').textContent,/Show author’s postscript/);details.open=true;assert(details.open);}
assert(open('chapter-2/').document.getElementById('author-postscript').textContent.includes('subscription verification'));
assert(open('chapter-10/').document.getElementById('author-postscript').textContent.includes('Fensi789'));
assert.equal(open('chapter-13/').document.getElementById('author-postscript').hidden,true);
assert.equal(open('preface/').document.getElementById('author-postscript').hidden,true);
