# pwa-gen — PWA（Service Worker）の生成

Serwist（MIT）で `sw.js` を生成する。ソースは `sw-src.mjs`、
プリキャッシュ一覧は `build.mjs` がファイルのハッシュ付きで生成する。

キャッシュ方針（更新が届かなくなる事故の防止を最優先）:
- HTML は NetworkFirst（オンライン時は常に最新を取りに行き、
  失敗したときだけキャッシュを使う）
- 静的アセットは StaleWhileRevalidate（7日・最大220件）
- プリキャッシュは CSS/JS/アイコン等の土台のみ。skipWaiting +
  clientsClaim で新版は即時有効化される

再生成:
```bash
cd tools/pwa-gen && npm install && node build.mjs
```
サイトの版を上げたときは、enhance.js 側の登録コードはそのまま、
このビルドを再実行して sw.js を更新すること。
