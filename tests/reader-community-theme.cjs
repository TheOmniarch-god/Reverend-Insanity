'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const reader=fs.readFileSync('reader/reader.css','utf8');
assert.match(reader,/html\[data-reader-theme="night"\] #reader-comments \.live-community-signin a\.live-community-button:any-link/);
assert.match(reader,/background:var\(--accent\)/);
assert.match(reader,/color:#17120b!important/);
console.log('PASS: night Reader sign-in uses Reader theme instead of the light wiki rule');
