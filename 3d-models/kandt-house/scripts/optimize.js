// Post-export clean-up of the GLB written by Blender (run automatically by npm run build):
//  - drops TANGENT where the material has no normal map
//  - drops TEXCOORD_0 / TEXCOORD_1 where no texture reads them
//  - removes unused data and duplicate accessors
// Lossless for rendering; no compression extensions are added, so any glTF loader can read it.
//   node scripts/optimize.js [in.glb] [out.glb]
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup } from '@gltf-transform/functions';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const input = path.resolve(process.argv[2] || path.join(root, 'assets/museum.glb'));
const output = path.resolve(process.argv[3] || input);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(input);
const before = fs.statSync(input).size;

let tangents = 0, uvs = 0;
for (const mesh of doc.getRoot().listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const m = prim.getMaterial();
    const infos = m ? [
      [m.getBaseColorTexture(), m.getBaseColorTextureInfo()], [m.getNormalTexture(), m.getNormalTextureInfo()],
      [m.getOcclusionTexture(), m.getOcclusionTextureInfo()], [m.getMetallicRoughnessTexture(), m.getMetallicRoughnessTextureInfo()],
      [m.getEmissiveTexture(), m.getEmissiveTextureInfo()],
    ].filter(([t]) => t) : [];
    const used = new Set(infos.map(([, info]) => info.getTexCoord()));
    if (prim.getAttribute('TANGENT') && !(m && m.getNormalTexture())) { prim.setAttribute('TANGENT', null); tangents++; }
    for (const k of [0, 1]) {
      if (prim.getAttribute(`TEXCOORD_${k}`) && !used.has(k)) { prim.setAttribute(`TEXCOORD_${k}`, null); uvs++; }
    }
  }
}
await doc.transform(dedup(), prune({ keepLeaves: true, keepExtras: true }));
await io.write(output, doc);
const after = fs.statSync(output).size;
console.log(`optimize: removed ${tangents} tangent and ${uvs} UV attributes; ${(before / 1048576).toFixed(2)} MB -> ${(after / 1048576).toFixed(2)} MB`);
