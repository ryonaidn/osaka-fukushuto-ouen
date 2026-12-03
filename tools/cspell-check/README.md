# cspell-check — 英字・ローマ字の表記ゆれ検出

サイト内の英字・ローマ字・コード内識別子のスペルを cspell で検査する道具。
第6弾・基盤系（2026-12-03）で整備した。日本語本文の校正は
tools/textlint-check の担当で、こちらは英字まわりだけを見る。

## 使い方

```sh
npm install
npm run check   # index.html + assets の HTML 全ページと手書き JS が対象
```

- 対象外（`cspell.config.yaml` の ignorePaths）： vendor ライブラリ、
  生成物（sw.js／pagefind／ruby-data.js）、ブログ原稿データ（blog-data.js）
- サイト固有の語彙は `project-words.txt` が辞書。新しく正しい語が
  増えたら、まず「本当に正しい綴りか」を確認してから辞書に足す
  （誤字を辞書に入れると検出できなくなる）

## 初回結果（2026-12-03、v13.40）

- 初回は 30ファイルで **3,966件**（固有語 338種）。内訳はほぼ全て
  サイトの実在語彙だった： ローマ字の用語・地名（zeikin／yumeshima 等）、
  ページのスラッグ（taian／kawaranai 等）、識別子（qachat／bgimg 等）、
  ICS のトークン（DTSTART／VEVENT 等）、ライブラリ名、出典クレジットの
  人名・団体名
- 実在語彙 338種を精査のうえ辞書（348語）に登録し、**再検査で 0件**。
  これで「新しい誤字だけが引っかかる」状態になった
- 表記ゆれとして目についた `nisiguti` と `NISHIGUCHI` の併存は、
  前者が Wikimedia Commons の著者クレジット表記（固有名詞そのまま）、
  後者が地名のローマ字で、どちらも正しい出所のある表記と確認した
  （直す対象ではない）
- 本物の誤字の新規検出は初回では 0件だった。今後のページ追加・編集時に
  `npm run check` を回すことで、英字まわりの誤字・表記ゆれを
  公開前に拾える
