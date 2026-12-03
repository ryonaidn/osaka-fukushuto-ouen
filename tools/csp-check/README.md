# csp-check — CSP の検証（検証専用・サイトには未適用）

Google の csp_evaluator（Apache-2.0）で、meta タグ運用を想定した候補 CSP を
検証した記録。再実行: `cd tools/csp-check && npm install && node check.mjs`

## 検証した候補（2026-12-03）

サイトの実利用リソース（自前ホストの JS/CSS、GA4、YouTube 埋め込み、
cdn.jsdelivr.net の qrcode ライブラリ、i.ytimg.com のサムネイル、
全ページのインライン script/style）を前提に組んだ候補ポリシーを評価。

## 結果（findings 8件）

- **severity 10（最重要）: script-src の 'unsafe-inline'** ― 全ページに
  インラインスクリプトが多数ある現行構成では必須となり、CSP の主目的である
  インジェクション防御の効果が大きく限定される。
- **severity 10: cdn.jsdelivr.net は JSONP/Angular のバイパス経路として知られる**
  ホストという指摘（QRコード生成で2ページが利用）。
- 'self' についての情報レベルの注意が4件（実害なし）。

## 判断: meta CSP は現時点では適用しない

1. GitHub Pages はレスポンスヘッダーを設定できず、meta タグでは
   frame-ancestors / report-uri / sandbox 等の重要ディレクティブが使えない。
2. 'unsafe-inline' 必須の現行構成では、得られる防御効果が薄い一方、
   書き間違いで全ページが真っ白になるリスクだけが残る。
3. 将来、インラインスクリプトの外部ファイル化が進んだ段階で、
   このツールで再評価してから導入する。
