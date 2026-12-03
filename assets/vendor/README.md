# vendor/ — 外部ライブラリ（自前ホスト）

外部CDNに依存せず、このフォルダに置いたファイルだけを使う。

| ファイル | ライブラリ | 版 | ライセンス | 入手元 |
|---|---|---|---|---|
| budoux-ja.min.js | BudouX（日本語モデル同梱Web Component） | 0.10.5 | Apache-2.0 | npm: budoux |
| tippy-bundle.umd.min.js / tippy.css | Tippy.js（Popper同梱） | 6.3.7 | MIT | npm: tippy.js |
| html-to-image.js | html-to-image | 1.11.13 | MIT | npm: html-to-image |
| uPlot.iife.min.js / uPlot.min.css | uPlot | 1.6.32 | MIT | npm: uplot |
| vis-timeline-graph2d.min.js / .min.css | vis-timeline | 8.5.6 | Apache-2.0 OR MIT | npm: vis-timeline |

BudouX の npm パッケージには LICENSE ファイルが同梱されていないため、
ライセンスは package.json の "license": "Apache-2.0" 表記に基づく。
各ライブラリは改変せず、そのまま読み込んで使う。
