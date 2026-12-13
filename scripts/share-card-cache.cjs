'use strict';
// The CI cache key must cover the card builder, fonts, catalogue, all artwork
// assets and the pinned Pillow version. The cache contains public JPEGs only.
const fs = require('node:fs');
const path = require('node:path');

function expectedIds(root, catalogue) {
  return catalogue.files.filter(f => {
    if (f.mature) return false;
    const candidate = f.thumbnail || f.image;
    if (!candidate) return false;
    const exists = rel => rel && fs.existsSync(path.join(root, rel.replace(/^\/+/, '')));
    return exists(candidate) || exists(f.image);
  }).map(f => f.id).sort();
}

function validCache(root, dir, catalogue) {
  try {
    const names = fs.readdirSync(dir).sort();
    const expected = expectedIds(root, catalogue).map(id => id + '.jpg').sort();
    if (names.length !== expected.length || names.some((name, i) => name !== expected[i])) return false;
    return names.every(name => {
      const file = path.join(dir, name), info = fs.lstatSync(file);
      if (!info.isFile() || info.isSymbolicLink() || info.size < 100) return false;
      const fd = fs.openSync(file, 'r'), start = Buffer.alloc(2), end = Buffer.alloc(2);
      try { fs.readSync(fd, start, 0, 2, 0); fs.readSync(fd, end, 0, 2, info.size - 2); }
      finally { fs.closeSync(fd); }
      return start[0] === 0xff && start[1] === 0xd8 && end[0] === 0xff && end[1] === 0xd9;
    });
  } catch (_) { return false; }
}
module.exports = {expectedIds, validCache};
