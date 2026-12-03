# ogp-gen — OGP画像の自動生成

ブログ記事などの共有用画像（1200×630）を、タイトルから自動生成する道具。
GitHub Actions（`.github/workflows/ogp.yml`）から手動実行でき、生成物は `assets/ogp/` に入る。

- 仕組み: Satori（MPL-2.0。改変せず、ライブラリとしてそのまま利用）で HTML/CSS 相当の
  ツリーを SVG 化し、@resvg/resvg-js で PNG 化する
- フォント: Noto Sans JP（SIL OFL）。`fetch-font.sh` で取得し、リポジトリには含めない
- ローカル実行: `npm install && ./fetch-font.sh && node generate.mjs --title "記事タイトル" --label "ブログ"`
- 注意: ブログ記事はページ内で動的に描画されるため、記事ごとの og:image メタタグへの
  自動差し替えは行っていない。生成画像は X 等での共有用画像として使う想定
