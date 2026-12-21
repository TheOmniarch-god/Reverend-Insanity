const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{OMNIARCH_ARTICLES:{}}};vm.runInNewContext(fs.readFileSync('js/news-data.js','utf8'),c);
const all=c.window.OMNIARCH_NEWS;
assert.deepEqual(Array.from(all,n=>n.slug).sort(),['articles-apology-eight-honours','articles-infinite-bloodcore-profile','articles-legendary-chair-guy','articles-march-2020-followup-qa-infinite-bloodcore','articles-march-2020-qa-full-transcript','articles-mythbusting-gu-zhen-ren-rumors','articles-ren-zu-last-two-children','articles-the-hiatus-letter','articles-the-perfect-revision-satire','articles-the-ten-year-author-qa','articles-the-vote-that-wasnt-about-the-book','articles-using-the-encyclopaedia']);
assert.equal(all.length,12,'all twelve published posts are present');
for(const n of all){assert(c.window.OMNIARCH_ARTICLES[n.slug],n.slug);assert(n.title && n.excerpt && n.body.length>=3,n.slug);if(n.slug!=='articles-using-the-encyclopaedia')assert(n.sources.length,n.slug+' has sources');if(n.cover)assert(fs.existsSync('.'+n.cover),n.slug+' 4K cover exists');if(n.coverThumb)assert(fs.existsSync('.'+n.coverThumb),n.slug+' card image exists');}

// Read the dimensions from the actual WebP container instead of trusting only
// metadata, so a mislabeled 2K export cannot pass the 4K asset regression.
function webpDimensions(file){
 const bytes=fs.readFileSync(file);
 assert.equal(bytes.toString('ascii',0,4),'RIFF',file+' is a RIFF image');
 assert.equal(bytes.toString('ascii',8,12),'WEBP',file+' is WebP');
 for(let offset=12;offset+8<=bytes.length;){
  const type=bytes.toString('ascii',offset,offset+4),length=bytes.readUInt32LE(offset+4),data=offset+8;
  if(type==='VP8X')return [bytes.readUIntLE(data+4,3)+1,bytes.readUIntLE(data+7,3)+1];
  if(type==='VP8 '){
   assert.deepEqual(Array.from(bytes.subarray(data+3,data+6)),[0x9d,0x01,0x2a],file+' has a valid VP8 frame header');
   return [bytes.readUInt16LE(data+6)&0x3fff,bytes.readUInt16LE(data+8)&0x3fff];
  }
  if(type==='VP8L'){
   assert.equal(bytes[data],0x2f,file+' has a valid VP8L signature');
   const b1=bytes[data+1],b2=bytes[data+2],b3=bytes[data+3],b4=bytes[data+4];
   return [((b2&0x3f)<<8|b1)+1,((b4&0x0f)<<10|b3<<2|b2>>6)+1];
  }
  offset=data+length+(length&1);
 }
 throw new Error(file+' has no supported WebP image chunk');
}
for(const n of all){
 if(n.slug==='articles-using-the-encyclopaedia'||!n.cover)continue;
 assert(n.cover.endsWith('-4k.webp'),n.slug+' uses its 4K WebP cover');
 assert(fs.statSync('.'+n.cover).size<5*1024*1024,n.slug+' 4K cover remains reasonably sized');
 assert(Array.isArray(n.coverDimensions)&&n.coverDimensions.length===2,n.slug+' declares 4K dimensions');
 const dimensions=webpDimensions('.'+n.cover);
 assert.deepEqual(dimensions,Array.from(n.coverDimensions),n.slug+' metadata matches its 4K image');
 assert.equal(Math.max(...dimensions),3840,n.slug+' has a 3840px 4K long edge');
 assert(n.coverThumb && n.coverThumb.endsWith('-2k.webp'),n.slug+' keeps a 2K card thumbnail');
 assert(fs.existsSync('.'+n.coverThumb),n.slug+' card thumbnail exists');
 assert(fs.statSync('.'+n.coverThumb).size<2*1024*1024,n.slug+' card thumbnail remains under 2 MB');
}
const chair=all.find(n=>n.slug==='articles-legendary-chair-guy');
assert.equal(chair.tags[0],'Fang Yuan Stolen Arts');assert(chair.body.join('').includes('Fang Yuan Stolen Arts'));assert(!chair.body.join('').includes('Stolen Clone Arts'));
assert.equal(chair.coverLayout,'square','the tall Chair Guy cover gets a screen-fitting frame');
assert.deepEqual(Array.from(chair.coverDimensions),[2310,3840],'the Chair Guy artwork keeps its portrait ratio');
assert(!c.window.OMNIARCH_ARTICLES['articles-fang-yuan-second-life'],'removed articles are not registered as routes');

// The homepage separately leads with the Guide and keeps its newest posts visible.
const bySlug=Object.fromEntries(all.map(n=>[n.slug,n]));
assert.equal(bySlug['articles-the-hiatus-letter'].title,"The Hiatus: Gu Zhen Ren's Depression",'hiatus article uses the approved headline');
function newsList(items){
  return items.slice().sort((x,y)=>{
    const fx=x.featured, fy=y.featured;
    if(fx!=null || fy!=null){ if(fx!=null && fy!=null) return fx-fy; return fx!=null?-1:1; }
    return (y.date||'').localeCompare(x.date||'');
  });
}
const ordered=newsList(all);
assert.equal(ordered[0].slug,'articles-the-ten-year-author-qa','newest post leads the Posts archive');
assert.equal(ordered[1].slug,'articles-the-vote-that-wasnt-about-the-book','newer posts precede older evergreen articles');
assert.equal(ordered[2].slug,'articles-infinite-bloodcore-profile','newer posts stay above the older archive entries');
assert.equal(ordered.findIndex(n=>n.slug==='articles-using-the-encyclopaedia')>2,true,'the Guide remains available in the archive without displacing newer posts');
assert.match(ordered[0].title,/December 15, 2022/,'the Ten-Year Q&A title includes its source date');
assert.equal(ordered.some(n=>n.featured!=null),false,'archive sorting is not overridden by legacy pinned posts');
assert.equal(all.find(n=>n.slug==='articles-march-2020-qa-full-transcript').sourceHasImages,true,'the March 10 source post is known to carry an image');
assert.equal(all.find(n=>n.slug==='articles-ren-zu-last-two-children').sourceHasImages,true,'the Ren Zu answer comes from the same image-bearing source post');
const tenYear=all.find(n=>n.slug==='articles-the-ten-year-author-qa'),tenYearHTML=tenYear.body.join('');
assert.equal((tenYearHTML.match(/<h4>Question \d+<\/h4>/g)||[]).length,67,'the anniversary article uses the supplied 67-question transcript');
assert.match(tenYearHTML,/Dardex as translator, Deus as editor, and Chibi as proofreader/,'the source translation credits are retained');
assert.match(tenYearHTML,/Questions and answers/,'the anniversary page is presented as a Q&A, not an interpretive essay');

// Every article must resolve to a portal section (explicit category, or a tags[0]/"More" fallback).
for(const n of all){
  const cat=n.category || (n.tags&&n.tags.length?n.tags[0]:'') || 'More';
  assert(cat && typeof cat==='string', n.slug+' resolves to a non-empty category');
}

console.log('PASS: all current articles are sourced, ordered/grouped, and backed by verified 4K WebPs plus 2K card thumbnails');

const history=bySlug['articles-apology-eight-honours'];
assert.equal(history.title,'The Eight Honours and Eight Disgraces');
assert(!history.body.join('').includes('private apology'));
assert(history.body.join('').includes('hu-jintao-2011-roberto-stuckert-filho.jpg'));
assert(history.body.join('').includes('eight-honours-haikou-school-banner.jpg'));
assert(history.body.join('').includes('CC BY-SA 2.0'));
assert(history.body.join('').includes('not a historical photograph') || history.coverCredit.includes('not a historical photograph'));
for (const article of all) assert(![article.title,article.excerpt,article.dek,...article.body].join('').includes('—'),article.slug+' has no editorial em dashes');
