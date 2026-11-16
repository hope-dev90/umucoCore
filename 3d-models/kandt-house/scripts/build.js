// Runs the Blender build headlessly, then the optimiser and the validator.
//   npm run build        full quality -> assets/museum.glb
//   npm run build:fast   small textures, quick AO bake -> build/fast.glb
// Set BLENDER=/path/to/blender if Blender is not in a default location.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  process.env.BLENDER,
  'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe',
  '/Applications/Blender.app/Contents/MacOS/Blender',
  '/usr/bin/blender', '/snap/bin/blender',
].filter(Boolean);
const blender = candidates.find((p) => fs.existsSync(p)) || 'blender';
const extra = process.argv.slice(2);
console.log(`Using ${blender}`);
const r = spawnSync(blender, ['-b', '--factory-startup', '-P', path.join(root, 'blender/build_museum.py'), '--', ...extra], { stdio: 'inherit', cwd: root });
if (r.status !== 0) process.exit(r.status ?? 1);

const oi = extra.indexOf('--out');
const out = oi >= 0 ? path.resolve(root, extra[oi + 1]) : path.join(root, 'assets/museum.glb');
const o = spawnSync(process.execPath, [path.join(root, 'scripts/optimize.js'), out], { stdio: 'inherit' });
if (o.status !== 0) process.exit(o.status ?? 1);

const v = spawnSync(process.execPath, [path.join(root, 'scripts/validate.js'), out], { stdio: ['inherit', 'pipe', 'inherit'], encoding: 'utf8' });
const NL = String.fromCharCode(10);
console.log(v.stdout.split(NL).filter((l) => !l.includes('[INFO]')).join(NL));
process.exit(v.status ?? 1);
