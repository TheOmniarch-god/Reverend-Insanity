'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const app=fs.readFileSync('js/app.js','utf8'),m=app.match(/function authorArchiveHTML\(writingId\)\{\s*var entries=(\[[\s\S]*?\]);/);assert(m);
const archive=vm.runInNewContext(m[1]),ctx={window:{}};vm.runInNewContext(fs.readFileSync('reader/author-notes.js','utf8'),ctx);
for(const note of ctx.window.READER_AUTHOR_NOTES){const original=archive.find(e=>e.chapter===note.chapter);assert(original);assert.equal(note.quote,original.quote);assert.equal(note.note,original.note);}
assert.deepEqual(Array.from(ctx.window.READER_AUTHOR_NOTES,n=>n.chapter),[1,2,6,10,18,28,34,35,48,51,52,53,59,67]);
assert(archive.find(e=>e.chapter===6).quote.includes('A few more clicks are always helpful'));assert(!archive.find(e=>e.chapter===6).quote.includes('[words missing]'));assert(archive.find(e=>e.chapter===2).quote.includes('two chapters a day'));assert(archive.find(e=>e.chapter===10).quote.includes('clicks, favourites and recommendation tickets'));assert(archive.find(e=>e.chapter===10).note.includes('q62552217'));assert.equal((archive.find(e=>e.chapter===35).quote.match(/PS:/g)||[]).length,2);assert(archive.find(e=>e.chapter===67).quote.includes('story of Ren Zu'));assert(archive.find(e=>e.chapter===18).quote.includes('bear witness to one another'));
assert(app.includes('writingTexts='));assert(app.includes("slug==='authors-archive'"));
console.log('PASS: reader postscripts match archive, edition gaps and direct links');
