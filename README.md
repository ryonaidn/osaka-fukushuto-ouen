# 大阪副首都構想 応援サイト（非公式）

大阪副首都構想を応援する、非公式のファンサイトです。
大阪維新の会の公式サイトではありません。

公開URL: https://ryonaidn.github.io/osaka-fukushuto-ouen/

## 検索索引（Pagefind）の再生成

サイト内検索（トップ・横断検索ページ・各ページの検索オーバーレイ）は Pagefind の索引 `pagefind/` を使う。
コンテンツを更新したら、デプロイ同期と `apply_pages_extras.py` の後、commit 前に必ず再生成する:

```bash
cd ~/workspace/fukushuto-deploy && python3 build_pagefind.py
```

ブログ・Q&A・判定所・用語集・区・ポッドキャスト文字起こし・静的ページ本文を索引化する（2026-12-11 v39.36 組み込み）。

## 圧縮とpush前チェック（v39.47〜）

デプロイ同期 → `apply_pages_extras.py` → `build_pagefind.py` の後、commit 前に:

```bash
node tools/minify-assets.cjs   # site.css（Lightning CSS）/ enhance.js・seasonal.js（esbuild）を圧縮
bash tools/prepush-check.sh    # gitleaks（変更ファイルのみ・redact）＋構文＋プリキャッシュ実在
```

圧縮はデプロイ側コピーだけにかかり、ソース側は読みやすいまま。同期のたびに
未圧縮へ戻るため毎回実行する（忘れても表示は壊れない）。
