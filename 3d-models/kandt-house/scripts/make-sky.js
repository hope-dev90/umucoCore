// Generates viewer/env/sky.hdr: a small procedural equirectangular sky in Radiance
// RGBE format, used for image-based lighting in preview.html. No downloads.
//   npm run sky
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SUN_DIR = norm([0.45, 0.72, 0.55]);   // keep in sync with preview.html
const W = 512, H = 256;

function norm(v) { const l = Math.hypot(...v); return v.map((x) => x / l); }
const mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

const zenith = [0.16, 0.32, 0.72], horizon = [0.78, 0.86, 0.95], ground = [0.20, 0.19, 0.15];
const buf = Buffer.alloc(W * H * 4);
for (let r = 0; r < H; r++) {
  const v = 1 - (r + 0.5) / H;                       // three.js equirect: v = asin(y)/PI + 0.5, top row = v 1
  const lat = (v - 0.5) * Math.PI;
  for (let c = 0; c < W; c++) {
    const u = (c + 0.5) / W;
    const lon = (u - 0.5) * 2 * Math.PI;             // u = atan2(z, x)/(2PI) + 0.5
    const d = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
    let col;
    if (d[1] >= 0) {
      const t = Math.pow(1 - d[1], 3);
      col = mixc(zenith, horizon, t).map((x) => x * 1.4);
    } else {
      const t = Math.min(1, -d[1] * 6);
      col = mixc(horizon.map((x) => x * 0.9), ground, t);
    }
    const cosA = d[0] * SUN_DIR[0] + d[1] * SUN_DIR[1] + d[2] * SUN_DIR[2];
    const glow = Math.pow(Math.max(cosA, 0), 64) * 2.5 + Math.pow(Math.max(cosA, 0), 8) * 0.25;
    const disc = cosA > 0.9996 ? 40 : 0;
    col = col.map((x, i) => x + (glow + disc) * [1.0, 0.92, 0.8][i]);
    const m = Math.max(...col), o = (r * W + c) * 4;
    if (m < 1e-32) continue;
    const e = Math.ceil(Math.log2(m) + 1e-9), s = 256 / Math.pow(2, e);
    buf[o] = Math.min(255, col[0] * s); buf[o + 1] = Math.min(255, col[1] * s); buf[o + 2] = Math.min(255, col[2] * s); buf[o + 3] = e + 128;
  }
}
const header = Buffer.from(`#?RADIANCE\n# Procedural sky for the Kandt House preview\nFORMAT=32-bit_rle_rgbe\n\n-Y ${H} +X ${W}\n`, 'ascii');
const out = path.join(root, 'viewer/env/sky.hdr');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat([header, buf]));
console.log(`viewer/env/sky.hdr ${W}x${H}, sun direction ${SUN_DIR.map((x) => x.toFixed(3)).join(', ')}`);
