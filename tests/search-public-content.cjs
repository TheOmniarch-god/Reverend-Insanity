'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync('index.html','utf8'),dom=new JSDOM(html,{url:'https://example.test/',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window;
w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});w.scrollTo=()=>{};
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/src=/.test(m[1])&&!/application\/ld\+json/.test(m[1])&&/\S/.test(m[2]))w.eval(m[2]);
for(const f of ['js/pending-queue.js','js/gallery-identity.js','js/gallery-data.js','js/gallery.js','js/news-data.js','js/app.js'])w.eval(fs.readFileSync(f,'utf8'));
const d=w.document,input=d.querySelector('#search-input'),results=d.querySelector('#search-suggest');
function search(q){input.value=q;input.dispatchEvent(new w.Event('input',{bubbles:true}));}
function reveal(slug){let hit;for(let i=0;i<500;i++){hit=results.querySelector('button[data-slug="'+slug+'"]');if(hit)return hit;const more=results.querySelector('[data-search-more]');if(!more)break;more.click();}return null;}
search('Reverend Insanity');let work=results.querySelector('button[data-slug="reverend-insanity"]');assert(work,'the novel appears in search by its popular English title');assert.equal(work.querySelector('.s-kind').textContent,'Work');assert.equal(results.querySelector('button[data-slug]'),work,'the exact work alias ranks the novel first');
search('heaven');let community=reveal('community-readers-discord');assert(community&&/community\s+Heaven\s+Join/.test(community.querySelector('.s-snippet')?.textContent||''),'Heaven community snippet preserves word boundaries around link text');let post=reveal('articles-the-vote-that-wasnt-about-the-book');assert(post,'heaven finds the full post, even beyond the initial results');assert(post.textContent.toLowerCase().includes('heaven'),'matching text or title is displayed');
search('fulfill a dream of storming the heavens');post=reveal('articles-the-vote-that-wasnt-about-the-book');assert(post&&post.textContent.includes('storming the heavens'),'post body is searchable with a matching excerpt');
search('Da Li Zhen Wu’s name in this context');assert(reveal('author-writing-2060'),'compiler notes are searchable');
search('Blocking storage may prevent these features');assert(reveal('privacy'),'full information pages are searchable');
search('I will personally manage the groups');assert(reveal('authors-archive'),'public postscripts are searchable');
const secret=d.createElement('textarea');secret.value='privateuniqueexamplephrase';d.body.appendChild(secret);search('privateuniqueexamplephrase');assert.equal(results.querySelectorAll('button[data-slug]').length,0,'private draft input is not indexed');
dom.window.close();console.log('PASS: full public posts, archive notes and information pages are searchable beyond the first batch');
