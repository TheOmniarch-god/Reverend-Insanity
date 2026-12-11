'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const app=fs.readFileSync('js/app.js','utf8'),m=app.match(/function authorArchiveHTML\(\)\{\s*var entries=(\[[\s\S]*?\]);/);assert(m);
const archive=vm.runInNewContext(m[1]),ctx={window:{}};vm.runInNewContext(fs.readFileSync('reader/author-notes.js','utf8'),ctx);
for(const note of ctx.window.READER_AUTHOR_NOTES){const original=archive.find(e=>e.chapter===note.chapter);assert(original);assert.equal(note.quote,original.quote);assert.equal(note.note,original.note);}
assert.deepEqual(Array.from(ctx.window.READER_AUTHOR_NOTES,n=>n.chapter),[1,2,6,10]);
assert(app.includes('AI-assisted'));assert(app.includes('witness omits book titles'));assert(app.includes("slug==='authors-archive'"));
console.log('PASS: reader postscripts match archive, edition gaps and direct links');
