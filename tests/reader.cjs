const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const html = fs.readFileSync('reader/index.html', 'utf8');
const data = fs.readFileSync('reader/chapters.js', 'utf8');
const script = fs.readFileSync('reader/reader.js', 'utf8');
function open(query, saved){
  const dom = new JSDOM(html,{url:'https://www.reverendinsanity.com.ng/reader/'+query,runScripts:'outside-only'});
  const w=dom.window;
  if(saved)w.localStorage.setItem('gzr-reading-room-settings',JSON.stringify(saved));
  w.eval(data);w.eval(script);
  return w;
}
const w=open('?chapter=1');
assert.equal(w.READER_DATA.chapters.length,11);
assert.equal(w.document.querySelector('.hero-caption'),null,'chapter headings do not add an invented tagline');
for (let n=1;n<=11;n++){
  const chapter=open('chapter-'+n+'/');
  assert.equal(chapter.document.getElementById('wiki-guide').getAttribute('href'),'/wiki/chapter-'+n+'/');
  assert.equal(chapter.document.getElementById('source-chapter').getAttribute('href'),'https://ri.theomniarch.com.ng/chapter-'+n);
  assert.equal(chapter.document.getElementById('chapter-title').textContent,chapter.READER_DATA.chapters[n-1].title);
}

assert.deepEqual(Array.from(w.READER_DATA.chapters,c=>c.paragraphs.length),[53,36,28,30,31,51,56,46,76,31,42]);
assert.equal(w.document.querySelectorAll('#chapter-prose p').length,53);
assert(w.document.querySelector('#chapter-prose').textContent.startsWith('“Fang Yuan!'));
assert(w.document.querySelector('#chapter-prose em'),'emphasis from the published text is preserved');
assert.equal(w.document.getElementById('next-chapter').getAttribute('href'),'/reader/chapter-2/');
assert.equal(w.document.getElementById('previous-chapter').getAttribute('aria-disabled'),'true');
assert.equal(w.document.querySelectorAll('#chapter-rail .chapter-link').length,11);
w.document.getElementById('settings-toggle').click();
assert.equal(w.document.getElementById('reader-settings').hidden,false);
w.document.querySelector('[data-theme="night"]').click();
assert.equal(w.document.documentElement.dataset.readerTheme,'night');
assert.equal(JSON.parse(w.localStorage.getItem('gzr-reading-room-settings')).theme,'night');
w.document.querySelector('[data-font="sans"]').click();assert.equal(w.document.documentElement.dataset.readerFont,'sans');
w.document.getElementById('settings-reset').click();assert.equal(w.document.documentElement.dataset.readerTheme,'paper');
w.document.getElementById('settings-close').click();assert(w.document.getElementById('reader-settings').hidden);
const last=open('?chapter=11',{theme:'night',font:'serif',size:24,width:60,leading:2});
assert.equal(last.document.documentElement.dataset.readerTheme,'night');
assert.equal(last.document.getElementById('next-chapter').getAttribute('aria-disabled'),'true');
assert.equal(last.document.getElementById('previous-chapter').getAttribute('href'),'/reader/chapter-10/');
assert.equal(last.document.getElementById('source-chapter').getAttribute('href'),'https://ri.theomniarch.com.ng/chapter-11');
assert.equal(open('?chapter=5').document.getElementById('chapter-number').textContent,'05','old query links remain valid');
assert.equal(open('?chapter=999').document.getElementById('chapter-number').textContent,'01');
console.log('PASS: eleven sourced chapters, navigation, reader settings and fallback');
