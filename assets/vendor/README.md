# vendor/ — 外部ライブラリ（自前ホスト）

外部CDNに依存せず、このフォルダに置いたファイルだけを使う。

| ファイル | ライブラリ | 版 | ライセンス | 入手元 |
|---|---|---|---|---|
| budoux-ja.min.js | BudouX（日本語モデル同梱Web Component） | 0.10.5 | Apache-2.0 | npm: budoux |
| tippy-bundle.umd.min.js / tippy.css | Tippy.js（Popper同梱） | 6.3.7 | MIT | npm: tippy.js |
| html-to-image.js | html-to-image | 1.11.13 | MIT | npm: html-to-image |
| uPlot.iife.min.js / uPlot.min.css | uPlot | 1.6.32 | MIT | npm: uplot |
| vis-timeline-graph2d.min.js / .min.css | vis-timeline | 8.5.6 | Apache-2.0 OR MIT | npm: vis-timeline |
| lite-yt-embed.js / lite-yt-embed.css | lite-youtube-embed | 0.4.0 | Apache-2.0 | npm: lite-youtube-embed |
| quicklink.umd.js | quicklink | 3.0.2 | Apache-2.0 | npm: quicklink |
| tocbot.min.js / tocbot.css | tocbot | 4.36.8 | MIT | npm: tocbot |
| anchor.min.js | AnchorJS | 5.0.0 | MIT | npm: anchor-js |
| driver.iife.min.js / driver.css | Driver.js（ガイドツアー） | 1.14.0 | MIT | npm: driver.js |
| svg-pan-zoom.min.js | svg-pan-zoom（SVGの拡大・移動） | 3.6.2 | BSD-2-Clause | npm: svg-pan-zoom |

BudouX の npm パッケージには LICENSE ファイルが同梱されていないため、
ライセンスは package.json の "license": "Apache-2.0" 表記に基づく。
各ライブラリは改変せず、そのまま読み込んで使う。
