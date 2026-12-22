/* 副首都新聞 バックナンバーデータ（新しい順）。
   紙面画像・PDFは本体に置かず、別サイト【副首都新聞】に置いて絶対URLで参照する
   （容量対策、2026-12-12 v39.62）。毎日の投函は「別サイト issues/no<N>-1.jpg〜no<N>-5.jpg・
   no<N>.pdf を配置し、この配列の先頭に絶対URLで1件追記する」だけでよい。
   各要素: no=号数 / date=発行日 / headline=一面見出し
           pages=全ページ画像のパス配列（1面から順。画像が無い号は null）
           img=1面画像パス（pages[0] と同じ。無ければ null） / pdf=PDFパス
           thumb=一覧用サムネイル（無ければ null） / note=一言説明
           video=新聞解説動画の番号（無ければ null） / videoSrc=動画ファイル / videoPoster=動画ポスター
   毎号、紙面と解説動画の両方を貼る（Ryo指示 2026-12-11）。動画があれば最新号で紙面の隣に埋め込み再生、
   バックナンバーには「新聞解説動画を見る」ボタンを出す。無ければどちらも出さない。
   pages/img/pdf/thumb は別サイトの絶対URL。videoPoster は assets/ 相対。 */
window.SHIMBUN_DATA = [
  {
    no: 11,
    slug: "yukan11",
    label: "夕刊 第11号",
    date: "2026年12月22日",
    headline: "安心は、続いていく",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan11-1.jpg",
    note: "全5ページ。一面は「安心は、続いていく」。介護保険は4区共同の広域連合で、国保は財政を府・実務を特別区が担う。「介護保険と、国民健康保険」「安心の心配に答える」「あと110日 進み方」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 13,
    date: "2026年12月22日",
    headline: "「成長の果実」は、どう暮らしに返る？",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no13-1.jpg",
    video: 166,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-13.mp4",
    videoPoster: "video-shimbun-kaisetsu-13-poster.jpg",
    note: "全5ページ。一面は「「成長の果実」は、どう暮らしに返る？」。協定書案に住民還元を明記したこと。「広域で稼ぎ、身近で使う」「前提を並べる」「あと110日 還元を数える」「気になる問いに答えます」も収録。大阪のまち並みのイメージ図つき。"
  },
  {
    no: 10,
    slug: "yukan10",
    label: "夕刊 第10号",
    date: "2026年12月21日",
    headline: "暮らしは、近くなる",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan10-1.jpg",
    note: "全5ページ。一面は「暮らしは、近くなる」。保健所は4つの特別区それぞれに、市営住宅は特別区営住宅として続く。「保健所と、市営住宅」「暮らしの心配に答える」「あと111日 進み方」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 12,
    date: "2026年12月21日",
    headline: "3度目の住民投票、何が変わった？",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no12-1.jpg",
    video: 163,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-12.mp4",
    videoPoster: "video-shimbun-kaisetsu-12-poster.jpg",
    note: "全5ページ。一面は「3度目の住民投票、何が変わった？」。副首都法の成立と投票率に下限はないこと。「変わったこと」「疑問に答える」「あと111日 票を数える」「気になる問いに答えます」も収録。大阪のまち並みのイメージ図つき。"
  },
  {
    no: 9,
    slug: "yukan9",
    label: "夕刊 第9号",
    date: "2026年12月20日",
    headline: "待つだけでは、進まない",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan9-1.jpg",
    note: "全5ページ。一面は「待つだけでは、進まない」。国民民主大阪の反対表明を受けて、決まっている協定書案で進める。「特別市と、特別区」「反対の理由を点検」「あと112日 進み方を数える」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 11,
    date: "2026年12月20日",
    headline: "「大阪都」には、変わらない",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no11-1.jpg",
    video: 160,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-11.mp4",
    videoPoster: "video-shimbun-kaisetsu-11-poster.jpg",
    note: "全5ページ。一面は「「大阪都」には、変わらない」と、住所に今の区名が残ること。「住所の書き方」「東京と、同じ？」「あと112日 名前を数える」「気になる問いに答えます」も収録。大阪のまち並みのイメージ図つき。"
  },
  {
    no: 8,
    slug: "yukan8",
    label: "夕刊 第8号",
    date: "2026年12月19日",
    headline: "税金は、暮らしへ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan8-1.jpg",
    note: "全5ページ。一面は「税金は、暮らしへ」。75.1％が特別区側へ、24.9％は広域の仕事へ。「お財布の分け方」「吸い上げは起きる？」「あと113日 お財布を数える」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 10,
    date: "2026年12月19日",
    headline: "税金は、どこへ行く？",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no10-1.jpg",
    video: 157,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-10.mp4",
    videoPoster: "video-shimbun-kaisetsu-10-poster.jpg",
    note: "全5ページ。一面は「税金は、どこへ行く？」と、75.1％試算が戻ること。「吸い上げは起きる？」「試算はどこまで？」「あと113日 お財布を数える」「気になる問いに答えます」も収録。大阪のまち並みのイメージ図つき。"
  },
  {
    no: 7,
    slug: "yukan7",
    label: "夕刊 第7号",
    date: "2026年12月18日",
    headline: "止まらない大阪へ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan7-1.jpg",
    note: "全5ページ。一面は「止まらない大阪へ」。非常時の受け皿と第二の成長エンジン、暮らしは特別区。「二つの柱」「もう決まった？」「あと114日 二つの柱を数える」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 9,
    date: "2026年12月18日",
    headline: "「副首都」って何をするまち？",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no9-1.jpg",
    video: 154,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-9.mp4",
    videoPoster: "video-shimbun-kaisetsu-9-poster.jpg",
    note: "全5ページ。一面は「「副首都」って何をするまち？」と、二つの柱で読むこと。「二つの柱と多極分散」「もう決まった？」「あと114日 手順を並べる」「気になる問いに答えます」も収録。大阪のまち並みのイメージ図つき。"
  },
  {
    no: 6,
    slug: "yukan6",
    label: "夕刊 第6号",
    date: "2026年12月17日",
    headline: "決めるのは、地域だ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan6-1.jpg",
    note: "全5ページ。一面は「決めるのは、地域だ」。区長も区議会も地域で選ぶ、窓口は今の場所。「地域で決める」「役所が増える？」「あと115日 地域を数える」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 8,
    date: "2026年12月17日",
    headline: "区長も区議会も、地域で選ぶ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no8-1.jpg",
    video: 151,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-8.mp4",
    videoPoster: "video-shimbun-kaisetsu-8-poster.jpg",
    note: "全5ページ。一面は「区長も区議会も、地域で選ぶ」と、24区は地域自治区に残ること。「行政区と特別区」「役所が増える？」「あと115日 手順を並べる」「気になる問いに答えます」も収録。区役所の窓口のイメージ図つき。"
  },
  {
    no: 5,
    slug: "yukan5",
    label: "夕刊 第5号",
    date: "2026年12月16日",
    headline: "司令塔は、一つだ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan5-1.jpg",
    note: "全5ページ。一面は「司令塔は、一つだ」。消防も水道も都市計画も大阪府へ、暮らしは特別区。「司令塔の仕事」「新しい二重行政？」「あと116日 司令塔を数える」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 7,
    date: "2026年12月16日",
    headline: "消防も水道も 司令塔は一つに",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no7-1.jpg",
    video: 148,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-7.mp4",
    videoPoster: "video-shimbun-kaisetsu-7-poster.jpg",
    note: "全5ページ。一面は消防・水道・都市計画「消防も水道も 司令塔は一つに」と、都市計画は府へであること。「広域の仕事」「新しい二重行政？」「あと116日 手順を並べる」「気になる問いに答えます」も収録。大阪の交通のイメージ図つき。"
  },
  {
    no: 4,
    slug: "yukan4",
    label: "夕刊 第4号",
    date: "2026年12月15日",
    headline: "まちの宝は、消えない",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan4-1.jpg",
    note: "全5ページ。一面は「まちの宝は、消えない」。財産12兆6,088億円の約7割は身近な側へ、動物園はそのまま。「施設の行き先」「財産は消える？」「あと117日 まちの宝を数える」「ぐるりん夕刊だよ」も収録。学校のイメージ図つき。"
  },
  {
    no: 6,
    date: "2026年12月15日",
    headline: "学校も公園も まちの宝は引き継ぐ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no6-1.jpg",
    video: 145,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-6.mp4",
    videoPoster: "video-shimbun-kaisetsu-6-poster.jpg",
    note: "全5ページ。一面はまちの施設と財産「学校も公園も まちの宝は引き継ぐ」と、動物園はそのままであること。「施設の行き先」「財産は消える？」「あと117日 手順を並べる」「気になる問いに答えます」も収録。学校と公園のイメージ図つき。"
  },
 {
 no: 3,
 slug: "yukan3",
 label: "夕刊 第3号",
 date: "2026年12月14日",
 headline: "暮らし、そのままだ",
 pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-5.jpg"],
 img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-1.jpg",
 pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3.pdf",
 thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan3-1.jpg",
 note: "全5ページ。一面は「暮らし、そのままだ」。窓口は24か所そのまま、区長は選挙で選ぶ、職員は差し引き620人増。「窓口そのまま」「心配に答える」「あと118日 暮らしを数える」「ぐるりん夕刊だよ」も収録。区役所の窓口のイメージ図つき。"
},
  {
    no: 5,
    date: "2026年12月14日",
    headline: "窓口は今の場所で続く",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no5-1.jpg",
    video: 142,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-5.mp4",
    videoPoster: "video-shimbun-kaisetsu-5-poster.jpg",
    note: "全5ページ。一面は暮らしのサービスと窓口「窓口は今の場所で続く」と、区長は選挙で選ぶこと。「変わらないこと」「区で差が出る？」「あと118日 手順を並べる」「気になる問いに答えます」も収録。区役所の窓口のイメージ図つき。"
  },
  {
    no: 2,
    slug: "yukan2",
    label: "夕刊 第2号",
    date: "2026年12月13日",
    headline: "大阪、プラスだらけ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan2-1.jpg",
    video: null,
    note: "訂正（2026年12月16日）：2面に連携協約の説明の訂正を明記して差し替えました。全5ページ。一面は「大阪、プラスだらけ」と、75.1％が戻ること、財政試算は10年すべて黒字で使える財源8,833億円、窓口は24か所そのまま。「プラス数字」「心配に答える」「あと119日 プラス」「ぐるりん夕刊だよ」も収録。2031年の梅田のイメージ図つき。"
  },
  {
    no: 4,
    date: "2026年12月13日",
    headline: "初期コスト624億円の正体",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no4-1.jpg",
    video: 138,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-4.mp4",
    videoPoster: "video-shimbun-kaisetsu-4-poster.jpg",
    note: "全5ページ。一面は初期コスト624億円の内訳「初期コスト624億円の正体」と、災害の拠点は4か所だけになる、は決まっていないこと。「災害の拠点は」「あと119日 手順を並べる」「気になる問いに答えます」も収録。2031年の梅田のイメージ図つき。"
  },
  {
    no: 1,
    slug: "yukan1",
    label: "夕刊 第1号",
    date: "2026年12月12日",
    headline: "負ける？ここからだ！",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/yukan1-1.jpg",
    video: null,
    videoSrc: null,
    videoPoster: null,
    note: "夕刊・全5ページ。一面は「このままでは負けてしまう」内部資料報道に答える「負ける？ここからだ！」。「心を動かす」「反対の動き」「あと120日 夕刊創刊」「ぐるりん夕刊だよ」も収録。梅田のイメージ図つき。"
  },
  {
    no: 3,
    date: "2026年12月12日",
    headline: "10,741票で決まった",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no3-1.jpg",
    video: 135,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-3.mp4",
    videoPoster: "video-shimbun-kaisetsu-3-poster.jpg",
    note: "全5ページ。一面は過去2回の住民投票の僅差「10,741票で決まった」と、職員の行き先（約12,800人）。「問われるのは何か」「あと120日 手順を並べる」「気になる問いに答えます」も収録。投票所のイメージ図つき。"
  },
  {
    no: 2,
    date: "2026年12月11日",
    headline: "「つなぎ連携協約」は後退ではない",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-2.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-3.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-4.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-5.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no2-1.jpg",
    video: 131,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-2.mp4",
    videoPoster: "video-shimbun-kaisetsu-2-poster.jpg",
    note: "訂正（2026年12月16日）：2面に連携協約の説明の訂正を明記して差し替えました。全5ページ。一面は2028年に副首都として始めて2031年の特別区へつなぐ二段構えの検証。「市民が失うものは何か？」「数字で見る副首都の現在地」「これからの日程」も収録。2031年の梅田のイメージ図つき。"
  },
  {
    no: 1,
    date: "2026年12月9日",
    headline: "トップ記事：住民投票までのロードマップ",
    pages: ["https://ryonaidn.github.io/fukusyuto-shimbun/issues/no1-1.jpg", "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no1-2.jpg"],
    img: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no1-1.jpg",
    pdf: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no1.pdf",
    thumb: "https://ryonaidn.github.io/fukusyuto-shimbun/issues/no1-1.jpg",
    video: 132,
    videoSrc: "https://ryonaidn.github.io/osaka-fukushuto-media/assets/video-shimbun-kaisetsu-1.mp4",
    videoPoster: "video-shimbun-kaisetsu-1-poster.jpg",
    note: "A4判・全2ページの印刷用PDF。ロードマップ／4特別区ひと目表／数字コーナー／Q&A 3問／ぐるりんのコーナー／サイトのQRコードを収録。印刷して紙で渡せます。"
  }
];
