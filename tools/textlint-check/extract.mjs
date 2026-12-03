// ブログ原稿（assets/blog-data.js、note用原稿76本）から、textlint に渡す
// プレーンテキストを work/blog-all.txt に抽出する。
// 見出し・段落の区切りは空行で表し、記事ごとに区切り線を入れる
// （textlint の文体判定は段落単位のため、1記事1ファイル相当の並びにする）。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', '..', 'assets', 'blog-data.js'), 'utf8');

const window = {};
eval(src); // window.BLOG_ARTICLES が入る
const articles = window.BLOG_ARTICLES;
if (!Array.isArray(articles) || !articles.length) {
  console.error('BLOG_ARTICLES を読み取れませんでした');
  process.exit(1);
}

const out = [];
for (const a of articles) {
  out.push(`# 第${a.no}回 ${a.title}`);
  out.push('');
  for (const block of a.body || []) {
    if (block.p) out.push(block.p, '');
    else if (block.h) out.push(block.h, '');
    else if (typeof block === 'string') out.push(block, '');
  }
  out.push('---', '');
}
mkdirSync(join(here, 'work'), { recursive: true });
const dest = join(here, 'work', 'blog-all.txt');
writeFileSync(dest, out.join('\n'));
console.log(`抽出完了: ${articles.length} 本 → work/blog-all.txt`);
