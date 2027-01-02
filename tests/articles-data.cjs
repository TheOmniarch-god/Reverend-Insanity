const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={window:{OMNIARCH_ARTICLES:{}}};vm.runInNewContext(fs.readFileSync('js/news-data.js','utf8'),c);
const all=c.window.OMNIARCH_NEWS;
assert.deepEqual(Array.from(all,n=>n.slug).sort(),['articles-apology-eight-honours','articles-gu-zhen-ren-name','articles-infinite-bloodcore-profile','articles-legendary-chair-guy','articles-march-2020-followup-qa-infinite-bloodcore','articles-march-2020-qa-full-transcript','articles-mythbusting-gu-zhen-ren-rumors','articles-ren-zu-last-two-children','articles-the-hiatus-letter','articles-the-perfect-revision-satire','articles-the-ten-year-author-qa','articles-the-vote-that-wasnt-about-the-book','articles-using-the-encyclopaedia','articles-why-revolution']);
assert.equal(all.length,14,'all fourteen published posts are present');
const nameArticle=all.find(n=>n.slug==='articles-gu-zhen-ren-name');
assert(nameArticle && nameArticle.title.includes('Gu Zhen Ren'),'the title essay is listed as a post, not a story article');
assert(nameArticle.excerpt.includes('Fang Yuan’s stage song in Chapter 656'),'the excerpt identifies the song scene and chapter');
assert(nameArticle.excerpt.includes('“True Person of Gu” is a pragmatic and clear rendering'));
assert(!nameArticle.excerpt.includes('Read literally as “Gu True Person,”'));
assert(nameArticle.body.join('').includes('the author’s first-person account') || nameArticle.body.join('').includes('author’s preface'));
assert(nameArticle.body.join('').includes('a pragmatic and clear rendering of the name'));
assert(nameArticle.body.join('').includes('It conveys the literal meaning of the characters directly.'));
assert(nameArticle.body.join('').includes('they do not establish that supernatural poison worked as described'));
assert(nameArticle.body.join('').includes('neither caused by ghosts nor by food'));
assert(nameArticle.body.join('').includes('wind beneath a mountain'));
assert(nameArticle.body.join('').includes('circulated through anecdotes and rumor'));
assert(nameArticle.body.join('').includes('The preface traces the name from the villain the author dreamed of writing'));
assert(nameArticle.body.join('').includes('The book bears its author’s name. In honor of that choice, this Reader gives it its proper title: Gu Zhen Ren.'));
assert(nameArticle.body.join('').includes('“True Person of Gu” conveys the literal meaning of 蛊真人 directly.'));
assert(nameArticle.body.join('').includes('“True Person”'));
assert(nameArticle.body.join('').includes('Perfected Person'));
assert(!nameArticle.body.join('').includes('Real Person'));
assert(!nameArticle.body.join('').includes('chapter1695.html'));
assert(!nameArticle.body.join('').includes('useful gloss'));
assert(!nameArticle.body.join('').includes('should not be mistaken for a literal'));
const readerIndex=fs.readFileSync('reader/index.html','utf8');
assert(readerIndex.includes('And a peerless great demon who roams freely as he pleases!'));
assert(!readerIndex.includes('book-name-note'),'the Reader synopsis follows the complete source-site copy');
assert(nameArticle.sources.some(source=>source.url.includes('uw.manifoldapp.org')),'the broader gu historical parallels have a scholarly source');
assert(nameArticle.cover.includes('gu-name-4k.webp') && nameArticle.coverThumb.includes('gu-name-2k.webp'),'the title essay uses its dedicated Gu seal art');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/wiki/articles-gu-zhen-ren-name/'),'the title essay is included in the source sitemap');
const revolutionArticle=all.find(n=>n.slug==='articles-why-revolution');
assert.equal(revolutionArticle.category,'Translation Notes');
assert.equal(revolutionArticle.title,'Why “Revolution”? The Translation of 转 in Reverend Insanity');
assert.match(revolutionArticle.spoiler,/Chapter 7’s opening explanation of the nine Revolutions/,'the spoiler warning clarifies that “opening explanation” means Chapter 7’s introduction to the Revolution levels');
assert(!revolutionArticle.body.join('').includes('Spoiler scope:'),'the spoiler warning is not buried at the end of the article body');
assert(revolutionArticle.body.join('').includes('zhuǎn</em> (third tone)'));
assert(revolutionArticle.body.join('').includes('strongest when it remains a comparison'));
assert(revolutionArticle.body.join('').includes('About page ↗'));
assert(!revolutionArticle.body.join('').includes('仙'),'this essay stays focused on Zhuǎn rather than framing another term as a correction');
assert(revolutionArticle.sources.some(s=>s.url.includes('gj.zdic.net/zibu/497/12518.html')),'the article cites the primary Baopuzi text');
assert(revolutionArticle.body.join('').includes('九丹, the “Nine Elixirs,”'));
assert(revolutionArticle.body.join('').includes('神符 (<em>shenfu</em>); 神丹 (<em>shendan</em>)'),'the Nine Elixirs are named accurately without duplicating Shen Dan');
assert(revolutionArticle.body.join('').includes('obtaining one is enough'));
assert(revolutionArticle.body.join('').includes('not a table of nine successive operations in one recipe'));
assert(revolutionArticle.body.join('').includes('九轉之丹 (a nine-turn elixir)'));
assert(revolutionArticle.body.join('').includes('sealed in an earthen vessel'));
assert(revolutionArticle.body.join('').includes('文 (gentle) and then 武 (stronger)'));
assert(revolutionArticle.body.join('').includes('cinnabar, when fired, becomes mercury'));
assert(revolutionArticle.body.join('').includes('three years for the one-turn elixir, then two years, one year'));
assert(revolutionArticle.body.join('').includes('it does not make a Gu Master’s level the same thing as an alchemical operation'));
assert(revolutionArticle.body.join('').includes('nine major levels of Gu Master cultivation'));
assert(revolutionArticle.sources.some(s=>s.url.includes('fabriziopregadio.com/files/PREGADIO_Chinese_Alchemy.pdf')));
const chairArticle=all.find(n=>n.slug==='articles-legendary-chair-guy');
assert(chairArticle.body.join('').includes('did Fang Yuan ever have one “real face” apart from the Sovereign Immortal Fetus body?'));
assert(chairArticle.body.join('').includes('not proof that every earlier appearance was unreal'));
assert(!chairArticle.body.join('').includes('Fang Yuan, as a character, has no fixed sense of self'));
assert(revolutionArticle.body.join('').includes('return to their essence'));
assert(revolutionArticle.body.join('').includes('interprets 九丹 as elixirs refined through nine cyclical transformations'));
assert(revolutionArticle.body.join('').includes('https://ri.theomniarch.com.ng/about'));
assert(revolutionArticle.sources.some(s=>s.url.includes('goldenelixir.com/publications/eot_jindan.html')),'the alchemy interpretation cites Pregadio');
assert(revolutionArticle.sources.some(s=>s.url.includes('mdpi.com/2077-1444/13/9/867')),'the article cites scholarship on nine tripods and alchemy');
const editorialThumbnails={'articles-why-revolution':'/assets/collection/art-5de97a8ef1419a48-thumb.webp','articles-march-2020-followup-qa-infinite-bloodcore':'/assets/inline/infinite-bloodcore-cover-2k.webp','articles-ren-zu-last-two-children':'/assets/collection/art-a76bd16a840e212d-thumb.webp','articles-march-2020-qa-full-transcript':'/assets/collection/art-638eac995b2f00ce-thumb.webp'};
for(const [slug,coverThumb] of Object.entries(editorialThumbnails))assert.equal(all.find(n=>n.slug===slug).coverThumb,coverThumb,slug+' has its relevant, reviewed card art');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/wiki/articles-why-revolution/'),'the new post is listed in the source sitemap');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/wiki/audiovisual-recording-gu/'),'the new Chapter 16 Gu article is listed in the source sitemap');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/wiki/chapter-16/'),'the source sitemap includes the Chapter 16 guide');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/reader/chapter-16/'),'the source sitemap includes the Chapter 16 Reader route');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/wiki/chapter-17/'),'the source sitemap includes the Chapter 17 guide');
assert(fs.readFileSync('sitemap.xml','utf8').includes('/reader/chapter-17/'),'the source sitemap includes the Chapter 17 Reader route');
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
assert(chair.body[0].includes('At this point, this is an image of Fang Yuan'),'the chair-portrait essay first recognizes its adopted Fang Yuan identity');
assert(chair.body[0].includes('The painting itself, however, depicts Sun Tuo'),'the opening immediately distinguishes the original subject');
assert(chair.dek.includes('unofficial face in the fandom'));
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
const renZuChildren=all.find(n=>n.slug==='articles-ren-zu-last-two-children');
assert.equal(renZuChildren.sourceHasImages,true,'the Ren Zu answer comes from the same image-bearing source post');
assert(renZuChildren.dek.includes('English translations we will use when the names first appear'));
const renZuBody=renZuChildren.body.join('');
for(const translation of ['Boundless Yang of the Great Sun','Desolate Yin of the Ancient Moon','Ice Soul of the Northern Dark Sea','Samsara of the Boundless Forest','Thunder Marsh of Blazing Radiance','Wondrous Splendour of Myriad Gold','True Warrior of Great Strength','Carefree Heart of Wisdom','Primordial Centre of the Deep Earth','Great Derivation of the Universe'])assert(renZuBody.includes(translation),'Ren Zu first-appearance English translation: '+translation);
assert(renZuBody.includes('English Translations')&&renZuBody.includes('Omniarch translation')&&renZuBody.includes('first mention')&&renZuBody.includes('Later references will use the pinyin name.'));
assert(!renZuBody.includes('WebNovel'));assert(!renZuChildren.sources.some(source=>source.label.includes('WebNovel')));
const renZuTranscript=all.find(n=>n.slug==='articles-march-2020-qa-full-transcript');
assert(!renZuTranscript.body.join('').includes('WebNovel'),'full Q&A does not include the removed WebNovel English-version comparison');
assert(!renZuTranscript.sources.some(source=>source.label.includes('WebNovel')),'full Q&A sources omit WebNovel English-version citations');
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
