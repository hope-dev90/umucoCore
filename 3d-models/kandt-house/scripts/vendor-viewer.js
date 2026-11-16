// Copies the three.js files the preview needs from node_modules into ./viewer
// so preview.html works fully offline (no CDN).   npm run vendor
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const three = path.join(root, 'node_modules/three');
const files = {
  'build/three.module.min.js': 'three.module.min.js',
  'examples/jsm/controls/OrbitControls.js': 'addons/controls/OrbitControls.js',
  'examples/jsm/loaders/GLTFLoader.js': 'addons/loaders/GLTFLoader.js',
  'examples/jsm/utils/BufferGeometryUtils.js': 'addons/utils/BufferGeometryUtils.js',
  'examples/jsm/loaders/RGBELoader.js': 'addons/loaders/RGBELoader.js',
  'LICENSE': 'LICENSE-three.txt',
};
for (const [from, to] of Object.entries(files)) {
  const dest = path.join(root, 'viewer', to);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(three, from), dest);
  console.log(`viewer/${to}`);
}
