#!/usr/bin/env node
/* 共通JS/CSSの圧縮（v39.47、esbuild＋Lightning CSS）
   使い方: デプロイ同期と apply_pages_extras.py / build_pagefind.py の後、commit 前に
     node tools/minify-assets.cjs
   対象はデプロイ側コピーの assets/site.css / enhance.js / seasonal.js だけ。
   ソース側（ts-spaces）は読みやすいまま残る。同期のたびに未圧縮へ戻るため、
   毎回のデプロイで実行する（実行し忘れても表示は壊れず、容量が戻るだけ）。
   ツール本体は ~/workspace/github-tools/ 配下の検証済み導入物を使う（外部送信なし）。 */
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const TOOLS = path.join(os.homedir(), 'workspace/github-tools');
const esbuild = require(path.join(TOOLS, 'esbuild/node_modules/esbuild'));
const { transform } = require(path.join(TOOLS, 'lightningcss/node_modules/lightningcss'));

const BANNER = '/*minified: tools/minify-assets.cjs*/\n';
let totalBefore = 0, totalAfter = 0;

function report(file, before, after) {
  totalBefore += before; totalAfter += after;
  console.log(`${file}: ${before} -> ${after} bytes (${Math.round(after / before * 100)}%)`);
}

// CSS: Lightning CSS（対象は Chrome 90 / Safari 14。新しい記法はフォールバックへ展開）
{
  const p = path.join(ROOT, 'assets/site.css');
  const src = fs.readFileSync(p, 'utf8');
  if (!src.startsWith(BANNER)) {
    const { code } = transform({
      filename: 'site.css', code: Buffer.from(src), minify: true,
      targets: { chrome: 90 << 16, safari: 14 << 16 },
    });
    const out = BANNER + code.toString();
    fs.writeFileSync(p, out);
    report('assets/site.css', Buffer.byteLength(src), Buffer.byteLength(out));
  } else console.log('assets/site.css: already minified, skip');
}

// JS: esbuild（構文はそのまま、空白・コメントだけ落とす。名前の付け替えはしない）
for (const name of ['enhance.js', 'seasonal.js']) {
  const p = path.join(ROOT, 'assets', name);
  if (!fs.existsSync(p)) continue;
  const src = fs.readFileSync(p, 'utf8');
  if (src.startsWith(BANNER)) { console.log(`assets/${name}: already minified, skip`); continue; }
  const { code } = esbuild.transformSync(src, { loader: 'js', minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, charset: 'utf8' });
  const out = BANNER + code;
  // 圧縮後も構文が通ることを確認してから書く
  new (require('vm').Script)(out, { filename: p });
  fs.writeFileSync(p, out);
  report(`assets/${name}`, Buffer.byteLength(src), Buffer.byteLength(out));
}
if (totalBefore) console.log(`total: ${totalBefore} -> ${totalAfter} bytes (${Math.round(totalAfter / totalBefore * 100)}%)`);
