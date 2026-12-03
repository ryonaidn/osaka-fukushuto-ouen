# ogp-check — OGP／メタデータ検証（metascraper）

第3弾で追加。metascraper（MIT）で全ページの HTML から OGP・メタ情報を抽出し、
「設定したつもり」の欠け（og:title／og:description／og:image／twitter:card／
description の欠落、抽出できないタイトル等）がないかを機械的に確認する。
検査はローカルで完結し、外部へデータは送らない。

```bash
cd tools/ogp-check && npm install
node check.mjs        # 欠けがあれば終了コード 1 で一覧表示
```

ページを追加・編集したら、コミット前に一度回すのが目安。
