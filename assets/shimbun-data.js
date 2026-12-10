/* 副首都新聞 バックナンバーデータ（新しい順）。
   毎日の投函は「assets/shimbun/no<N>.jpg（1面）・no<N>-p2.jpg〜（2面以降）・no<N>.pdf を追加し、
   この配列の先頭に1件追記する」だけでよい。
   各要素: no=号数 / date=発行日 / headline=一面見出し
           pages=全ページ画像のパス配列（1面から順。画像が無い号は null）
           img=1面画像パス（pages[0] と同じ。無ければ null） / pdf=PDFパス
           thumb=一覧用サムネイル（無ければ null） / note=一言説明
   パスは assets/ からの相対パス。 */
window.SHIMBUN_DATA = [
  {
    no: 2,
    date: "2026年12月11日",
    headline: "「つなぎ連携協約」は後退ではない",
    pages: ["shimbun/no2.jpg", "shimbun/no2-p2.jpg", "shimbun/no2-p3.jpg", "shimbun/no2-p4.jpg", "shimbun/no2-p5.jpg"],
    img: "shimbun/no2.jpg",
    pdf: "shimbun/no2.pdf",
    thumb: "shimbun/no2.jpg",
    note: "全5ページ。一面は2028年に副首都として始めて2031年の特別区へつなぐ二段構えの検証。「市民が失うものは何か？」「数字で見る副首都の現在地」「これからの日程」も収録。2031年の梅田のイメージ図つき。"
  },
  {
    no: 1,
    date: "2026年12月9日",
    headline: "トップ記事：住民投票までのロードマップ",
    pages: null,
    img: null,
    pdf: "fukushuto-shimbun.pdf",
    thumb: "shimbun/no1-cover.jpg",
    note: "A4判・全2ページの印刷用PDF。ロードマップ／4特別区ひと目表／数字コーナー／Q&A 3問／ぐるりんのコーナー／サイトのQRコードを収録。印刷して紙で渡せます。"
  }
];
