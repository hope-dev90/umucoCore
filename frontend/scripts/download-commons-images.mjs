// Downloads the Wikimedia Commons photos used by the app into public/images/commons/
// so pages load them from our own server instead of upload.wikimedia.org.
// Usage (from frontend/): node scripts/download-commons-images.mjs
// Re-run after adding a commons(...) image to src/data/sectorImages.js.
// Files that already exist are skipped. Licences and credits stay in sectorImages.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { commonsLocalName } from '../src/data/commonsLocal.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '..', 'public', 'images', 'commons');
const src = fs.readFileSync(path.join(here, '..', 'src', 'data', 'sectorImages.js'), 'utf8');

// Every commons('a/ab', 'File.jpg'[, width]) call in sectorImages.js.
const items = [...src.matchAll(/commons\('([^']+)',\s*'([^']+)'(?:,\s*(\d+))?\)/g)]
  .map(([, p, file, w]) => ({ p, file, width: Number(w || 960) }));

fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
for (const { p, file, width } of items) {
  const name = commonsLocalName(file, width);
  const dest = path.join(outDir, name);
  if (fs.existsSync(dest)) { console.log('skip ', name); continue; }
  const url = `https://upload.wikimedia.org/wikipedia/commons/thumb/${p}/${file}/${width}px-${file}`;
  let res;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      res = await fetch(url, { headers: { 'User-Agent': 'UmucoCore-image-sync/1.0 (static asset download)' } });
    } catch (err) {                                   // slow or dropped connection: wait and retry
      res = { ok: false, status: err.cause?.code || 'network' };
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (res.status !== 429) break;
    await sleep(3000 * (attempt + 1));
  }
  if (!res.ok) { console.error('FAIL ', res.status, file); failed++; continue; }
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log('saved', name, Math.round(fs.statSync(dest).size / 1024) + ' KB');
  await sleep(700);
}
if (failed) { console.error(`${failed} download(s) failed`); process.exitCode = 1; }
