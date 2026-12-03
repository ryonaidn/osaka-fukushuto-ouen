// 画像の自動圧縮（sharp / Apache-2.0）。
// 使い方: node optimize.mjs <対象フォルダ> [--dry-run]
// JPEG/PNG/WebP を再エンコードし、元より小さくなる場合だけ上書きする。
// 写真の見た目を大きく変えない設定（JPEG quality 82, PNG は最大圧縮＋パレット化なし）。
import { readdir, stat, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
const dryRun = process.argv.includes('--dry-run');
if (!dir) { console.error('usage: node optimize.mjs <dir> [--dry-run]'); process.exit(1); }

const exts = new Set(['.jpg', '.jpeg', '.png', '.webp']);
let savedTotal = 0, changed = 0, scanned = 0;

async function* walk(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (exts.has(path.extname(e.name).toLowerCase())) yield p;
  }
}

for await (const file of walk(dir)) {
  scanned++;
  const before = (await stat(file)).size;
  const ext = path.extname(file).toLowerCase();
  const tmp = file + '.opt-tmp';
  try {
    let pipe = sharp(file, { failOn: 'none' });
    if (ext === '.jpg' || ext === '.jpeg') pipe = pipe.jpeg({ quality: 82, mozjpeg: true });
    else if (ext === '.png') pipe = pipe.png({ compressionLevel: 9 });
    else if (ext === '.webp') pipe = pipe.webp({ quality: 82 });
    await pipe.toFile(tmp);
    const after = (await stat(tmp)).size;
    if (after < before) {
      savedTotal += before - after;
      changed++;
      console.log(`${path.basename(file)}: ${before} -> ${after} (-${Math.round((1 - after / before) * 100)}%)`);
      if (dryRun) await unlink(tmp);
      else await rename(tmp, file);
    } else {
      await unlink(tmp);
    }
  } catch (err) {
    console.warn('skip', file, err.message);
    try { await unlink(tmp); } catch {}
  }
}
console.log(`scanned=${scanned} optimized=${changed} saved=${(savedTotal / 1024).toFixed(1)}KiB${dryRun ? ' (dry-run)' : ''}`);
