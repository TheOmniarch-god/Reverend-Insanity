(function(){var A=window.OMNIARCH_ARTICLES,D=window.GZR_GALLERY;function plain(id,title){A[id]={t:title,k:'Index',b:[],ib:[],see:[],cat:[],index:'art-library'};}plain('gallery-artists','Artists');plain('gallery-recent','Recent uploads');plain('gallery-mature','NSFW artwork (blurred)');// Keep internal catalogue IDs stable; public routes use names in every script.
var artistRoutes=Object.create(null),legacyRoutes=Object.create(null);
D.artists.forEach(function(a){
 var name=a.name.normalize('NFKC').toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
 if(!name)throw Error('Artist name cannot form a route: '+a.id);
 var route='gallery-artist-'+encodeURIComponent(name);
 if(artistRoutes[route])throw Error('Artist route collision: '+a.name);
 artistRoutes[route]=a.id;legacyRoutes['gallery-'+a.id]=route;
 plain(route,'Images by '+a.name);
});
window.GZR_ARTIST_ROUTES=artistRoutes;window.GZR_ARTIST_LEGACY_ROUTES=legacyRoutes;
window.GZR_ARTIST_ROUTE=function(id){return legacyRoutes['gallery-'+id];};D.categories.forEach(function(c){plain('gallery-'+c.id,c.title);});D.eventCollections.forEach(function(c){plain('gallery-'+c.id,c.title);});D.volumes.forEach(function(v){plain('gallery-volume-'+v.number,'Volume '+v.number+': '+v.title);});plain('gallery-volume-unassigned','Unassigned volume');var seen={},who={};D.artists.forEach(function(a){who[a.id]=a.name;});var taken={};Object.keys(A).forEach(function(k){taken[A[k].t]=1;});
D.files.forEach(function(f){seen[f.title]=(seen[f.title]||0)+1;});
// An artwork page inherits the collection's own filename as its title. Some of
// those filenames are also the name of a prose article ("The Legends of Ren Zu"
// is a chapter heading before it is a picture), and two pages must never answer
// to the same title. Where that happens the credited artist is added, which is
// a fact about the file, not an invented name.
D.files.forEach(function(f){var t=seen[f.title]>1?f.title+', '+who[f.artist]:f.title;
if(taken[t]){t=f.title+', '+who[f.artist];if(taken[t])t=t+' (artwork)';}
plain('gallery-file-'+f.id,t);});Array.from(new Set(D.files.flatMap(function(f){return f.subjects;}))).forEach(function(s){plain('gallery-subject-'+s.toLowerCase().replace(/[^a-z0-9]+/g,'-'), 'Images of '+s);});})();
