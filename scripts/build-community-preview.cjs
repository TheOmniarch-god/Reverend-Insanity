'use strict';
// Build an isolated prototype from the public export. Never run in the publisher.
const fs=require('node:fs');const {execFileSync}=require('node:child_process');
execFileSync(process.execPath,['scripts/export-pages.cjs'],{stdio:'inherit'});
fs.copyFileSync('community/integrated-preview.css','dist/community-demo.css');
fs.appendFileSync('dist/js/app.js','\n'+fs.readFileSync('community/integrated-preview.js','utf8'));
console.log('Community concept integrated into dist/ for local preview only.');
