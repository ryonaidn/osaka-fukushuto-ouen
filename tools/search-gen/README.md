# search-gen — サイト内検索（Pagefind）のインデックス生成

Pagefind（MIT）で全ページから検索インデックスを生成し、
リポジトリ直下の `pagefind/` に出力する。検索UIは enhance.js が
ヘッダーに差し込む（PagefindUI、bundlePath は pagefind/）。

再生成（ページ内容を更新したら、コミット前に実行）:
```bash
cd tools/search-gen && npm install && npx pagefind --site ../.. --glob "**/*.html"
```
- `assets/flyer-print.html` は本文に data-pagefind-ignore を付けてあり対象外。
- 動的描画のブログ記事本文など、静的HTMLに無い内容は検索対象にならない。
