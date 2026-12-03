// 画像のレスポンシブ・バリアント生成（11ty/image 相当の工程を sharp で実装）。
// 使い方: node variants.mjs <画像ファイル> [追加ファイル...]
// 元画像の隣に <名前>-800.webp / <名前>-1600.webp（幅を揃えた WebP）を生成する。
// 1600 版は元の幅が 1600 を超える場合だけ作る。既存ファイルは上書きする。
// ページ側では <picture> の <source type="image/webp"> から参照する。
import { stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const WIDTHS = [800, 1600];
const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node variants.mjs <file> [...]'); process.exit(1); }

for (const file of files) {
  const meta = await sharp(file).metadata();
  const base = file.replace(/\.[^.]+$/, '');
  for (const w of WIDTHS) {
    if (meta.width && meta.width <= w) continue;
    const out = `${base}-${w}.webp`;
    await sharp(file).resize({ width: w }).webp({ quality: 80 }).toFile(out);
    const sz = (await stat(out)).size;
    console.log(`${path.basename(out)}: ${meta.width}x${meta.height} -> ${w}w, ${(sz / 1024).toFixed(0)}KiB`);
  }
}
