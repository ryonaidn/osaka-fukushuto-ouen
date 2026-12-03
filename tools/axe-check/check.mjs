// axe-check — 全ページを axe-core で検査し、違反を集計して results.json に残す。
// 実行（リポジトリ直下から）:
//   cd tools/axe-check && npm install && node check.mjs
// 前提: Puppeteer の Chrome が ~/.cache/puppeteer にあること（無ければ
//   CHROME_PATH 環境変数で実行ファイルを指定する）。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import puppeteer from 'puppeteer-core';
import axeCore from 'axe-core';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const PAGES = [
  'index.html',
  ...[
    'blog', 'breakroom', 'concept', 'family', 'flyer-print', 'gif', 'info',
    'jisseki', 'kaiken', 'kawaranai', 'kyotei', 'library', 'longmanga',
    'manga', 'media', 'myward', 'news', 'numbers', 'qa', 'quiz', 'taian',
    'tool', 'video', 'vision',
  ].map((n) => `assets/${n}.html`),
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4',
  '.vtt': 'text/vtt', '.webmanifest': 'application/manifest+json',
};

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = join(homedir(), '.cache', 'puppeteer', 'chrome');
  if (existsSync(base)) {
    for (const ver of readdirSync(base)) {
      const p = join(base, ver, 'chrome-linux64', 'chrome');
      if (existsSync(p)) return p;
    }
  }
  throw new Error('Chrome が見つかりません。CHROME_PATH を指定してください');
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
    if (url.pathname.endsWith('/')) path = join(path, 'index.html');
    const data = await readFile(path);
    res.writeHead(200, { 'content-type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const axeSource = axeCore.source;

const summary = {};
let totalViolations = 0;
for (const page of PAGES) {
  const tab = await browser.newPage();
  // 外部フォント等は遮断し、ローカル配信分だけで検査する（ネットワーク待ちで固まらないため）
  await tab.setRequestInterception(true);
  tab.on('request', (req) => {
    const u = req.url();
    if (u.startsWith(`http://127.0.0.1:${port}/`) || u.startsWith('data:') || u.startsWith('blob:')) req.continue();
    else req.abort();
  });
  await tab.goto(`http://127.0.0.1:${port}/${page}`, { waitUntil: 'load', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1200));
  await tab.evaluate(axeSource);
  const results = await tab.evaluate(async () => {
    return await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
  });
  const byRule = {};
  for (const v of results.violations) {
    byRule[v.id] = { impact: v.impact, nodes: v.nodes.length, help: v.help };
    totalViolations += v.nodes.length;
  }
  summary[page] = { violationRules: Object.keys(byRule).length, nodes: Object.values(byRule).reduce((a, b) => a + b.nodes, 0), byRule };
  console.log(`${page}: rules=${summary[page].violationRules} nodes=${summary[page].nodes}`);
  await tab.close();
}
await browser.close();
server.close();

const out = fileURLToPath(new URL('./results.json', import.meta.url));
await (await import('node:fs/promises')).writeFile(out, JSON.stringify({ generatedAt: new Date().toISOString(), totalNodes: totalViolations, pages: summary }, null, 2));
console.log(`TOTAL violation nodes: ${totalViolations} -> ${out}`);
