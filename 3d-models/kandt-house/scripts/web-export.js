// Builds the web versions of the model used by the UmucoCore Tourism app:
//   high: textures ≤1024 px WebP, meshopt-compressed geometry
//   low:  textures ≤512 px WebP (phones and low-end devices)
// Usage: node scripts/web-export.js <input.glb> <outDir>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const [input = 'assets/museum.glb', outDir = 'build/web'] = process.argv.slice(2);
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
});
fs.mkdirSync(outDir, { recursive: true });

for (const [name, size, quality] of [['kandt-house-high', 1024, 82], ['kandt-house-low', 512, 76]]) {
  const doc = await io.read(input);
  await doc.transform(
    dedup(),
    prune({ keepLeaves: true, keepExtras: true }), // hotspots are empty marker nodes
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [size, size], quality }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  const out = path.join(outDir, `${name}.glb`);
  await io.write(out, doc);
  console.log(out, (fs.statSync(out).size / 1048576).toFixed(2), 'MB');
}
