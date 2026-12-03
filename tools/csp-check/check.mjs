// 候補 meta CSP を csp_evaluator（Apache-2.0）で検証する検証専用ツール。
// サイトの実利用リソース（自前ホストJS/CSS、GA4、YouTube埋め込み、
// jsdelivr の qrcode、i.ytimg.com のサムネイル、インラインscript/style多数）を
// 前提に、meta タグで出せる候補ポリシーを評価する。
import { CspEvaluator, DEFAULT_CHECKS } from 'csp_evaluator';
import parserPkg from 'csp_evaluator/dist/parser.js';
const { CspParser } = parserPkg;

const candidate = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com",
  "media-src 'self' blob:",
  "frame-src https://www.youtube.com",
  "connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "font-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

const evaluator = new CspEvaluator(new CspParser(candidate).csp);
const findings = evaluator.evaluate(DEFAULT_CHECKS);
console.log('=== candidate meta CSP ===');
console.log(candidate);
console.log('=== findings ===');
for (const f of findings) {
  console.log(`[severity ${f.severity}] ${f.directive} (${f.type}): ${f.description}`);
}
console.log(`total: ${findings.length}`);
