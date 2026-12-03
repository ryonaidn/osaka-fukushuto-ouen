# ruby-gen — ふりがな事前生成

サイト表示時に kuromoji の辞書（約17MB）を読み込むのは重いため、
原稿側でふりがな付きHTMLを事前生成し、`assets/ruby-data.js` として静的に置く運用。

- 対象（現在）: `assets/qa.html` の用語集（全38語の用語名と解説文）
- 再生成: 用語集を編集したら `npm install && node generate.mjs` を実行し、
  生成された `assets/ruby-data.js` を一緒にコミットする
- 仕組み: Kuroshiro（MIT）＋ kuromoji（Apache-2.0）。いずれも改変せず利用
- ページ側は `ruby-data.js` を読み、「ふりがな表示」ボタンで dt/dd の中身を差し替えるだけ
