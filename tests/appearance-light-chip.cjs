'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const css = fs.readFileSync('css/main.css', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
for (const theme of ['light', 'dark']) {
  for (const selected of [false, true]) {
    const dom = new JSDOM(`<html data-theme="${theme}"><head><style>${css}</style></head><body><div class="seg" data-pref="color"><button data-v="light" class="${selected ? 'on' : ''}">Light</button></div></body></html>`);
    const style = dom.window.getComputedStyle(dom.window.document.querySelector('button'));
    assert.equal(style.backgroundColor, 'rgb(255, 255, 255)');
    assert.equal(style.color, 'rgb(32, 33, 36)');
    dom.window.close();
  }
}
assert(html.includes('main.css?v=appearance-light-chip-432'));
console.log('PASS: Light appearance button stays white and legible in either theme');
