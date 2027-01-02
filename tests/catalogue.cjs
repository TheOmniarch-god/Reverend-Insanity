const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('research/art/catalogue.json','utf8'));
// Artist count is the catalogue's own, not a figure pinned to the week it was
// written: an import adds artists and the guard must still check uniqueness.
assert.ok(data.artists.length>0);
assert.equal(new Set(data.artists.map(a=>a.id)).size,data.artists.length);
assert.equal(new Set(data.files.map(f=>f.id)).size,data.files.length);
// Owner-reviewed corrections remain searchable and the ordinary portrait is not gated.
assert.equal(data.files.find(f=>f.id==='art-beab1cc3c64e3584').title,'Gu in Human Form');
assert.equal(data.files.find(f=>f.id==='art-a23818c020be2214').title,'Main Casts');
const ordinaryPortrait=data.files.find(f=>f.id==='art-66e272500c956d50');
assert(!ordinaryPortrait.mature && !ordinaryPortrait.contentWarnings.includes('mature content behind a gate'));

const ctx={window:{OMNIARCH_ARTICLES:{}}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/gallery-data.js','utf8'),ctx);
assert.equal(ctx.window.GZR_GALLERY.artists.length,data.artists.length);
assert(!fs.existsSync('dist/assets/collection/high-small-index.json'),
  'private Drive source-ID and filename verification index is not exported');
// This is Ibuki Satsuki's Sun Tuo, not Reverend Insanity fan art. The
// commentary post keeps its separately credited image, but no gallery route does.
const misattributed='art-ff88b847eab49cb6';
const galleryExclusions=JSON.parse(fs.readFileSync('research/art/manifest/excluded-gallery-artwork.json','utf8'));
assert(galleryExclusions.files.some(f=>f.id===misattributed));
assert(!data.files.some(f=>f.id===misattributed));
assert(!ctx.window.GZR_GALLERY.files.some(f=>f.id===misattributed));
assert(!ctx.window.OMNIARCH_ARTICLES['gallery-file-'+misattributed]);
assert(!fs.existsSync('assets/collection/'+misattributed+'.webp'));
assert(!fs.existsSync('assets/collection/'+misattributed+'-thumb.webp'));
const posts={window:{OMNIARCH_ARTICLES:{}}};vm.runInNewContext(fs.readFileSync('js/news-data.js','utf8'),posts);
const chairPost=posts.window.OMNIARCH_NEWS.find(f=>f.slug==='articles-legendary-chair-guy');
assert(chairPost && chairPost.coverCredit.includes('Sun Tuo') && fs.existsSync('.'+chairPost.cover));

// Private reconciliation annotations stay in the research catalogue only.
const privateKeys=['folderResolution','exactDerivativeAliasOf','aliasEvidence','sourceCreditBasis'];
function containsKey(value,key){
 if(Array.isArray(value))return value.some(item=>containsKey(item,key));
 if(value&&typeof value==='object')return Object.hasOwn(value,key)||Object.values(value).some(item=>containsKey(item,key));
 return false;
}
for(const key of privateKeys){
 assert(containsKey(data,key),'research catalogue should contain '+key+' so stripping is exercised');
 assert(!containsKey(ctx.window.GZR_GALLERY,key),'public data must not contain '+key);
}
// The 2026-11-16 refresh records every imported file and the one visually
// confirmed duplicate. Keep that decision, its lack of inferred authorship or
// placement, and the private credit basis covered by the publication test.
const driveRefresh=fs.readFileSync('research/art/manifest/import-reconciliation-2026-11-16-drive-refresh.jsonl','utf8').trim().split(String.fromCharCode(10)).map(JSON.parse);
assert.equal(driveRefresh.length,38);
const driveRefreshImported=driveRefresh.filter(row=>row.status==='imported');
assert.equal(driveRefreshImported.length,37);
const driveRefreshDuplicate=driveRefresh.find(row=>row.status==='duplicate-not-imported');
assert(driveRefreshDuplicate && driveRefreshDuplicate.matchedArtworkId==='art-5f497684047f3bfe');
assert(!data.files.some(file=>file.sourceId===driveRefreshDuplicate.sourceId));
for(const row of driveRefreshImported){
 const file=data.files.find(item=>item.id===row.artworkId && item.sourceId===row.sourceId);
 assert(file,'import reconciliation must resolve to its catalogue record: '+row.sourceId);
 assert.equal(file.creatorCredit,undefined,'folder label must not be assigned as creator credit: '+file.id);
 assert.equal(file.creatorCreditBasis,'source folder credit; not verified against creator posts');
 assert.equal(file.volume,null,'volume is not inferred from an uploader/archive label: '+file.id);
 assert.equal(file.chapterLabel,null,'chapter is not inferred from an uploader/archive label: '+file.id);
 assert.equal(file.placementEvidence,'unassigned');
 const publicFile=ctx.window.GZR_GALLERY.files.find(item=>item.id===file.id);
 assert(publicFile);
 for(const key of ['creatorCreditBasis','originalFilename','hideOriginalFilename']){
  assert(!(key in publicFile),'private import metadata must not be published: '+file.id+' '+key);
 }
}
// Drive-sourced artists are reviewed into a tier folder and always carry one,
// even once their own folder link is resolved (folderId can still be null,
// e.g. artist-021). An artist imported from a non-Drive source (Reddit, etc.)
// has no tier folder to point at, so it is exempt from that one field; it
// must still carry every other normal field, including a searchable label.
for(const a of data.artists){assert(ctx.window.OMNIARCH_ARTICLES[ctx.window.GZR_ARTIST_ROUTE(a.id)]);assert(a.folderName);assert(a.tierFolderId||a.folderId===null);assert(['High','Mid','Low'].includes(a.tier));}
// Each canonical Gallery route has a lightweight, directly loadable legacy
// Images redirect, including categories, artists, artwork, subjects and volumes.
for(const slug of ['gallery',...Object.keys(ctx.window.OMNIARCH_ARTICLES)]){
 const target=slug==='gallery-file-art-618b21bc5527a893'?'/wiki/gallery-file-art-e75556185314bd32/':'/wiki/'+slug+'/';
 const old=slug.replace(/^gallery/,'images');
 assert(fs.existsSync('dist/wiki/'+decodeURIComponent(slug)+'/index.html'),target+' exists');
 const alias=fs.readFileSync('dist/wiki/'+decodeURIComponent(old)+'/index.html','utf8');
 assert(alias.includes('url='+target+'"'),old+' has a no-JavaScript fallback');
 assert(alias.includes(JSON.stringify(target)+'+location.search+location.hash'),old+' preserves query and fragment');
 assert(alias.includes('rel="canonical" href="https://reverendinsanity.com.ng'+target+'"'),old+' has a canonical destination');
}
for(const f of data.files){
 assert(data.artists.some(a=>a.id===f.artist));
 assert(f.categories.every(c=>data.categories.some(x=>x.id===c)));
 assert(f.related.every(id=>data.files.some(x=>x.id===id)));
 assert(f.work==='reverend-insanity');assert(f.sourceId);assert(f.dimensions.every(n=>n>0));
 const publicFile=ctx.window.GZR_GALLERY.files.find(x=>x.id===f.id);
 // Every source filename is private evidence, so none may reach public data,
 // whether or not it was individually flagged as a spoiler.
 assert(!('originalFilename' in publicFile),'source filename absent from public data: '+f.id);
 assert(!('hideOriginalFilename' in publicFile),'filename flag absent from public data: '+f.id);
 if(f.hideOriginalFilename)assert(f.originalFilename,'spoiler-bearing source keeps its filename privately');
 for(const key of ['image','thumbnail']){assert(f[key].startsWith('/assets/collection/'));assert(fs.existsSync('.'+f[key]));}
 assert(fs.existsSync('dist/wiki/gallery-file-'+f.id+'/index.html'));
}
assert.equal(new Set(data.files.map(f=>f.sourceId)).size,data.files.length,'distinct source URLs retained');
// The three requested Rednote posts contribute four images: the Bai Ning Bing
// post is a two-image filter comparison and both variants remain connected.
const rednoteImport=fs.readFileSync('research/art/manifest/rednote-user-submission-import.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(rednoteImport.length,4);
assert.deepEqual(new Set(rednoteImport.map(x=>x.artworkId)),new Set(['art-7ed5df3645663b63','art-1cdb5539ec3ae807','art-fdc4c274f4d44df1','art-e66334d9e111e89a']));
const rednoteExpected={
 'art-7ed5df3645663b63':{post:35,id:'6af483a9000000002501c065',artist:'artist-270',source:'https://www.rednote.com/discovery/item/6af483a9000000002501c065?source=webshare&xhsshare=pc_web&xsec_token=ABJ97S1eIIlPaLLIAwg7sFsUw0KTiU2NRp0bBIHfSgTc0=&xsec_source=pc_share'},
 'art-1cdb5539ec3ae807':{post:36,id:'6aef627c000000000302391b',artist:'artist-271',source:'https://www.rednote.com/discovery/item/6aef627c000000000302391b?source=webshare&xhsshare=pc_web&xsec_token=ABUt_tw46G5Ww2OOIY6ybO65TagC6eQjUjtYnEokcyRvo=&xsec_source=pc_share'},
 'art-fdc4c274f4d44df1':{post:37,id:'6b095a58000000002b0375c3',artist:'artist-272',source:'https://www.rednote.com/discovery/item/6b095a58000000002b0375c3?source=webshare&xhsshare=pc_web&xsec_token=ABW3WMVWFSvn_5sgCEqJVxs_iInVE-Lb0FvOygvE9QIZw=&xsec_source=pc_share#1'},
 'art-e66334d9e111e89a':{post:37,id:'6b095a58000000002b0375c3',artist:'artist-272',source:'https://www.rednote.com/discovery/item/6b095a58000000002b0375c3?source=webshare&xhsshare=pc_web&xsec_token=ABW3WMVWFSvn_5sgCEqJVxs_iInVE-Lb0FvOygvE9QIZw=&xsec_source=pc_share#2'}
};
for(const item of rednoteImport){
 const expected=rednoteExpected[item.artworkId],file=data.files.find(f=>f.id===item.artworkId),publicFile=ctx.window.GZR_GALLERY.files.find(f=>f.id===item.artworkId);
 assert(expected && file && publicFile);
 assert.equal(item.sourcePostNumber,expected.post);assert.equal(item.sourcePostId,expected.id);assert.equal(item.status,'imported-new');
 assert.equal(file.artist,expected.artist);assert.equal(file.sourceId,expected.source);assert.equal(publicFile.sourceId,expected.source);
 assert.equal(item.sourceId,expected.source);assert(item.duplicateAudit && item.duplicateAudit.verdict==='no duplicate candidate');
 assert(!('originalFilename' in publicFile));assert(!('creatorCreditBasis' in publicFile));
}
const cilantroImport=JSON.parse(fs.readFileSync('research/art/manifest/cilantro-user-upload-2027-01.jsonl','utf8'));
const cilantroFile=data.files.find(f=>f.id===cilantroImport.artworkId);
const publicCilantroFile=ctx.window.GZR_GALLERY.files.find(f=>f.id===cilantroImport.artworkId);
const cilantroArtist=data.artists.find(a=>a.id==='artist-301');
assert(cilantroFile && publicCilantroFile && cilantroArtist);
assert.equal(cilantroFile.title,'Fang Yuan on his way to destroy Fate Gu');
assert.equal(cilantroFile.artist,'artist-301');assert.equal(cilantroArtist.name,'Cilantro');
assert.equal(publicCilantroFile.title,cilantroFile.title);
assert.equal(ctx.window.GZR_GALLERY.artists.find(a=>a.id==='artist-301').name,'Cilantro');
assert(!('creatorCreditBasis' in publicCilantroFile));
for(const asset of [cilantroFile.image,cilantroFile.thumbnail])assert(fs.existsSync('.'+asset));
const baiNingBingFilters=data.files.filter(f=>f.id==='art-fdc4c274f4d44df1'||f.id==='art-e66334d9e111e89a');
assert.equal(baiNingBingFilters.length,2);assert(baiNingBingFilters[0].related.includes(baiNingBingFilters[1].id));assert(baiNingBingFilters[1].related.includes(baiNingBingFilters[0].id));
assert.equal(data.files.find(f=>f.id==='art-1cdb5539ec3ae807').creatorCredit,'玖醨');
assert.equal(ctx.window.GZR_GALLERY.files.find(f=>f.id==='art-1cdb5539ec3ae807').creatorCredit,'玖醨');
assert(!('creatorCreditBasis' in ctx.window.GZR_GALLERY.files.find(f=>f.id==='art-1cdb5539ec3ae807')));
const onImageCredits={
 'art-bcc5575c73bdafe9':'怜缚雪',
 'art-53d7b0cff2b8536b':'怜缚雪',
 'art-e6a165a76e25dd31':'怜缚雪',
 'art-2b20bae274461036':'怜缚雪',
 'art-7a2567b7586f776f':'怜缚雪',
 'art-6415352359db5150':'怜缚雪',
 'ordinary-abyss':'ullaseu',
 'snowy-encounter':'ullaseu',
 'winter-gathering':'ullaseu',
 'fang-yuan-bai-ning-bing-1':'BUXIU',
 'art-378754741ab6387d':'长青'
};
for(const [id,credit] of Object.entries(onImageCredits)){
 const file=data.files.find(f=>f.id===id),publicFile=ctx.window.GZR_GALLERY.files.find(f=>f.id===id);
 assert(file && file.creatorCredit===credit,'reviewed visible mark retained as a distinct on-image credit: '+id);
 assert(file.creatorCreditBasis,'private evidence records why the visible mark was entered: '+id);
 assert(publicFile && publicFile.creatorCredit===credit,'reviewed on-image credit is published: '+id);
 assert(!('creatorCreditBasis' in publicFile),'private credit evidence is not published: '+id);
}
assert(data.artists.find(a=>a.id==='artist-282').evidence.includes('visible 怜缚雪 signature is surfaced as a separate on-image credit'));
assert(/^Unknown artist \(Rednote post by 白凝冰\)$/.test(data.artists.find(a=>a.id==='artist-272').name));
const skiddyRecords=data.files.filter(f=>f.artist==='artist-149');
assert.equal(skiddyRecords.length,40);
for(const file of skiddyRecords){
 const publicFile=ctx.window.GZR_GALLERY.files.find(f=>f.id===file.id);
 assert.equal(file.sourceCredit,'Skiddy');assert(file.sourceCreditBasis);
 assert(publicFile && publicFile.sourceCredit==='Skiddy');
 assert(!('sourceCreditBasis' in publicFile));
}
const lifeOfFangYuan=data.files.find(f=>f.id==='art-115f90aec782ff3a');
const publicLifeOfFangYuan=ctx.window.GZR_GALLERY.files.find(f=>f.id==='art-115f90aec782ff3a');
assert.equal(lifeOfFangYuan.title,'The Life of Fang Yuan');
assert.equal(lifeOfFangYuan.creatorCredit,'SKIDDY');
assert.equal(publicLifeOfFangYuan.editorialTitle,'The Life of Fang Yuan');
assert.equal(publicLifeOfFangYuan.creatorCredit,'SKIDDY');
for(const [id,profile] of [['artist-270','5d08df45000000001100f261'],['artist-271','66fc0292000000000d0279a1'],['artist-272','672b563b000000001c019d76']]){
 const account=data.artists.find(a=>a.id===id);assert(account && account.socials.some(s=>s.name==='Rednote'&&s.url==='https://www.rednote.com/user/profile/'+profile));
}
const correctedBloodPath=data.files.find(f=>f.id==='art-8d0a2b34cd7d8a67');
const publicBloodPath=ctx.window.GZR_GALLERY.files.find(f=>f.id==='art-8d0a2b34cd7d8a67');
assert(correctedBloodPath && correctedBloodPath.title==='Fang Yuan — Blood Path');
assert.deepEqual(correctedBloodPath.subjects,['Fang Yuan','Blood Path']);
assert.deepEqual(correctedBloodPath.categories,['characters','cultivation','fan-takes']);
assert.equal(publicBloodPath.subjects.join('|'),'Fang Yuan|Blood Path');
assert.equal(publicBloodPath.categories.join('|'),'characters|cultivation|fan-takes');
assert(correctedBloodPath.classificationEvidence.includes('Bai Ning Bing and Footless Bird are not depicted'));
const ownerCorrectedLabels={
 'art-9dba76f32fc3bccb':['Fang Yuan and Fang Zheng. Image 1',['Fang Yuan','Fang Zheng']],
 'art-4cc3571859589561':['Thieving Heaven. Ben Jie Sun',['Thieving Heaven']],
 'art-4bfd835673021226':['Thieving Heaven. Ben Jie Sun 2',['Thieving Heaven']],
 'art-0d1f2bc6ef1464ad':['Fang Yuan. Supreme Immortal Body',['Fang Yuan']],
 'art-b6cbf56324241443':['Bai Ning Bing Dragon Lady',['Bai Ning Bing']],
 'art-10f237847218494f':['Fang Zheng. Immortal Crane Sect',['Fang Zheng','Immortal Crane Sect']],
 'art-51f9228cde6e49f1':['Death of Duke Long',['Duke Long']],
 'art-df55459b2004901e':['Fang Yuan. 500 Years and Now',['Fang Yuan']],
 'art-6f7f16742928765b':['Fang Yuan. Spring Autumn Cicada. Blessed Land',['Fang Yuan','Spring Autumn Cicada','Blessed Land']],
 'art-d664eacc948cf70d':['Fang Yuan',['Fang Yuan']],
 'art-1de31b396eeb98f0':['Bo Qing and Mo Yao',['Bo Qing','Mo Yao']],
 'art-59aac938aa62c5d7':['Fang Yuan vs Bai Ning Bing',['Fang Yuan','Bai Ning Bing']],
 'art-79a87d30bbb24c8b':['Black and White Demon and Shang Xin Ci',['Black and White Demon','Shang Xin Ci']],
 'art-35af9c9b727c4872':['Shang Xin Ci',['Shang Xin Ci']],
 'art-5de1e1e1e40c224f':['The Demon Leaves The Mountain',[]],
 'art-cd969c33d9be63c4':['Black and White Demon',['Black and White Demon']]
};
for(const [id,[label,subjects]] of Object.entries(ownerCorrectedLabels)){
 const file=data.files.find(f=>f.id===id),publicFile=ctx.window.GZR_GALLERY.files.find(f=>f.id===id);
 assert(file && file.title===label && file.editorialTitle===label,'corrected title is stored and displayed: '+id);
 assert.deepEqual(file.subjects,subjects,'corrected subjects match the owner review: '+id);
 assert(publicFile && publicFile.editorialTitle===label,'corrected label is published: '+id);
 assert.equal(publicFile.subjects.join('|'),subjects.join('|'),'stale subjects are removed from public data: '+id);
}
const featuredSamples=JSON.parse(fs.readFileSync('research/art/manifest/featured-artist-samples.json','utf8'));assert.equal(featuredSamples.length,2);for(const item of featuredSamples){const f=data.files.find(f=>f.id===item.artworkId);assert(f && f.artist===item.artist && f.sourceId===item.id);assert.equal(f.originalFilename,item.filename);assert(!f.volume && f.classificationEvidence==='collection filename and image review');assert(/^[0-9a-f]{32}$/.test(item.md5));}
const batch=fs.readFileSync('research/art/manifest/ruiguang-batch-2.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(batch.length,100);
assert.equal(new Set(batch.map(x=>x.id)).size,100);
for(const item of batch){
 const file=data.files.find(f=>f.sourceId===item.id);
 assert(file && file.artist==='artist-112' && file.originalFilename===item.name);
 assert(file.hideOriginalFilename);
 if(file.id==='art-2eabfd8fbb358f66')assert(file.volume==='volume-1' && file.placementEvidence==='source filename');
 else if(file.id==='art-ddb4e2a317b1c67b')assert(file.volume==='volume-1' && file.placementEvidence==='owner assignment; not text-verified');
 else assert(!file.volume);
 assert(/^[0-9a-f]{32}$/.test(item.md5));
 assert(['1jmj3ss5kUB0ykyJaqyg7SHOik6lyTRBd','1a_hod_FJ_k0PgU2ZGd2VNgIC3rnHM66c'].includes(item.parents[0]));
}
const nextBatch=fs.readFileSync('research/art/manifest/batch-3.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(nextBatch.length,100);
assert.equal(new Set(nextBatch.map(x=>x.id)).size,100);
for(const item of nextBatch){
 const f=data.files.find(x=>x.sourceId===item.id);
 assert(f && f.artist===item.artist && f.originalFilename===item.name);
 assert(f.hideOriginalFilename && !f.volume && /^[0-9a-f]{32}$/.test(item.md5));
}
const batch4=fs.readFileSync('research/art/manifest/batch-4.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(batch4.length,100);assert.equal(new Set(batch4.map(x=>x.id)).size,100);
for(const item of batch4){
 const f=data.files.find(x=>x.sourceId===item.id);
 assert(f && f.artist===item.artist && f.originalFilename===item.name);
 assert(f.hideOriginalFilename && !f.volume && /^[0-9a-f]{32}$/.test(item.md5));
}
for(const a of data.artists.filter(x=>x.profileImage)){
 assert(a.profileImage.startsWith('/assets/collection/profiles/'));
 assert(fs.existsSync('.'+a.profileImage),'reviewed artist profile image exists');
}
const touziInventory=JSON.parse(fs.readFileSync('research/art/manifest/touzi-inventory.json','utf8'));
assert.equal(touziInventory.folders.length,2);
const touziRoot=touziInventory.folders.find(folder=>folder.id===touziInventory.rootFolderId);
assert(touziRoot && touziRoot.fileIds.length===41 && touziRoot.childFolderIds.length===1);
const touziChild=touziInventory.folders.find(folder=>folder.id===touziRoot.childFolderIds[0]);
assert(touziChild && touziChild.fileIds.length===22 && touziChild.childFolderIds.length===0);
const touziIds=touziInventory.folders.flatMap(folder=>folder.fileIds);
assert.equal(touziIds.length,63);assert.equal(new Set(touziIds).size,63);
assert.deepEqual(new Set(data.files.filter(f=>f.artist==='artist-103').map(f=>f.sourceId)),new Set(touziIds),'entire enumerated TOUZI section reconciles by source ID');
const touziNew=fs.readFileSync('research/art/manifest/touzi-completion.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(touziNew.length,33);
for(const item of touziNew){
 const f=data.files.find(x=>x.sourceId===item.id);
 assert(f && f.artist==='artist-103' && f.originalFilename===item.name);
 assert(f.hideOriginalFilename && !f.volume && /^[0-9a-f]{32}$/.test(item.md5));
}
const visualNamingSubjects={};
for(const file of fs.readdirSync('research/art/manifest')){
 if(!/^visual-naming.*\.jsonl$/.test(file)||file==='visual-naming-applied.jsonl')continue;
 for(const line of fs.readFileSync('research/art/manifest/'+file,'utf8').split('\n')){
  if(!line.trim())continue;
  const row=JSON.parse(line);
  if(!row.subjects||!row.subjects.length)continue;
  for(const id of (row.ids||[]))visualNamingSubjects[id]=row.subjects;
 }
}
const touziReview=fs.readFileSync('research/art/manifest/touzi-categorization.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(touziReview.length,60);assert.equal(new Set(touziReview.map(item=>item.id)).size,60);
// Same contract as the Ullasseu and OSOT passes below: the classification
// manifest records what a filename and a thumbnail settled, and a later visual
// review of the artwork can settle more. It may fill a subject the pass had to
// leave empty; it may never delete one. The evidence string stays as the
// classification pass wrote it, because evidence is what that pass looked at.
for(const item of touziReview){
 const f=data.files.find(x=>x.id===item.id);
 assert(f && f.artist==='artist-103' && f.sourceId===item.sourceId && f.originalFilename===item.sourceFilename);
 const visual=visualNamingSubjects[f.id];
 if(visual){
  for(const s of item.subjects)assert(visual.includes(s),f.id+' dropped a reviewed subject');
  assert(f.subjects.length>=item.subjects.length);
  assert(f.classificationEvidence&&f.classificationEvidence.startsWith('visual review of the individual image'),'a re-decided record must say it was reviewed visually: '+f.id);
 }else{
  assert.deepEqual(f.subjects,item.subjects);
  assert.equal(f.classificationEvidence,item.evidence);
 }
 assert.deepEqual(f.categories,item.categories);
 assert(f.categories.length && !f.categories.includes('others'));
 assert(!f.volume && f.placementEvidence==='unassigned');
}
assert.deepEqual(data.files.find(f=>f.id==='art-bed26080c50ed82d').subjects,['Wu Shuai'],'the Wu Shuai backstory plates keep the name the collection files on them');
const ullaseuInventory=JSON.parse(fs.readFileSync('research/art/manifest/ullaseu-inventory.json','utf8'));
assert.deepEqual(ullaseuInventory.folders.map(folder=>folder.fileIds.length),[62,22,25]);
const ullaseuIds=ullaseuInventory.folders.flatMap(folder=>folder.fileIds);
assert.equal(new Set(ullaseuIds).size,109);
const ullaseuActual=new Set(data.files.filter(f=>f.artist==='artist-104').map(f=>f.sourceId));
assert.deepEqual(ullaseuActual,new Set(ullaseuIds.filter(id=>!ullaseuInventory.unavailableSourceIds.includes(id))),'all obtainable Ullasseu source IDs retained');
assert.deepEqual(ullaseuInventory.unavailableSourceIds,[],'all inventoried Ullasseu sources are imported');
const ullaseuNew=fs.readFileSync('research/art/manifest/ullaseu-verified.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(ullaseuNew.length,89);assert.equal(new Set(ullaseuNew.map(item=>item.id)).size,89);
const attachment=ullaseuNew.find(item=>item.id==='1ogIfkE2lHm_RMynbVu9V0yka7yZ0LUJK');
assert(attachment && attachment.size===6871091 && attachment.md5==='3b244c99b00f9a388e56d964397586c3' && /user attachment/.test(attachment.retrieval));
for(const item of ullaseuNew){
 const f=data.files.find(x=>x.sourceId===item.id);
 assert(f && f.artist==='artist-104' && f.originalFilename===item.name);
 assert(f.hideOriginalFilename && !f.volume && /^[0-9a-f]{32}$/.test(item.md5));
}
// Later first-party evidence augments the immutable initial classification snapshot.
const ullaseuSourceUpdates={
 'art-3c2c11a9ab16d789':{subjects:['Star Constellation','Wisdom Gu'],categories:['characters','gu']},
 'art-a05bc6fee7c8ef8c':{subjects:[],categories:['scenes','fan-takes']},
 'art-a058a960dcd92942':{subjects:[],categories:['scenes','fan-takes']}
};
// Every subject a visual-naming decision asserts, by record id. Later first-party
// evidence is read from the decisions themselves so a new pass does not need a
// hand-maintained exemption list here.
const ullaseuReview=fs.readFileSync('research/art/manifest/ullaseu-categorization.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(ullaseuReview.length,106);
assert.equal(new Set(ullaseuReview.map(item=>item.id)).size,106);
for(const item of ullaseuReview){
 const f=data.files.find(x=>x.id===item.id);
 assert(f && f.artist==='artist-104' && f.sourceId===item.sourceId && f.originalFilename===item.sourceFilename);
 const expected=ullaseuSourceUpdates[item.id]||item;
 // Same rule as the OSOT pass below: a classification manifest records what a
 // filename and a thumbnail settled, and a later visual review of the artwork
 // can settle more. It may fill a subject the pass had to leave empty; it may
 // never delete one. The initial snapshot's evidence string stays as written,
 // because evidence is what the pass looked at, not what the record says now.
 const visual=visualNamingSubjects[f.id];
 if(visual){
  for(const s of expected.subjects)assert(visual.includes(s),f.id+' dropped a reviewed subject');
  assert(visual.length>=expected.subjects.length);
  assert.deepEqual(f.categories,expected.categories);
  assert(f.classificationEvidence&&f.classificationEvidence.startsWith('visual review of the individual image'),'a re-decided record must say it was reviewed visually: '+f.id);
 }else{
  assert.deepEqual(f.subjects,expected.subjects);
  assert.equal(f.classificationEvidence,item.evidence);
 }
 assert.deepEqual(f.categories,visual?f.categories:expected.categories);
 assert(!f.volume && f.placementEvidence==='unassigned');
 assert(f.categories.length && !f.categories.includes('others'));
}
const osotReview=fs.readFileSync('research/art/manifest/osot-categorization.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(osotReview.length,169);assert.equal(new Set(osotReview.map(item=>item.id)).size,169);
// A classification manifest records what a filename and a thumbnail settled. A
// visual review of the artwork itself, recorded in a visual-naming manifest, can
// settle more: it may fill a subject the classification pass had to leave empty,
// and it may replace a label the picture contradicts. What it may never do is
// delete a subject that was found. So each row must still hold, and any
// difference must be an addition, or a replacement recorded with a note.
const osotNaming=[];
// Every decision file counts, including the main one: a decision recorded there
// is just as able to fill a subject the classification pass had to leave empty.
for(const file of fs.readdirSync('research/art/manifest')){
 if(!/^visual-naming.*\.jsonl$/.test(file)||file==='visual-naming-applied.jsonl')continue;
 for(const line of fs.readFileSync('research/art/manifest/'+file,'utf8').split('\n')){
  if(line.trim())osotNaming.push(JSON.parse(line));
 }
}
// Only a decision that asserts who is in the picture is a visual review of it.
// A title-only decision (subjects: []) renamed the frame and re-decided nothing.
const namedIds=new Set();
for(const d of osotNaming){ if((d.subjects||[]).length) for(const id of d.ids||[]) namedIds.add(id); }
for(const item of osotReview){
 const f=data.files.find(x=>x.id===item.id);
 assert(f && f.artist==='artist-101' && f.sourceId===item.sourceId && f.originalFilename===item.sourceFilename);
 assert.deepEqual(f.categories,item.categories);
 assert(f.categories.length && !f.categories.includes('others'));
 assert(!f.volume && f.placementEvidence==='unassigned');
 if(namedIds.has(item.id)){
  assert(f.classificationEvidence&&f.classificationEvidence.startsWith('visual review of the individual image'),'a re-decided record must say it was reviewed visually: '+item.id);
 }else{
  assert.deepEqual(f.subjects,item.subjects);assert.equal(f.classificationEvidence,item.evidence);
 }
}
// The one conflict the caption settles: the frame filed as both "Bo Qing vs Li
// Huang" and "Fang Yuan vs Li Huang" is one fight, and the lettering addresses
// Li Huang. Bo Qing is therefore not in it.
assert.deepEqual(data.files.find(f=>f.id==='art-252c650bb24440bc').subjects,['Fang Yuan','Li Huang'],'the captioned frame names Li Huang, not Bo Qing');
// The sibling used to keep the blank the earlier review left, because its
// picture had not been re-examined and its filename contradicted its
// neighbour's. It has been now: art-04f156f1bb8d5f89 is the same image as
// art-0705382ad433b71f (one bit apart in a 256-bit difference hash, tone
// correlation 1.000), and that copy was named from the caption. A conflicting
// label loses to identical pixels, so the guard now pins that instead of the
// old blank -- what it exists to stop is a character assigned from a filename.
assert.deepEqual(data.files.find(f=>f.id==='art-04f156f1bb8d5f89').subjects,['Fang Yuan','Li Huang'],'the duplicated picture carries the caption-named subjects');
assert.deepEqual(data.files.find(f=>f.id==='art-e75556185314bd32').subjects,['Fang Yuan','Li Huang'],'the duplicated picture carries the caption-named subjects');
assert.deepEqual(data.files.find(f=>f.id==='art-9459d108eb656b6c').subjects,['Feng Tian Yu']);
assert.deepEqual(data.files.find(f=>f.id==='art-5cd07d974010e8df').categories,['others'],'unverified chibi attribution remains unclassified');
const ruiguangInventory=JSON.parse(fs.readFileSync('research/art/manifest/ruiguang-inventory.json','utf8'));
assert.equal(ruiguangInventory.folders.length,4);
const ruiguangRoot=ruiguangInventory.folders.find(folder=>folder.id===ruiguangInventory.rootFolderId);
assert(ruiguangRoot && ruiguangRoot.fileIds.length===100 && ruiguangRoot.childFolderIds.length===2);
const ruiguangNew=ruiguangInventory.folders.find(folder=>folder.name==='New style');
assert(ruiguangNew && ruiguangNew.fileIds.length===40 && ruiguangNew.childFolderIds.length===1);
const ruiguangSong=ruiguangInventory.folders.find(folder=>folder.id===ruiguangNew.childFolderIds[0]);
assert(ruiguangSong && ruiguangSong.fileIds.length===9 && ruiguangSong.childFolderIds.length===0);
const ruiguangFiller=ruiguangInventory.folders.find(folder=>folder.name==='Filler');
assert(ruiguangFiller && ruiguangFiller.fileIds.length===6 && ruiguangFiller.childFolderIds.length===0);
assert(ruiguangRoot.childFolderIds.includes(ruiguangNew.id) && ruiguangRoot.childFolderIds.includes(ruiguangFiller.id));
const ruiguangIds=ruiguangInventory.folders.flatMap(folder=>folder.fileIds);
assert.equal(ruiguangIds.length,155);assert.equal(new Set(ruiguangIds).size,155);
assert.deepEqual(new Set(data.files.filter(f=>f.artist==='artist-112').map(f=>f.sourceId)),new Set(ruiguangIds),'entire enumerated 瑞光Pro section reconciles by source ID');
const diouerInventory=JSON.parse(fs.readFileSync('research/art/manifest/diouer-inventory.json','utf8'));
assert.equal(diouerInventory.folders.length,4);
const diouerRoot=diouerInventory.folders.find(folder=>folder.id===diouerInventory.rootFolderId);
assert(diouerRoot && diouerRoot.fileIds.length===15 && diouerRoot.childFolderIds.length===3);
const diouerChildren=diouerRoot.childFolderIds.map(id=>diouerInventory.folders.find(folder=>folder.id===id));
assert(diouerChildren.every(folder=>folder && folder.childFolderIds.length===0));
assert.deepEqual(diouerChildren.map(folder=>folder.fileIds.length),[22,26,29]);
const diouerIds=diouerInventory.folders.flatMap(folder=>folder.fileIds);
assert.equal(diouerIds.length,92);assert.equal(new Set(diouerIds).size,92);
assert.deepEqual(new Set(data.files.filter(f=>f.artist==='artist-116').map(f=>f.sourceId)),new Set(diouerIds),'entire enumerated diouer section reconciles by source ID');
const diouerNew=fs.readFileSync('research/art/manifest/diouer-completion.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(diouerNew.length,86);assert.equal(new Set(diouerNew.map(item=>item.id)).size,86);
for(const item of diouerNew){
 const f=data.files.find(x=>x.sourceId===item.id);
 assert(f && f.artist==='artist-116' && f.originalFilename===item.name);
 assert(f.hideOriginalFilename && !f.volume && /^[0-9a-f]{32}$/.test(item.md5));
}
const diouerIdentical=diouerNew.filter(item=>item.md5==='6ec0027cbaecdc5a41896243c512de3a');
assert.equal(diouerIdentical.length,2,'different source IDs remain even with identical bytes');
assert.notEqual(diouerIdentical[0].id,diouerIdentical[1].id);
const remainingReview=fs.readFileSync('research/art/manifest/remaining-classification-review.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(remainingReview.length,318);assert.equal(new Set(remainingReview.map(item=>item.id)).size,318);
// The same rule as the OSOT pass: a classification review records what a
// filename and a thumbnail settled, and a later visual review of the artwork can
// settle more. It may fill a blank; it may never erase a subject or a category
// the review recorded, and any record it touched must say it was looked at.
for(const item of remainingReview){
 const f=data.files.find(x=>x.id===item.id);
 assert(f && f.artist===item.artist && f.sourceId===item.sourceId && f.originalFilename===item.sourceFilename);
 assert.deepEqual(f.categories,item.categories.filter(category=>category!=='ai'),item.id+' lost a reviewed category other than the retired AI section');
 assert.equal(f.volume,item.volume);
 if(namedIds.has(item.id)){
  assert(f.subjects.length,'a re-decided record must name someone: '+item.id);
  for(const subject of item.subjects)assert(f.subjects.includes(subject),item.id+' dropped a review subject');
 }else{
  assert.deepEqual(f.subjects,item.subjects);
 }
 if(f.volume)assert(f.volume==='volume-1' && ((f.id==='art-2eabfd8fbb358f66' && f.placementEvidence==='source filename') || (f.id==='art-ddb4e2a317b1c67b' && f.placementEvidence==='owner assignment; not text-verified')));
}
for(const id of ['diouer-chang-shan-yin-1','diouer-chang-shan-yin-2','diouer-chang-shan-yin-3','diouer-chang-shan-yin-4','diouer-chang-shan-yin-5']){
 const subjects=data.files.find(f=>f.id===id).subjects;
 // A sequence title does not put its cast in every frame -- but a decision that
 // looked at the frame itself may. Anything else stays blank.
 if(!namedIds.has(id))assert.deepEqual(subjects,[],'a sequence frame does not automatically depict named participants');
}
assert.deepEqual(data.files.find(f=>f.id==='art-b2ad05fea3aa20f5').subjects,['Xia Lin'],'close-up identified individually');
const ai=data.files.filter(f=>f.method==='collection-labelled AI');assert.equal(ai.length,51);assert(ai.every(f=>!f.categories.includes('ai')),'AI-labelled works are no longer exposed through an AI category');
assert(!data.categories.some(c=>c.id==='ai'),'the gallery catalogue has no AI category');
const mao=fs.readFileSync('research/art/manifest/maomin-completion.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(mao.length,50);assert.equal(new Set(mao.map(x=>x.id)).size,50);
// Same rule as the Ullasseu, TOUZI and OSOT passes: maomin-completion is the
// import snapshot, and a later visual review of the artwork may fill a subject
// it had to leave empty. It may never delete one, and a record it re-decided
// must say so in its evidence.
for(const item of mao){const f=data.files.find(x=>x.sourceId===item.id);assert(f && f.id===item.artworkId && f.artist==='artist-139' && f.originalFilename===item.name);assert.deepEqual(f.categories,item.categories.filter(category=>category!=='ai'));
 const visual=visualNamingSubjects[f.id];
 if(visual){for(const s of item.subjects)assert(visual.includes(s),f.id+' dropped a reviewed subject');assert(f.subjects.length>=item.subjects.length);assert(f.classificationEvidence&&f.classificationEvidence.startsWith('visual review of the individual image'),'a re-decided record must say it was reviewed visually: '+f.id);}
 else assert.deepEqual(f.subjects,item.subjects);
 assert(!f.categories.includes('ai') && f.method==='collection-labelled AI' && f.hideOriginalFilename && !f.volume);assert(/^[0-9a-f]{32}$/.test(item.md5));assert(['1IOsfbxfyACTh3c9H4632pTvEfov8ZIGh','1T1R7asaIvOQLi-W_Cmp5H67vy3ChHRTf'].includes(item.parents[0]));}
assert.equal(data.files.filter(f=>f.artist==='artist-139').length,51);
const maoSnapshot=JSON.parse(fs.readFileSync('research/art/manifest/maomin-current-ids.json','utf8'));
const maoIds=Object.values(maoSnapshot.imageIdsByParent).flat();
assert.equal(maoIds.length,51);assert.equal(new Set(maoIds).size,51);
assert.deepStrictEqual(new Set(maoIds),new Set(data.files.filter(f=>f.artist==='artist-139').map(f=>f.sourceId)));
for(const item of mao)assert(maoSnapshot.imageIdsByParent[item.parents[0]].includes(item.id));
const mcHouses=fs.readFileSync('research/art/manifest/mcrenzu-gu-houses.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(mcHouses.length,14);assert.equal(new Set(mcHouses.map(x=>x.id)).size,14);
for(const item of mcHouses){const f=data.files.find(x=>x.sourceId===item.id);assert(f && f.id===item.artworkId && f.artist==='artist-099' && f.originalFilename===item.name);assert.deepEqual(f.categories,item.categories);assert.deepEqual(f.subjects,item.subjects);assert(f.categories.includes('gu-houses') && f.hideOriginalFilename && !f.volume);assert(/^[0-9a-f]{32}$/.test(item.md5));assert.equal(item.parents[0],'1l0E4tUD1HqCfeJBcxwr9n1f6cZgHuaL8');}
for(const [name,count] of [['gu-domains',14],['beasts',22],['other',16],['killer-moves',25],['gu-a',16],['gu-b',9],['gu-c',24],['gu-d',25],['gu-e',25],['gu-f',16],['characters-a',20],['characters-b',20],['characters-c',20],['characters-d',20],['characters-e',20],['characters-f',20],['characters-g',20],['characters-h',20],['characters-i',20],['characters-j',20],['characters-k',6]]){
 const rows=fs.readFileSync(`research/art/manifest/mcrenzu-${name}.jsonl`,'utf8').trim().split('\n').map(JSON.parse);
 assert.equal(rows.length,count);assert.equal(new Set(rows.map(x=>x.id)).size,count);
 for(const item of rows){const f=data.files.find(x=>x.sourceId===item.id);assert(f && f.id===item.artworkId && f.artist==='artist-099' && f.originalFilename===item.name);assert.deepEqual(f.categories,item.categories);
  // These manifests recorded what a filename and a thumbnail settled: a category,
  // and often no subject at all. A later read of the artwork may fill a subject --
  // it may never drop one the manifest found. The category stays the manifest's.
  const visual=visualNamingSubjects[f.id];
  if(visual){
   for(const s of item.subjects)assert(visual.includes(s),f.id+' dropped a reviewed subject');
   assert(visual.length>=item.subjects.length);
   assert(f.classificationEvidence&&f.classificationEvidence.startsWith('visual review of the individual image'),'a re-decided record must say it was reviewed visually: '+f.id);
  }
  else assert.deepEqual(f.subjects,item.subjects);
  assert(f.hideOriginalFilename && !f.volume);assert(/^[0-9a-f]{32}$/.test(item.md5));}
}
assert.equal(data.files.filter(f=>f.artist==='artist-099').length,415);
assert(data.files.some(f=>f.volume==='volume-1'&&f.placementEvidence==='source filename'));
for(const name of ['research','google_drive','tests','scripts'])assert(!fs.existsSync('dist/'+name));
console.log(`PASS: ${data.artists.length} artist records, ${data.artists.filter(a=>a.folderId).length} reconciled folder links, ${data.files.length} image records, categories, variants, source evidence and private-export isolation`);
const pakPortraitReview=fs.readFileSync('research/art/manifest/pakawad-portrait-review.jsonl','utf8').trim().split('\n').map(JSON.parse);
const chunReview=fs.readFileSync('research/art/manifest/chuntian-editorial-review.jsonl','utf8').trim().split('\n').map(JSON.parse);
const reviewedPortraitIds=new Set([...pakPortraitReview,...chunReview].map(item=>item.id));
const pakRoot=fs.readFileSync('research/art/manifest/pakawad-root-batch.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(pakRoot.length,32);assert.equal(new Set(pakRoot.map(x=>x.id)).size,32);
for(const item of pakRoot){const f=data.files.find(x=>x.sourceId===item.id);assert(f && f.artist==='artist-102' && f.id===item.artworkId && f.originalFilename===item.name);assert(f.hideOriginalFilename && !f.volume);assert.equal(item.parents[0],'1oy1qMKiUihY39hkS2z8EYaz1zKk82X1z');assert(f.subjects.length===0 || reviewedPortraitIds.has(f.id) || f.classificationEvidence.startsWith('visual review of the individual image'),`${f.id} claims a subject with no reviewer evidence`);assert(/^[0-9a-f]{32}$/.test(item.md5));}
assert.equal(data.files.filter(f=>f.artist==='artist-102').length,124);

const completed=fs.readFileSync('research/art/manifest/pakawad-chuntian-completion.jsonl','utf8').trim().split('\n').map(JSON.parse);
assert.equal(completed.length,169);assert.equal(new Set(completed.map(x=>x.id)).size,169);
for(const item of completed){const f=data.files.find(x=>x.sourceId===item.id);assert(f && f.artist===item.artist && f.id===item.artworkId && f.originalFilename===item.name);assert(f.hideOriginalFilename && !f.volume);assert(f.subjects.length===0 || reviewedPortraitIds.has(f.id) || f.classificationEvidence.startsWith('visual review of the individual image'),`${f.id} claims a subject with no reviewer evidence`);assert(/^[0-9a-f]{32}$/.test(item.md5));}
assert.equal(completed.filter(x=>x.artist==='artist-102').length,91);assert.equal(completed.filter(x=>x.artist==='artist-108').length,78);
assert.equal(data.files.filter(f=>f.artist==='artist-108').length,79);

assert.equal(pakPortraitReview.length,15);
for(const item of pakPortraitReview){const f=data.files.find(x=>x.id===item.id);assert(f && f.artist==='artist-102' && f.sourceId===item.sourceId);assert.deepStrictEqual(f.subjects,item.subjects);assert.deepStrictEqual(f.categories,item.categories);assert.equal(f.volume,null);}

assert.equal(chunReview.length,51);
for(const item of chunReview){const f=data.files.find(x=>x.id===item.id);assert(f && f.artist==='artist-108' && f.sourceId===item.sourceId);assert.deepStrictEqual(f.subjects,item.subjects);assert.deepStrictEqual(f.categories,item.categories);assert.equal(f.volume,null);}

const chunSnapshot=JSON.parse(fs.readFileSync('research/art/manifest/chuntian-current-ids.json','utf8'));
assert.equal(new Set(chunSnapshot.imageIds).size,79);
assert.deepStrictEqual(new Set(chunSnapshot.imageIds),new Set(data.files.filter(f=>f.artist==='artist-108').map(f=>f.sourceId)));
const mcSnapshot=JSON.parse(fs.readFileSync('research/art/manifest/mcrenzu-current-partial-ids.json','utf8'));
const mcIds=[...Object.values(mcSnapshot.folders).flat(),mcSnapshot.rootImageId];
assert.equal(mcIds.length,415);assert.equal(new Set(mcIds).size,415);
assert.deepStrictEqual(new Set(mcIds),new Set(data.files.filter(f=>f.artist==='artist-099').map(f=>f.sourceId)));
const mcByParent={...mcSnapshot.folders,[mcSnapshot.rootFolder]:[mcSnapshot.rootImageId]};
for(const name of ['gu-houses','gu-domains','beasts','other','killer-moves','gu-a','gu-b','gu-c','gu-d','gu-e','gu-f','characters-a','characters-b','characters-c','characters-d','characters-e','characters-f','characters-g','characters-h','characters-i','characters-j','characters-k']){
 for(const item of fs.readFileSync(`research/art/manifest/mcrenzu-${name}.jsonl`,'utf8').trim().split('\n').map(JSON.parse))assert(mcByParent[item.parents[0]].includes(item.id));
}
const pakSnapshot=JSON.parse(fs.readFileSync('research/art/manifest/pakawad-current-ids.json','utf8'));
const pakIds=Object.values(pakSnapshot.imageIdsByParent).flat();
assert.equal(pakIds.length,124);assert.equal(new Set(pakIds).size,124);
assert.deepStrictEqual(new Set(pakIds),new Set(data.files.filter(f=>f.artist==='artist-102').map(f=>f.sourceId)));
for(const item of [...pakRoot,...completed.filter(x=>x.artist==='artist-102')])assert(pakSnapshot.imageIdsByParent[item.parents[0]].includes(item.id));
const touziSnapshot=JSON.parse(fs.readFileSync('research/art/manifest/touzi-current-ids.json','utf8'));
const touziFreshIds=Object.values(touziSnapshot.imageIdsByParent).flat();
assert.equal(touziFreshIds.length,63);assert.equal(new Set(touziFreshIds).size,63);
assert.deepStrictEqual(new Set(touziFreshIds),new Set(data.files.filter(f=>f.artist==='artist-103').map(f=>f.sourceId)));
const touziFreshInventory=JSON.parse(fs.readFileSync('research/art/manifest/touzi-inventory.json','utf8'));
for(const folder of touziFreshInventory.folders)assert.deepStrictEqual(new Set(touziSnapshot.imageIdsByParent[folder.id]),new Set(folder.fileIds));
for(const [artist,stem,count] of [['artist-104','ullaseu',109],['artist-112','ruiguang',155],['artist-116','diouer',92]]){
 const snapshot=JSON.parse(fs.readFileSync(`research/art/manifest/${stem}-current-ids.json`,'utf8'));
 const inventory=JSON.parse(fs.readFileSync(`research/art/manifest/${stem}-inventory.json`,'utf8'));
 const ids=Object.values(snapshot.imageIdsByParent).flat();
 assert.equal(ids.length,count);assert.equal(new Set(ids).size,count);
 assert.deepStrictEqual(new Set(ids),new Set(data.files.filter(f=>f.artist===artist).map(f=>f.sourceId)));
 for(const folder of inventory.folders)assert.deepStrictEqual(new Set(snapshot.imageIdsByParent[folder.id]),new Set(folder.fileIds));
}

// Candidate 新邻星 import: preserve distinct Drive IDs and conservative scene labels.
const xinImport=JSON.parse(fs.readFileSync('research/art/manifest/xinlinxing-import.json','utf8'));
assert.equal(xinImport.files.length,8);
assert.equal(new Set(xinImport.files.map(x=>x.id)).size,8);
for(const item of xinImport.files){
 const f=data.files.find(x=>x.id===item.artworkId);
 assert(f && f.artist==='artist-154' && f.sourceId===item.id && f.originalFilename===item.name);
 assert.deepEqual(item.parents,[xinImport.rootFolder]);assert(/^[0-9a-f]{32}$/.test(item.md5));
 // The import snapshot keeps its own evidence string unless a later visual
 // review re-decided the record; that pass has to say it looked at the picture.
 assert(f.hideOriginalFilename);
 assert(f.classificationEvidence==='collection filename and image review'
   || f.classificationEvidence.startsWith('visual review of the individual image'),f.id+' claims a review it does not record');
}
// Two of these were left blank because their filenames name a matchup the
// pictures do not show. Every plate now carries a name, and the honest one is
// the record's own title: the serpent and the vine-haired giant are what the
// frames actually contain, so the filename's claim is still not asserted.
assert.deepEqual(data.files.find(f=>f.id==='art-797315214ef968c7').subjects,['An encounter in the mountains'],'the plate keeps its own title, not the filename matchup');
assert.equal(data.files.find(f=>f.id==='art-797315214ef968c7').placementEvidence,'source filename');
assert.deepEqual(data.files.find(f=>f.id==='art-e5a283aaf5212fb9').subjects,['A battle, part 2'],'the plate keeps its own title, not the filename matchup');
assert.deepEqual(data.files.find(f=>f.id==='art-64073781bdfb8bef').related,['art-e5a283aaf5212fb9']);

// Creator-post links are assigned only to manually compared artwork.
const creatorMatches={
 'art-797144f9c9f3134a':'https://ullaseu.artstation.com/projects/EzYZln',
 'winter-gathering':'https://ullaseu.artstation.com/projects/Nq2l2z',
 'art-2af823c1931b293e':'https://ullaseu.artstation.com/projects/oJ04yB',
 'art-a7607e84cdcb22b1':'https://ullaseu.artstation.com/projects/OvwgZv',
 'art-6623b39e12707236':'https://ullaseu.artstation.com/projects/vbG2XY',
 'art-1f605b8e7c9bd392':'https://ullaseu.artstation.com/projects/dy6qlx',
 'art-28b494e94d649bae':'https://ullaseu.artstation.com/projects/6Lve9V',
 'pakawad-limitless':'https://ibispaint.com/art/700816573/',
 'art-35d82e4632eee497':'https://ibispaint.com/art/165956781/'
};
const followupMatches=JSON.parse(fs.readFileSync('research/art/manifest/creator-post-matches-followup.json','utf8'));
assert.equal(followupMatches.length,15);assert.equal(new Set(followupMatches.map(x=>x.artworkId)).size,15);
for(const item of followupMatches){assert(!creatorMatches[item.artworkId]);const f=data.files.find(f=>f.id===item.artworkId);assert(f && f.artist==='artist-104' && f.creatorSource===item.creatorSource);assert(/^https:\/\/ullaseu\.artstation\.com\/projects\//.test(item.creatorSource));}
const namingMatches=JSON.parse(fs.readFileSync('research/art/manifest/creator-post-matches-naming-2026-11.json','utf8'));
assert.equal(namingMatches.length,6);assert.equal(new Set(namingMatches.map(x=>x.artworkId)).size,6);
for(const item of namingMatches){assert(!creatorMatches[item.artworkId] && !followupMatches.some(x=>x.artworkId===item.artworkId));const f=data.files.find(f=>f.id===item.artworkId);assert(f && f.artist==='artist-104' && f.creatorSource===item.creatorSource);assert(item.indexedCreatorImage);}
const sceneMatches=JSON.parse(fs.readFileSync('research/art/manifest/creator-post-matches-scenes-2026-11.json','utf8'));
assert.equal(sceneMatches.length,10); assert.equal(new Set(sceneMatches.map(x=>x.artworkId)).size,10);
for(const item of sceneMatches){const f=data.files.find(f=>f.id===item.artworkId);assert(f && f.artist==='artist-104' && f.creatorSource===item.creatorSource && f.creatorTitle===item.creatorTitle);assert(item.comparison && item.indexedCreatorImage);assert(!followupMatches.some(x=>x.artworkId===item.artworkId) && !namingMatches.some(x=>x.artworkId===item.artworkId) && !creatorMatches[item.artworkId]);}
const osotCovers=JSON.parse(fs.readFileSync('research/art/manifest/creator-post-matches-osot-covers-2026-11.json','utf8'));
assert.equal(osotCovers.length,8);assert.equal(new Set(osotCovers.map(x=>x.artworkId)).size,8);
for(const item of osotCovers){const f=data.files.find(f=>f.id===item.artworkId), pub=ctx.window.GZR_GALLERY.files.find(f=>f.id===item.artworkId);assert(f && f.artist==='artist-101' && f.creatorSource===item.creatorSource && f.creatorTitle===item.creatorTitle);assert.equal(pub.creatorSource,item.creatorSource);assert.equal(pub.creatorTitle,item.creatorTitle);assert(item.coverImage && item.comparison);assert(!sceneMatches.some(x=>x.artworkId===item.artworkId) && !followupMatches.some(x=>x.artworkId===item.artworkId) && !namingMatches.some(x=>x.artworkId===item.artworkId) && !creatorMatches[item.artworkId]);}
const extraMatches=JSON.parse(fs.readFileSync('research/art/manifest/creator-post-matches-extra-2026-11.json','utf8'));
assert.equal(extraMatches.length,1);assert.equal(new Set(extraMatches.map(x=>x.artworkId)).size,extraMatches.length);
for(const item of extraMatches){const f=data.files.find(f=>f.id===item.artworkId), pub=ctx.window.GZR_GALLERY.files.find(f=>f.id===item.artworkId);assert(f && f.artist==='artist-104' && f.creatorSource===item.creatorSource && f.creatorTitle===item.creatorTitle);assert.equal(pub.creatorSource,item.creatorSource);assert.equal(pub.creatorTitle,item.creatorTitle);assert(item.indexedCreatorImage && item.comparison);assert(!osotCovers.some(x=>x.artworkId===item.artworkId) && !sceneMatches.some(x=>x.artworkId===item.artworkId) && !followupMatches.some(x=>x.artworkId===item.artworkId) && !namingMatches.some(x=>x.artworkId===item.artworkId) && !creatorMatches[item.artworkId]);}
assert.equal(data.files.filter(f=>f.creatorSource).length,Object.keys(creatorMatches).length+followupMatches.length+namingMatches.length+sceneMatches.length+osotCovers.length+extraMatches.length);
const titles=JSON.parse(fs.readFileSync('research/art/manifest/creator-project-titles-2026-11.json','utf8'));assert.equal(titles.length,30);assert.equal(new Set(titles.map(x=>x.artworkId)).size,30);
for(const item of titles){const f=data.files.find(f=>f.id===item.artworkId);const publicFile=ctx.window.GZR_GALLERY.files.find(f=>f.id===item.artworkId);assert(f && f.creatorSource===item.creatorSource && f.creatorTitle===item.creatorTitle);assert.equal(publicFile.creatorTitle,item.creatorTitle);}
assert.equal(data.files.filter(f=>f.creatorTitle).length,titles.length+sceneMatches.length+osotCovers.length+extraMatches.length);
const contexts=JSON.parse(fs.readFileSync('research/art/manifest/creator-scene-context-2026-11.json','utf8'));
const series=JSON.parse(fs.readFileSync('research/art/manifest/collection-series-context-2026-11.json','utf8'));
assert.equal(contexts.length,19);assert.equal(series.length,223);
for(const item of contexts){const f=data.files.find(f=>f.id===item.artworkId), pub=ctx.window.GZR_GALLERY.files.find(f=>f.id===item.artworkId);assert(f.creatorSource===item.creatorSource && f.creatorScene===item.creatorScene && pub.creatorScene===item.creatorScene);if(item.creatorAssetTitle)assert(f.creatorAssetTitle===item.creatorAssetTitle && pub.creatorAssetTitle===item.creatorAssetTitle);}
for(const item of series){const f=data.files.find(f=>f.id===item.artworkId), pub=ctx.window.GZR_GALLERY.files.find(f=>f.id===item.artworkId);assert(!f.creatorSource && f.collectionSeries===item.collectionSeries && pub.collectionSeries===item.collectionSeries);}
assert.equal(data.files.filter(f=>f.creatorScene).length,contexts.length);assert.equal(data.files.filter(f=>f.collectionSeries).length,series.length);
assert(data.files.find(f=>f.id==='winter-gathering').subjects.includes('Blood Skull Gu'));assert(data.files.find(f=>f.id==='winter-gathering').categories.includes('gu'));
for(const [a,b] of [['art-3e9c1bb3054b4077','art-429c8f602254b072'],['art-429c8f602254b072','art-3e9c1bb3054b4077']])assert(data.files.find(f=>f.id===a).related.includes(b));

for(const [id,source] of Object.entries(creatorMatches)){
 const file=data.files.find(f=>f.id===id);assert(file && file.creatorSource===source);
 assert.equal(ctx.window.GZR_GALLERY.files.find(f=>f.id===id).creatorSource,source);
}
