# ics-bundle — .ics 生成ライブラリのブラウザ用バンドル

npm の `ics`（ISC）はモジュール形式で配布されているため、esbuild で
単一ファイル化して `assets/vendor/ics.min.js` として自前ホストする。
グローバル `window.ICS.createEvent` を公開するだけの薄いラッパーで、
ライブラリ本体は改変していない。

再生成:
```bash
cd tools/ics-bundle && npm install && node build.mjs
```
