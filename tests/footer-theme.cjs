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

const mobile=css.slice(css.lastIndexOf("@media(max-width:720px){",css.lastIndexOf("/* Light is paper and red")),css.lastIndexOf("/* Light is paper and red"));
assert(mobile.includes("padding-bottom:0 !important")&&mobile.includes(".tg-footer-panel{padding-bottom:calc(1.8rem + 64px + env(safe-area-inset-bottom,0px)) !important}"),"all pages keep mobile navigation clearance inside the footer artwork");
console.log("PASS: mobile footer artwork extends to the bottom on all pages");
