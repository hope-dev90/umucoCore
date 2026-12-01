// Translation audit: which keys used in the code are missing (or still English)
// in French and Kinyarwanda, and which keys are missing entirely.
// Usage: node scripts/i18n-audit.mjs [--json out.json]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const { translations } = await import(pathToFileURL(path.join(root, 'src/translations.js')).href);

const files = [];
const walk = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) { if (!/node_modules|__tests__|test/.test(name)) walk(p); }
    else if (/\.(jsx?|tsx?)$/.test(name) && !/translations\.js$/.test(name)) files.push(p);
  }
};
walk(path.join(root, 'src'));

// t('key'), t("key"), tf('key', ...), tx('key', ...)
const keyRe = /\b(?:t|tf|tx)\(\s*(['"`])([a-zA-Z0-9_.\-]+)\1/g;
const used = new Map(); // key -> Set(files)
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(keyRe)) {
    if (!used.has(m[2])) used.set(m[2], new Set());
    used.get(m[2]).add(path.relative(root, f).replace(/\\/g, '/'));
  }
}

const en = translations.en || {};
const report = { missingEverywhere: [], missingFr: [], missingRw: [], sameAsEnFr: [], sameAsEnRw: [] };
const looksTranslatable = (v) => typeof v === 'string' && /[a-zA-Z]{3,}/.test(v) && !/^[A-Z0-9 .:&+\-]+$/.test(v);
for (const [key, where] of [...used.entries()].sort()) {
  const e = en[key];
  if (e === undefined) { report.missingEverywhere.push({ key, where: [...where] }); continue; }
  for (const [lang, missing, same] of [['fr', 'missingFr', 'sameAsEnFr'], ['rw', 'missingRw', 'sameAsEnRw']]) {
    const v = translations[lang]?.[key];
    if (v === undefined) report[missing].push({ key, en: e, where: [...where] });
    else if (v === e && looksTranslatable(e) && e.split(' ').length > 1) report[same].push({ key, en: e });
  }
}

const out = process.argv.indexOf('--json');
if (out > -1) fs.writeFileSync(process.argv[out + 1], JSON.stringify(report, null, 2));
console.log(`keys used in code: ${used.size}`);
for (const [k, v] of Object.entries(report)) console.log(`${k}: ${v.length}`);
