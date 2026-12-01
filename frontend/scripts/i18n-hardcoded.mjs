// Finds English text written straight into JSX (not through t()):
// text between tags, and placeholder / title / aria-label / alt attributes.
// Heuristic: at least two words with letters. Usage: node scripts/i18n-hardcoded.mjs [--json out.json]
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const files = [];
const walk = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { if (!/node_modules|__tests__|test|data/.test(name)) walk(p); }
    else if (/\.jsx$/.test(name)) files.push(p);
  }
};
walk(path.join(root, 'src'));

const hits = [];
const textRe = />\s*([A-Z][^<>{}\n]*?[a-z][^<>{}\n]*?)\s*</g;               // >Some text<
const attrRe = /\b(placeholder|title|aria-label|alt|label)=["']([^"'{}]*[a-z]{2,}[^"'{}]*)["']/g;
const fallbackRe = /\|\|\s*(['"`])([A-Z][^'"`]{3,}?)\1/g;                       // t('x') || 'English'

for (const f of files) {
  const rel = path.relative(root, f).replace(/\\/g, '/');
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    for (const m of line.matchAll(textRe)) {
      const s = m[1].trim();
      if (s.split(/\s+/).length >= 2 && !/^[A-Z0-9 &.,:%#/+\-]+$/.test(s)) hits.push({ file: rel, line: i + 1, kind: 'text', s });
    }
    for (const m of line.matchAll(attrRe)) {
      if (m[2].trim().split(/\s+/).length >= 2 || m[1] !== 'alt') hits.push({ file: rel, line: i + 1, kind: m[1], s: m[2] });
    }
  });
}
const byFile = {};
for (const h of hits) (byFile[h.file] ||= []).push(h);
const out = process.argv.indexOf('--json');
if (out > -1) fs.writeFileSync(process.argv[out + 1], JSON.stringify(byFile, null, 2));
const counts = Object.entries(byFile).map(([f, v]) => [f, v.length]).sort((a, b) => b[1] - a[1]);
console.log(`hard-coded strings: ${hits.length} in ${counts.length} files`);
for (const [f, n] of counts) console.log(String(n).padStart(4), f);
