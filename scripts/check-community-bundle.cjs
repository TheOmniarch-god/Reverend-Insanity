'use strict';
const fs=require('node:fs'),build=require('./build-community-bundle.cjs');
build().then(text=>{if(text!==fs.readFileSync('js/community-comments.js','utf8'))throw new Error('Comment bundle is stale. Run npm run build:comments --prefix community and commit the result.');console.log('PASS: production comment bundle matches source and page registry');}).catch(e=>{console.error(e);process.exitCode=1});
