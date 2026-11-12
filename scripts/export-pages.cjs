#!/usr/bin/env node
// Export only public website assets. No dependencies or network access required.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
require('./build-gallery-data.cjs');
const out = path.join(root, 'dist');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const context = {
  window: {addEventListener() {}},
  document: {addEventListener() {}},
  location: {pathname: '/', hash: ''}, history: {}
};
vm.createContext(context);
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  if (!/\bsrc\s*=/.test(match[1]) && match[2].includes('window.OMNIARCH_')) {
    vm.runInContext(match[2], context, {timeout: 1000});
  }
}
vm.runInContext(fs.readFileSync(path.join(root, 'js/gallery-data.js'), 'utf8'), context, {timeout: 1000});
// Run the same chapter/category generation as the browser, before DOM rendering.
const marker = '  /* ---- growth counters on the main page ---- */';
if (!app.includes(marker)) throw new Error('Route generation boundary changed; review exporter.');
vm.runInContext(app.split(marker)[0] + '\n})();', context, {timeout: 1000});
const articles = context.window.OMNIARCH_ARTICLES;
if (!articles || !Object.keys(articles).length) throw new Error('No article routes found');
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
for (const name of ['index.html', 'chooser.html', 'assets', 'css', 'js', 'wiki', 'robots.txt', 'sitemap.xml']) {
  fs.cpSync(path.join(root, name), path.join(out, name), {recursive: true});
}
let generated = 0;
for (const slug of Object.keys(articles)) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Unsafe route: ${slug}`);
  const target = path.join(out, 'wiki', slug, 'index.html');
  if (!fs.existsSync(target)) {
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, html);
    generated++;
  }
}
// GitHub Pages has no server-side redirect rules. Give every former Images
// address a small redirect page, so existing deep links work on direct loads
// without duplicating the full app shell. JavaScript retains query and hash;
// the meta refresh and ordinary link also work when JavaScript is disabled.
let aliases = 0;
for (const slug of Object.keys(articles)) {
  if (slug !== 'gallery' && !slug.startsWith('gallery-')) continue;
  const oldSlug = slug.replace(/^gallery/, 'images');
  const target = '/wiki/' + slug + '/';
  const alias = path.join(out, 'wiki', oldSlug, 'index.html');
  fs.mkdirSync(path.dirname(alias), {recursive: true});
  fs.writeFileSync(alias, '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="robots" content="noindex"><link rel="canonical" href="https://www.reverendinsanity.com.ng' + target + '">' +
    '<meta http-equiv="refresh" content="0; url=' + target + '">' +
    '<title>Gallery</title><script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash);</script>' +
    '</head><body><p>This page has moved to <a href="' + target + '">Gallery</a>.</p></body></html>\n');
  aliases++;
}
for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  const directory = path.join(out, 'wiki', 'atoz', letter);
  fs.mkdirSync(directory, {recursive: true});
  fs.writeFileSync(path.join(directory, 'index.html'), html);
}
// Unknown routes still load the client router; GitHub returns HTTP 404 for these.
fs.writeFileSync(path.join(out, '404.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
// Enable only at custom-domain cutover, not for the github.io smoke test.
if (process.argv.includes('--custom-domain')) {
  fs.writeFileSync(path.join(out, 'CNAME'), 'reverendinsanity.com.ng\n');
}
console.log(`Exported ${Object.keys(articles).length} article routes (${generated} new shells) and ${aliases} legacy Gallery redirects to dist/`);
