// OGP／メタデータの検証（metascraper、MIT）。
// 使い方: node check.mjs
// リポジトリ内の全 HTML を読み、ページごとに
// title / description / image（og:image）/ publisher の抽出結果と、
// og: 系メタタグの有無を一覧にする。欠けているページがあれば終了コード 1。
import { readFile } from 'node:fs/promises';
import { glob } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import metascraper from 'metascraper';
import metascraperTitle from 'metascraper-title';
import metascraperDescription from 'metascraper-description';
import metascraperImage from 'metascraper-image';
import metascraperPublisher from 'metascraper-publisher';
import metascraperUrl from 'metascraper-url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BASE = 'https://ryonaidn.github.io/osaka-fukushuto-ouen/';
const scraper = metascraper([
  metascraperTitle(),
  metascraperDescription(),
  metascraperImage(),
  metascraperPublisher(),
  metascraperUrl(),
]);

const files = [];
for await (const f of glob(['index.html', 'assets/*.html'], { cwd: root })) files.push(f);
files.sort();

let missingTotal = 0;
for (const rel of files) {
  const html = await readFile(path.join(root, rel), 'utf-8');
  const url = BASE + (rel === 'index.html' ? '' : rel);
  const meta = await scraper({ html, url });
  const has = {
    'og:title': /property="og:title"/.test(html),
    'og:description': /property="og:description"/.test(html),
    'og:image': /property="og:image"/.test(html),
    'twitter:card': /name="twitter:card"/.test(html),
    description: /name="description"/.test(html),
  };
  const missing = Object.entries(has).filter(([, v]) => !v).map(([k]) => k);
  if (!meta.title) missing.push('title抽出不可');
  if (!meta.description) missing.push('description抽出不可');
  if (!meta.image) missing.push('image抽出不可');
  if (missing.length) {
    missingTotal += missing.length;
    console.log(`NG  ${rel}: 欠け = ${missing.join(', ')}`);
  } else {
    console.log(`OK  ${rel}: title=${(meta.title || '').slice(0, 40)}… image=${meta.image ? 'あり' : 'なし'}`);
  }
}
console.log(`---\n対象 ${files.length} ページ / 欠け合計 ${missingTotal} 件`);
process.exit(missingTotal ? 1 : 0);
