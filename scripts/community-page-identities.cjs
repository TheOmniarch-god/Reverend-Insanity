'use strict';
// Planning-stage registry, not an authorization mechanism or public API.
// Production must resolve and enforce these identities on the trusted backend.
const manifest = require('../community/page-identities.json');
const trustedOrigins = new Set(['https://www.reverendinsanity.com.ng', 'https://reverendinsanity.com.ng']);
const pathPattern = /^\/wiki\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/;
const idPattern = /^wiki-[a-z0-9]+(?:-[a-z0-9]+)*$/;
function buildIndex(pages) {
  const index = new Map(), ids = new Set();
  for (const page of pages) {
    if (!idPattern.test(page.id) || ids.has(page.id)) throw new Error('Invalid or duplicate page ID: ' + page.id);
    if (!Array.isArray(page.aliases)) throw new Error('Aliases must be an array: ' + page.id);
    ids.add(page.id);
    for (const path of [page.canonicalPath, ...page.aliases]) {
      if (typeof path !== 'string' || !pathPattern.test(path) || index.has(path)) throw new Error('Invalid or duplicate page path: ' + path);
      index.set(path, Object.freeze({id: page.id, canonicalPath: page.canonicalPath}));
    }
  }
  return index;
}
const index = buildIndex(manifest.pages);
function resolvePage(input) {
  if (typeof input !== 'string' || !input || input.trim() !== input || /[\\%\x00-\x20\x7f]/.test(input)) return null;
  // Accept local absolute paths and explicit trusted HTTPS URLs only. Reject
  // protocol-relative URLs and path traversal before URL normalization.
  let rawPath;
  if (input.startsWith('/') && !input.startsWith('//')) {
    rawPath = input.split(/[?#]/, 1)[0];
  } else {
    const match = /^(https:\/\/[^/?#]+)(\/[^?#]*)?(?:[?#]|$)/.exec(input);
    if (!match || !trustedOrigins.has(match[1])) return null;
    rawPath = match[2] || '/';
  }
  if (!rawPath.endsWith('/')) rawPath += '/';
  return pathPattern.test(rawPath) ? index.get(rawPath) || null : null;
}
module.exports = {buildIndex, resolvePage, pages: manifest.pages.map(p => ({...p, aliases: [...p.aliases]}))};
