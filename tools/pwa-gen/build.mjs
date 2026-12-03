import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '../..');

// プリキャッシュは土台のみ（HTML本体は NetworkFirst に任せ、ここには入れない）
const precacheFiles = [
  'assets/site.css',
  'assets/seasonal.js',
  'assets/enhance.js',
  'assets/favicon-192.png',
  'assets/icon-512.png',
  'assets/gururin-mini.png',
  'manifest.webmanifest',
];
const entries = precacheFiles.map((rel) => {
  const buf = readFileSync(path.join(root, rel));
  return { url: rel, revision: createHash('md5').update(buf).digest('hex') };
});
writeFileSync(
  path.join(here, 'precache-manifest.js'),
  'export const precacheEntries = ' + JSON.stringify(entries, null, 2) + ';\n'
);

await build({
  entryPoints: [path.join(here, 'sw-src.mjs')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2021'],
  platform: 'browser',
  outfile: path.join(root, 'sw.js'),
});
console.log('wrote sw.js with precache:', entries.map((e) => e.url).join(', '));
