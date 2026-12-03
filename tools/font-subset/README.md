# font-subset — Webフォントのサブセット化工程（glyphhanger）

第3弾で整備。glyphhanger（MIT）を導入し、日本語 Web フォントを
「サイトで実際に使う文字だけ」に絞る工程を用意した。

## 実測（2026-12-03）

- サイト使用文字の収集： 全25ページ＋ブログデータ等の JS から **1,664 文字**
  （`out/chars.txt`、基本セット＝ASCII・記号・句読点を含む）
- 元フォント（Noto Sans JP、fontsource の japanese woff、tools/ogp-gen/fonts）：
  400 = 1,588,180 B / 700 = 1,605,444 B（合計 約3.19MB）
- サブセット後（woff2）： 400 = 274,328 B / 700 = 280,408 B
  （合計 約555KB、**−83%**）。生成物は `out/`

## ページへの適用は見送り（判断の記録）

現行サイトは Web フォントを配信しておらず、OS 標準フォント
（"Noto Sans JP", "Hiragino Kaku Gothic ProN" 等の名前指定）で運用している。
この状態でサブセットを `@font-face` で読み込むと、

- 表示速度の改善にはならない（現行のフォント転送量は 0 のため。
  初回に約555KB の転送が増える）
- ブログ記事が増える過程で、サブセット外の漢字が混ざると
  その文字だけ別フォントに落ちる（字形の混植）リスクがある

ため、**工程の整備まで**とし、ページ適用はしない。
将来 Web フォントの自前配信を始める場合は、下の手順でそのまま使える。

## 環境上の注意

- glyphhanger 本体は Puppeteer でブラウザを起動して文字を集める方式のため、
  この VM（root 実行）ではサンドボックス制限で起動できない
  （`Running as root without --no-sandbox is not supported`）
- そのため文字収集は自前スクリプト（HTML/JS からテキストを抽出）で行い、
  サブセット化は glyphhanger が内部で使うのと同じ pyftsubset
  （fonttools）で実施した。手順の等価性は保たれている

## 再生成の手順

```bash
cd tools/font-subset && npm install   # glyphhanger（文字収集の参照用）
# 1) 使用文字の収集（out/chars.txt を作り直す。自前スクリプトは本READMEの
#    「実測」節の条件： 全HTML＋blog-data.js 等から抽出、基本セットを追加）
# 2) サブセット化
python3 -m fontTools.subset ../ogp-gen/fonts/noto-sans-jp-400.woff \
  --text-file=out/chars.txt --flavor=woff2 \
  --output-file=out/noto-sans-jp-400.subset.woff2 --layout-features='*'
python3 -m fontTools.subset ../ogp-gen/fonts/noto-sans-jp-700.woff \
  --text-file=out/chars.txt --flavor=woff2 \
  --output-file=out/noto-sans-jp-700.subset.woff2 --layout-features='*'
```

## 適用する場合の手順（将来用）

1. `out/*.subset.woff2` を `assets/fonts/` に置く
2. site.css に `@font-face`（font-family: "Noto Sans JP"、font-display: swap、
   weight 400/700）を追加する
3. 記事・ページを追加したらサブセットを再生成して差し替える
   （この工程を忘れると新出漢字が混植になる）
