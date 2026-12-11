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
| web-vitals.iife.js | web-vitals（実端末パフォーマンス計測→GA4） | 6.2.3 | Apache-2.0 | npm: web-vitals |
| jspdf.umd.min.js | jsPDF（賛成理由カードのPDF保存、tool.html で遅延読込） | 4.2.1 | MIT | npm: jspdf |
| lucide/*.svg | lucide（操作系UIの線画アイコン7点： search／x／calendar／plus／minus／maximize／share-2） | 1.87.0 | ISC | npm: lucide-static |
| countUp.umd.js | CountUp.js（統計値のカウントアップ、numbers で遅延読込） | 2.10.1 | MIT | npm: countup.js |
| d3.min.js | D3.js（24区の高齢化率×子ども割合の散布図、numbers で遅延読込） | 7.9.2 | ISC | npm: d3 |
| cropper.min.js / cropper.min.css | Cropper.js（賛成理由カードの写真の切り抜き、tool で遅延読込） | 1.6.2 | MIT | npm: cropperjs |
| tabulator.min.js / tabulator.min.css | Tabulator（数字ページの全174行の並び替え・絞り込み表、遅延読込） | 6.7.1 | MIT | npm: tabulator-tables |
| echarts.min.js | Apache ECharts（数字ページの財政調整サンキー図、遅延読込） | 6.1.0 | Apache-2.0 | npm: echarts |
| swiper-bundle.min.js / swiper-bundle.min.css | Swiper（副首都新聞の紙面ページ送り横スワイプ、遅延読込） | 14.5.0 | MIT | npm: swiper |
| muuri.min.js | Muuri（図解GIF一覧のカード詰め込み配置＋絞り込みアニメーション、遅延読込） | 0.9.5 | MIT | npm: muuri |
| ics.min.js | ics（カレンダー用 .ics ファイル生成、住民投票・イベントカレンダーで遅延読込） | 3.13.0 | ISC | npm: ics |
| （site.css内） | Radix Colors（ダークモード配色スケール Olive／Grass／Teal dark の値を site.css のCSS変数へ転記） | 3.0.0 | MIT | npm: @radix-ui/colors |
| turf-point.min.js | Turf.js（@turf/boolean-point-in-polygon＋helpersのpointだけをesbuildで束ねたもの。あなたの区の地点判定、遅延読込） | 7.5.1 | MIT | npm: @turf/boolean-point-in-polygon, @turf/helpers |

BudouX の npm パッケージには LICENSE ファイルが同梱されていないため、
ライセンスは package.json の "license": "Apache-2.0" 表記に基づく。
各ライブラリは改変せず、そのまま読み込んで使う。
| dexie.min.js | Dexie.js（既読・お気に入りの端末内保存。IndexedDBのみ、Dexie Cloud不使用、対象ページで遅延読込） | 4.4.7 | Apache-2.0 | npm: dexie |
| focus-trap.umd.min.js / tabbable.umd.min.js | focus-trap（検索オーバーレイのフォーカス閉じ込め、開くときに遅延読込） | 8.2.6 / 6.5.3 | MIT | npm: focus-trap, tabbable |
| qrcode.js | qrcode-generator（チラシ作成のQRコード生成、tool／tool-flyer で読込） | 2.0.4 | MIT | npm: qrcode-generator |
| auto-animate.min.js | AutoAnimate（ブログ・動画・ポッドキャスト一覧の絞り込み並び替えアニメーション、enhance.js で遅延読込） | 0.11.0 | MIT | npm: @formkit/auto-animate |
| chart.umd.min.js | Chart.js（数字ページの横棒グラフ3点、遅延読込） | 4.6.3 | MIT | npm: chart.js |
| cytoscape.min.js | Cytoscape.js（構想ページの制度の関係図、遅延読込） | 3.35.1 | MIT | npm: cytoscape |
