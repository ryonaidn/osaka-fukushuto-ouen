/* 副首都新聞 バックナンバーデータ（新しい順）。
   毎日の投函は「assets/shimbun/no<N>.jpg（1面）・no<N>-p2.jpg〜（2面以降）・no<N>.pdf を追加し、
   この配列の先頭に1件追記する」だけでよい。
   各要素: no=号数 / date=発行日 / headline=一面見出し
           pages=全ページ画像のパス配列（1面から順。画像が無い号は null）
           img=1面画像パス（pages[0] と同じ。無ければ null） / pdf=PDFパス
           thumb=一覧用サムネイル（無ければ null） / note=一言説明
           video=新聞解説動画の番号（無ければ null） / videoSrc=動画ファイル / videoPoster=動画ポスター
   毎号、紙面と解説動画の両方を貼る（Ryo指示 2026-12-11）。動画があれば最新号で紙面の隣に埋め込み再生、
   バックナンバーには「新聞解説動画を見る」ボタンを出す。無ければどちらも出さない。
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
    video: 131,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-2.mp4",
    videoPoster: "video-shimbun-kaisetsu-2-poster.jpg",
    note: "全5ページ。一面は2028年に副首都として始めて2031年の特別区へつなぐ二段構えの検証。「市民が失うものは何か？」「数字で見る副首都の現在地」「これからの日程」も収録。2031年の梅田のイメージ図つき。"
  },
  {
    no: 1,
    date: "2026年12月9日",
    headline: "トップ記事：住民投票までのロードマップ",
    pages: ["shimbun/no1-cover.jpg", "shimbun/no1-p2.jpg"],
    img: "shimbun/no1-cover.jpg",
    pdf: "fukushuto-shimbun.pdf",
    thumb: "shimbun/no1-cover.jpg",
    video: 132,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-1.mp4",
    videoPoster: "video-shimbun-kaisetsu-1-poster.jpg",
    note: "A4判・全2ページの印刷用PDF。ロードマップ／4特別区ひと目表／数字コーナー／Q&A 3問／ぐるりんのコーナー／サイトのQRコードを収録。印刷して紙で渡せます。"
  }
];
