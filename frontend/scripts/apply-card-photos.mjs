// Points card images in src/data/commonsImageCache.json at the local Commons photos
// listed in CARD_PHOTOS (src/data/sectorImages.js). Run after download-commons-images.mjs.
// Usage (from frontend/): node scripts/apply-card-photos.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { commonsLocalName } from '../src/data/commonsLocal.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, '..', 'src', 'data', 'sectorImages.js'), 'utf8');
const block = src.slice(src.indexOf('export const CARD_PHOTOS'));
const entries = [...block.matchAll(/^\s*("(?:[^"\\]|\\.)*"):\s*commons\('[^']+',\s*'([^']+)'(?:,\s*(\d+))?\)/gm)]
  .map(([, title, file, w]) => [JSON.parse(title), `/images/commons/${commonsLocalName(file, Number(w || 960))}`]);

const cachePath = path.join(here, '..', 'src', 'data', 'commonsImageCache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
const publicDir = path.join(here, '..', 'public');
let changed = 0;
for (const [title, local] of entries) {
  if (!fs.existsSync(path.join(publicDir, local))) throw new Error(`Not downloaded yet: ${local} (${title})`);
  if (cache[title] !== local) { cache[title] = local; changed++; }
}
cache._comment = 'Card title -> image. Local copies of Wikimedia Commons photos (credits in src/data/sectorImages.js, CARD_PHOTOS); two entries are embedded images.';
fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n');
const remote = Object.entries(cache).filter(([k, v]) => k !== '_comment' && /^https?:/.test(v)).map(([k]) => k);
console.log(`${entries.length} card photos, ${changed} updated; still remote: ${remote.length ? remote.join(', ') : 'none'}`);
