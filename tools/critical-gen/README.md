# critical-gen — トップページのクリティカルCSS抽出・インライン化（手動実行）

第5弾・基盤系で追加。index.html の初期表示（ファーストビュー）に必要な
CSS だけを抽出して `<head>` にインライン化し、本体 site.css は preload で
非同期に読む（`<noscript>` では通常リンクにフォールバック）。
対象はトップページのみ（スカウト第5弾の方針どおり要所から）。

実行:

```bash
cd tools/critical-gen && npm install && node generate.mjs
```

- 抽出結果は `critical.css` にも残る（v13.30 時点: **7,396 バイト**。
  site.css 全体 173,661 バイトのうち初期表示に要る分）
- index.html の内容（見出し・セクション構成）や site.css を大きく
  変えたら、コミット前に再実行すること。再実行は冪等ではない
  （変換済みの index.html ではリンク検出に失敗して止まる。
  その場合は stylesheet リンクを通常形に戻してから実行する）
- スペース版からの同期で index.html が上書きされた場合、インライン化は
  消える（通常リンクに戻るだけなので表示は壊れない）。Pages 側で
  このツールを再実行すれば付け直せる

## 実装方式（なぜ critical 本体ではないか）

- addyosmani/critical@7.2.1 を最初に試したが、この環境では
  (1) `site.css?v=数字` のクエリ付き href をファイル解決できない、
  (2) inline 経路の処理が無言で終了する、の2点で使えなかった
- そのため、critical が内部で使う抽出エンジン **penthouse（MIT）を
  直接駆動**し、結合とインライン化だけを自前で行う方式にした
  （抽出の考え方・対象範囲は critical と同じ）
- ハマりどころ（generate.mjs 内にもコメント済み）:
  - ページは file:// ではなくローカルHTTPで配信する
    （file:// では ?v= 付きCSSが読めず、無スタイルで描画されてしまう）
  - ブラウザは chrome-headless-shell ではなく通常の Chrome を使う
    （penthouse 同梱の旧 puppeteer から headless-shell を駆動できない）
  - 寸法ごとの抽出は別プロセスで行う
    （penthouse はジョブ終了時に共有ブラウザを閉じるため）
