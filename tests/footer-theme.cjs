'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const css=fs.readFileSync('css/main.css','utf8'),html=fs.readFileSync('index.html','utf8');
const light=css.slice(css.lastIndexOf('/* The light theme has its own red-and-paper footer'));
for(const [pattern,message] of [
 [/html:not\(\[data-theme="dark"\]\) \.tg-footer-plate\{background:#efe0c6!important\}/,'cream light plate'],
 [/\.tg-footer-pill\{background:#8e2622!important/,'red light action'],
 [/\.tg-footer-col a\{color:#4a3a30!important/,'legible dark light-theme links'],
 [/\.tg-footer-panel\{background:linear-gradient\(180deg,#efe0c6/,'light transition into artwork'],
 [/\.logo-light\{display:inline-block!important\}/,'light logo visible'],
 [/\.logo-dark\{display:none!important\}/,'dark logo hidden'],
 ])assert(pattern.test(light),message);
assert(css.includes('html[data-theme="dark"] .tg-footer-plate{background:#14100c!important}'),'dark plate remains');
assert(html.includes('class="tg-footer-seal-img logo-light"')&&html.includes('class="tg-footer-seal-img logo-dark"'));
console.log('PASS: light footer uses red and cream; dark footer remains dark and gold');
