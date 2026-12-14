'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{JSDOM}=require('jsdom');
const context={window:{OMNIARCH_ARTICLES:{}}};vm.createContext(context);vm.runInContext(fs.readFileSync('js/gallery-data.js','utf8'),context);
const doc=slug=>new JSDOM(fs.readFileSync('dist/wiki/'+slug+'/index.html','utf8')).window.document;
const subject=doc('gallery-subject-chen-yi').querySelector('#wiki-article');assert(subject.textContent.includes('Chen Yi'));assert(subject.querySelector('a[href^="/wiki/gallery-file-"]'));
const f=context.window.GZR_GALLERY.files.find(f=>f.id==='art-0b7f1ed3bc97e481'),art=doc('gallery-file-'+f.id).querySelector('#wiki-article');assert(art.textContent.includes(f.title));assert(art.querySelector('img[src="'+f.image+'"]'));
for(const file of context.window.GZR_GALLERY.files.filter(f=>f.mature)){const html=doc('gallery-file-'+file.id).querySelector('#wiki-article');assert(!html.querySelector('img[src="'+file.image+'"]'),file.id+' full image must stay gated');assert(!html.querySelector('img[src="'+file.thumbnail+'"]'),file.id+' thumbnail must stay gated');}
console.log('PASS: crawlable gallery subjects and artwork details; mature gate retained');
