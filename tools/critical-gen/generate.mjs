// critical-gen — index.html のクリティカルCSS（初期表示に要る分）を抽出し、
// <head> にインライン化する。本体CSS（site.css）は preload で非同期に読み、
// <noscript> では通常リンクにフォールバックする。
// 実行: cd tools/critical-gen && npm install && node generate.mjs
//
// 実装メモ（なぜ critical 本体ではなく penthouse を直接使うか）:
// - critical@7 は「site.css?v=数字」のクエリ付き href をファイル解決できず、
//   さらに inline 経路がこの環境では無言で終了する事象があった。
// - penthouse は critical が内部で使う抽出エンジンそのもの。ここでは
//   ローカルHTTPサーバー越しにページを描かせ、抽出結果の結合と
//   インライン化だけを自前で行う（方式は critical と同じ）。
// - ページは HTTP で配信する（file:// では ?v= 付き CSS が読めないため）。
// - penthouse は共有ブラウザをジョブ終了時に閉じるため、寸法ごとの抽出は
//   別プロセス（extract モード）で実行する。
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4',
  '.vtt': 'text/vtt', '.webmanifest': 'application/manifest+json',
};

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  // 注意: chrome-headless-shell は penthouse 同梱の旧 puppeteer から
  // 駆動できない（Target closed になる）ため、通常の Chrome を使う。
  const base = join(homedir(), '.cache', 'puppeteer', 'chrome');
  for (const ver of readdirSync(base)) {
    const p = join(base, ver, 'chrome-linux64', 'chrome');
    if (existsSync(p)) return p;
  }
  throw new Error('Chrome が見つかりません。CHROME_PATH を指定してください');
}

async function serveRoot() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
      if (url.pathname.endsWith('/')) path = join(path, 'index.html');
      const data = await readFile(path);
      res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return server;
}

/* ---------- extract モード: 1寸法だけ抽出してファイルへ出す ---------- */
if (process.argv[2] === 'extract') {
  const [, , , w, h, outFile] = process.argv;
  const { default: puppeteer } = await import('puppeteer');
  const { default: penthouse } = await import('penthouse');
  const server = await serveRoot();
  const port = server.address().port;
  const cssString = await readFile(join(ROOT, 'assets', 'site.css'), 'utf8');
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--ignore-certificate-errors'],
  });
  try {
    const css = await penthouse({
      url: `http://127.0.0.1:${port}/index.html`,
      cssString,
      width: Number(w), height: Number(h),
      timeout: 60000,
      puppeteer: { getBrowser: () => browser },
    });
    await writeFile(outFile, css);
    console.log(`extract ${w}x${h}: ${css.length} bytes`);
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }
  process.exit(0);
}

/* ---------- 通常モード: 抽出→結合→インライン化 ---------- */
function splitBlocks(css) {
  const blocks = [];
  let depth = 0, start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) { blocks.push(css.slice(start, i + 1)); start = i + 1; }
    }
  }
  const tail = css.slice(start).trim();
  if (tail) blocks.push(tail);
  return blocks;
}
function mergeCss(a, b) {
  const seen = new Set();
  const out = [];
  for (const blk of [...splitBlocks(a), ...splitBlocks(b)]) {
    const key = blk.replace(/\s+/g, ' ').trim();
    if (!seen.has(key)) { seen.add(key); out.push(blk.trim()); }
  }
  return out.join('\n');
}

const run = promisify(execFile);
const selfPath = fileURLToPath(import.meta.url);
const tmpMobile = new URL('./.critical-mobile.css', import.meta.url).pathname;
const tmpDesktop = new URL('./.critical-desktop.css', import.meta.url).pathname;
await run(process.execPath, [selfPath, 'extract', '390', '844', tmpMobile], { timeout: 240000 });
await run(process.execPath, [selfPath, 'extract', '1280', '800', tmpDesktop], { timeout: 240000 });
const mobile = await readFile(tmpMobile, 'utf8');
const desktop = await readFile(tmpDesktop, 'utf8');
await Promise.all([tmpMobile, tmpDesktop].map((p) => import('node:fs/promises').then((fs) => fs.rm(p, { force: true }))));
const criticalCss = mergeCss(desktop, mobile);
await writeFile(new URL('./critical.css', import.meta.url), criticalCss);

const indexPath = join(ROOT, 'index.html');
const original = await readFile(indexPath, 'utf8');
const linkMatch = original.match(/<link rel="stylesheet" href="assets\/site\.css(\?v=\d+)" ?\/>/);
if (!linkMatch) throw new Error('index.html に site.css の stylesheet リンクが見つかりません（既に変換済みの可能性）');
const query = linkMatch[1];
const cssBytes = (await readFile(join(ROOT, 'assets', 'site.css'), 'utf8')).length;
console.log(`critical CSS: ${criticalCss.length} bytes (site.css: ${cssBytes} bytes)`);

const replacement =
  `<style data-critical>\n${criticalCss}\n</style>\n    ` +
  `<link rel="preload" href="assets/site.css${query}" as="style" onload="this.onload=null;this.rel='stylesheet'" />\n    ` +
  `<noscript><link rel="stylesheet" href="assets/site.css${query}" /></noscript>`;
await writeFile(indexPath, original.replace(linkMatch[0], replacement));
console.log('index.html updated: critical CSS inlined, site.css', query, '-> async preload');
