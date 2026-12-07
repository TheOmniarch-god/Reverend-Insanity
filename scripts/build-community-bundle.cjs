'use strict';
const fs=require('node:fs'), path=require('node:path');
const esbuild=require('../community/node_modules/esbuild');
async function build(){
 const root=path.resolve(__dirname,'..');
 const result=await esbuild.build({absWorkingDir:root,entryPoints:['community/site-comments-entry.js'],bundle:true,minify:true,format:'iife',target:'es2020',write:false});
 // Escape whitespace within the SDK's multiline base64-alphabet template literal.
 // The resulting JavaScript string is identical, without trailing whitespace in git.
 return result.outputFiles[0].text.replace(/=` \t\n/g,'=`\\x20\\x09\n');
}
if(require.main===module)build().then(text=>{fs.writeFileSync(path.resolve(__dirname,'../js/community-comments.js'),text);console.log('Built production comment bundle');}).catch(e=>{console.error(e);process.exitCode=1});
module.exports=build;
