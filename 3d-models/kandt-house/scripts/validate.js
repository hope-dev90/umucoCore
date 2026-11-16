// Validates assets/museum.glb with the Khronos glTF validator.
//   npm run validate            (exit code 1 on errors)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import validator from 'gltf-validator';

const file = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../assets/museum.glb'));
const report = await validator.validateBytes(new Uint8Array(fs.readFileSync(file)), {
  uri: path.basename(file),
  externalResourceFunction: () => Promise.reject(new Error('external resources not allowed')),
});
const { numErrors, numWarnings, numInfos, numHints, messages } = report.issues;
console.log(`glTF validator ${report.validatorVersion}: ${numErrors} errors, ${numWarnings} warnings, ${numInfos} infos, ${numHints} hints`);
for (const m of messages) console.log(`  [${['ERROR', 'WARNING', 'INFO', 'HINT'][m.severity]}] ${m.code} ${m.pointer ?? ''} ${m.message}`);
const i = report.info;
console.log(`  ${i.version} | ${i.drawCallCount} draw calls | ${i.totalVertexCount} vertices | ${i.totalTriangleCount} triangles | ${i.materialCount} materials | ${i.animationCount} animations`);
process.exit(numErrors > 0 ? 1 : 0);
