'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const page=fs.readFileSync('dist/wiki/authors-preface/index.html','utf8');
const css=fs.readFileSync('css/main.css','utf8');
const readerCss=fs.readFileSync('reader/reader.css','utf8');
const app=fs.readFileSync('js/app.js','utf8');
assert.match(page,/<div class="wiki-view is-preface" id="wiki-view">/,'preface route gets its own page treatment before hydration');
for(const section of ['preface-intro','preface-map','preface-wish','preface-name','preface-warning','preface-caution','preface-next']){
  assert(page.includes(`id="${section}"`)||page.includes(`class="${section}"`),`static page includes ${section}`);
}
for(const href of ['/reader/preface/','/reader/chapter-1/','/wiki/volume-1/']) assert(page.includes(`href="${href}"`),`preface links to ${href}`);
for(const phrase of ['The dream before the story.','months of physical and mental strain','As the 2012 prophecy drew near','A villain without the usual escape hatch.','A name born before the novel.','Not a hero’s promise. A declaration.','If he was not walking towards success','The above is the preface to this book, and also a declaration.']) assert(page.includes(phrase),`static page includes ${phrase}`);
assert(page.includes('/assets/inline/tile-authors-preface.webp'),'uses the preface artwork already in the site');
assert(!page.includes('<aside class="infobox">'),'replaces the generic infobox layout');
assert(app.includes("wikiView.classList.toggle('is-preface',slug==='authors-preface'&&!talk)"),'client navigation scopes the custom design correctly');
assert(css.includes('.wiki-view.is-preface .wiki-hero'),'custom editorial hero styles exist');
assert(css.includes('@media(max-width:760px)'),'custom page has a compact mobile layout');
assert(readerCss.includes("tile-authors-preface.webp"),'the companion Reader uses the same art for its immersive Preface opener');
assert(readerCss.includes('body.is-preface .reader-hero{min-height:clamp(430px,66svh,680px)'),'the Reader Preface hero is chapter-scale too');
assert(readerCss.includes('body.is-preface .hero-rule{display:none}'),'the Preface hero has no meaningless glyph ornament');
console.log('PASS: preface and Reader share a bespoke, responsive editorial identity and preserve reader-order links');
