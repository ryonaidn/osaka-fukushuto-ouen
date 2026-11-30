#!/usr/bin/env python3
"""GitHub Pages 版専用の追加要素を index.html へ冪等に注入するスクリプト。

背景:
    GitHub Pages 版 (~/workspace/fukushuto-deploy/) の index.html は、
    Muse 版サイトからの同期のたびに上書きコピーされる。
    Google アナリティクスなど「Pages 版だけの機能」は、同期後にこの
    スクリプトを再実行することで付け直せるよう、ここに集約する。

使い方:
    python3 apply_pages_extras.py [index.html のパス]
    (省略時はこのスクリプトと同じフォルダの index.html)

冪等性:
    各追加要素は「既に含まれているか」をマーカー文字列で判定し、
    含まれていれば何もしない。二重注入は起きない。

新しい追加要素を足すとき:
    下の EXTRAS に、(名前, マーカー, 注入関数) を1つ追加するだけ。
    注入関数は html 文字列を受け取り、注入後の html を返す。
"""

from pathlib import Path
import sys

# ---------------------------------------------------------------------------
# 追加要素 1: Google アナリティクス (GA4)
# 測定IDは Ryo 本人が発行したもの (2026-11-30)。
# ---------------------------------------------------------------------------

GA4_MEASUREMENT_ID = "G-116560TLS8"

GA4_SNIPPET = f"""    <!-- Google tag (gtag.js) : GitHub Pages only, injected by apply_pages_extras.py -->
    <script async src="https://www.googletagmanager.com/gtag/js?id={GA4_MEASUREMENT_ID}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){{dataLayer.push(arguments);}}
      gtag('js', new Date());
      gtag('config', '{GA4_MEASUREMENT_ID}');
    </script>
"""


def inject_ga4(html: str) -> str:
    """GA4 タグを </head> の直前に注入する。"""
    anchor = "</head>"
    idx = html.find(anchor)
    if idx == -1:
        raise ValueError("</head> が見つからないため GA4 タグを注入できません")
    return html[:idx] + GA4_SNIPPET + html[idx:]


# ---------------------------------------------------------------------------
# 追加要素 2: 「みんなの声」セクション (2026-11-30 追加)
# 声は Google フォームで集め、承認済みのものだけを voices.json に載せる。
# セクションは voices.json を fetch して一覧とワードクラウドを描画する。
# ---------------------------------------------------------------------------

VOICES_MARKER = "pages-extra-voices"

VOICES_SNIPPET = """      <!-- pages-extra-voices: みんなの声 (GitHub Pages only, injected by apply_pages_extras.py) -->
      <section id="voices">
        <div class="sec-head reveal">
          <span class="sec-tag tag-green">VOICES</span>
          <h2>みんなの声</h2>
          <p>この応援サイトに寄せられた、大阪副首都構想への応援の声を紹介します。寄せられた声は、内容を確認のうえで掲載しています。あなたの声もぜひ聞かせてください。</p>
        </div>
        <div class="voices-cloud" id="voices-cloud" aria-label="声によく出てくる言葉"></div>
        <div class="voices-list" id="voices-list"></div>
        <p class="voices-empty" id="voices-empty" hidden>まだ声が届いていません。最初の声をお待ちしています。</p>
        <div class="voices-cta">
          <a class="btn btn-primary" href="https://docs.google.com/forms/d/e/1FAIpQLSdcJfmRkMITajhxhx5kAMuq3k1MgAJ0P9t4rMph2E_fMQFLGQ/viewform" target="_blank" rel="noopener">声を投稿する（Googleフォーム）</a>
          <p class="note-small">投稿フォームは、この非公式の応援サイトが用意したものです（大阪維新の会の公式フォームではありません）。</p>
        </div>
        <style>
          #voices .voices-cloud { display: flex; flex-wrap: wrap; gap: 0.35em 0.75em; align-items: baseline; justify-content: center; padding: 22px 16px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); margin-bottom: 18px; line-height: 1.5; text-align: center; }
          #voices .voices-cloud span { font-weight: 700; white-space: nowrap; }
          #voices .voices-list { display: grid; gap: 12px; grid-template-columns: 1fr; margin-bottom: 18px; }
          @media (min-width: 640px) { #voices .voices-list { grid-template-columns: 1fr 1fr; } }
          #voices .voice-card { background: var(--surface); border: 1px solid var(--line); border-left: 5px solid var(--green); border-radius: 12px; padding: 14px 16px; box-shadow: var(--shadow); }
          #voices .voice-card .voice-name { font-weight: 700; color: var(--green); margin: 0 0 6px; font-size: 0.9rem; }
          #voices .voice-card .voice-text { margin: 0; color: var(--ink); white-space: pre-wrap; word-break: break-word; }
          #voices .voices-empty { color: var(--ink-soft); text-align: center; padding: 4px 0 18px; }
          #voices .voices-cta { text-align: center; }
          #voices .voices-cta .note-small { margin-top: 10px; }
        </style>
        <script>
          (function () {
            var section = document.getElementById('voices');
            if (!section) return;
            fetch('voices.json', { cache: 'no-store' })
              .then(function (r) { if (!r.ok) throw new Error('fetch failed'); return r.json(); })
              .then(function (voices) {
                if (!Array.isArray(voices)) voices = [];
                var list = document.getElementById('voices-list');
                var cloud = document.getElementById('voices-cloud');
                var empty = document.getElementById('voices-empty');
                if (voices.length === 0) {
                  cloud.style.display = 'none';
                  list.style.display = 'none';
                  empty.hidden = false;
                  return;
                }
                voices.forEach(function (v) {
                  var card = document.createElement('article');
                  card.className = 'voice-card';
                  var name = document.createElement('p');
                  name.className = 'voice-name';
                  var rawName = (v && v.name != null) ? String(v.name).trim() : '';
                  name.textContent = rawName ? rawName : '匿名';
                  var text = document.createElement('p');
                  text.className = 'voice-text';
                  text.textContent = (v && v.text != null) ? String(v.text) : '';
                  card.appendChild(name);
                  card.appendChild(text);
                  list.appendChild(card);
                });
                // ワードクラウド: 簡易トークナイズで頻出語を数える
                var stopWords = {};
                ['です', 'ます', 'こと', 'もの', 'ため', 'よう', 'これ', 'それ', 'あれ', 'この', 'その', 'あの', 'ここ', 'そこ', 'とき', 'ところ', 'さん', 'たち', 'だけ', 'ほど', 'など', 'なん', 'かも', 'でも', 'けど', 'ので', 'から', 'まで', 'より', 'して', 'した', 'する', 'なる', 'ある', 'いる', '思う', '思い', 'たい', 'ない', 'れる', 'られる', 'せる', 'させる', 'てい', 'では', 'には', 'とは', 'ても', 'てもら', 'てほし'].forEach(function (w) { stopWords[w] = true; });
                var counts = {};
                voices.forEach(function (v) {
                  var t = (v && v.text != null) ? String(v.text) : '';
                  var tokens = t.split(/[^\\p{L}\\p{N}]+/u);
                  var words = [];
                  tokens.forEach(function (tok) {
                    if (!tok) return;
                    if (tok.length > 4) {
                      tok.split(/(?:は|が|を|の|と|も)/).forEach(function (p) { if (p) words.push(p); });
                    } else {
                      words.push(tok);
                    }
                  });
                  words.forEach(function (w) {
                    w = w.replace(/(です|でした|ます|ました|ください|思います|ほしい|したい|ている|ていた|して|した|する|なる|ある|いる)+$/g, '');
                    if (w.length < 2) return;
                    if (stopWords[w]) return;
                    if (/^[0-9]+$/.test(w)) return;
                    counts[w] = (counts[w] || 0) + 1;
                  });
                });
                var entries = Object.keys(counts).map(function (k) { return [k, counts[k]]; });
                entries.sort(function (a, b) { return b[1] - a[1]; });
                entries = entries.slice(0, 30);
                if (entries.length === 0) { cloud.style.display = 'none'; return; }
                var max = entries[0][1];
                var min = entries[entries.length - 1][1];
                var colors = ['var(--green)', 'var(--blue)', 'var(--cyan)', 'var(--orange)', 'var(--ink-soft)'];
                entries.forEach(function (e, i) {
                  var span = document.createElement('span');
                  var ratio = (max === min) ? 1 : (e[1] - min) / (max - min);
                  span.style.fontSize = (0.95 + ratio * 1.35).toFixed(2) + 'rem';
                  span.style.color = colors[i % colors.length];
                  if (ratio > 0.66) span.style.fontWeight = '800';
                  span.textContent = e[0];
                  cloud.appendChild(span);
                });
              })
              .catch(function () {
                section.style.display = 'none';
              });
          })();
        </script>
      </section>

"""


# ---------------------------------------------------------------------------
# 共通アンカー: 「最新情報を追うならここ」(情報ハブ) セクションの開始タグ。
# v3.49 のページ分割でトップページのマークアップが変わり、旧アンカーの
# コメント <!-- 情報ハブ導線（最新情報を追うならここ） --> は無くなった。
# 代わりに hub-strip コンテナの開始タグを使う。reveal クラスの有無で
# 壊れないよう、候補を2つ用意する。
# 「みんなの声」「質問箱」「質問への回答」は、このアンカーの直前に
# EXTRAS の順序で注入され、結果として 声 → 質問箱 → 回答 → 情報ハブ
# の並びになる。
# ---------------------------------------------------------------------------

HUB_ANCHORS = (
    '<div class="hub-strip reveal" id="hub">',
    '<div class="hub-strip reveal">',
    '<div class="hub-strip">',
)


def hub_anchor_index(html: str, feature: str) -> int:
    """情報ハブセクションの開始位置を返す。見つからなければ ValueError。"""
    for anchor in HUB_ANCHORS:
        idx = html.find(anchor)
        if idx != -1:
            return idx
    raise ValueError(f"情報ハブのアンカーが見つからないため「{feature}」を注入できません")


def inject_voices(html: str) -> str:
    """「みんなの声」セクションを、情報ハブ (最新情報を追うならここ) の直前に注入する。"""
    idx = hub_anchor_index(html, "みんなの声")
    return html[:idx] + VOICES_SNIPPET + html[idx:]


# ---------------------------------------------------------------------------
# 追加要素 3: 「質問箱」導線 (2026-11-30 追加)
# 質問専用フォームへの導線。「みんなの声」と同じアンカーの直前に注入する
# ため、EXTRAS の順序で声セクションの直後に並ぶ。
# ---------------------------------------------------------------------------

QABOX_MARKER = "pages-extra-qabox"

QABOX_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSceCeBYsz924Hkg0AZYEJBz9QtptAFMJ-Eria9uPDxLeAnfJQ/viewform"

QABOX_SNIPPET = f"""      <!-- pages-extra-qabox: 質問箱 (GitHub Pages only, injected by apply_pages_extras.py) -->
      <section id="qabox">
        <div class="sec-head reveal">
          <span class="sec-tag tag-green">Q&amp;A BOX</span>
          <h2>質問箱</h2>
          <p>構想のこと、サイトの内容への質問はこちらから。いただいた質問への回答は、このページの「質問への回答」に掲載します。</p>
        </div>
        <div class="qabox-cta">
          <a class="btn btn-primary" href="{QABOX_FORM_URL}" target="_blank" rel="noopener">質問する（Googleフォーム）</a>
          <p class="note-small">質問フォームは、この非公式の応援サイトが用意したものです（大阪維新の会の公式フォームではありません）。</p>
        </div>
        <style>
          #qabox .qabox-cta {{ text-align: center; }}
          #qabox .qabox-cta .note-small {{ margin-top: 10px; }}
        </style>
      </section>

"""


def inject_qabox(html: str) -> str:
    """「質問箱」ブロックを、「みんなの声」と同じアンカーの直前 (= 声セクションの直後) に注入する。"""
    idx = hub_anchor_index(html, "質問箱")
    return html[:idx] + QABOX_SNIPPET + html[idx:]


# ---------------------------------------------------------------------------
# 追加要素 4: 「質問への回答」セクション (2026-11-30 追加)
# 質問箱に寄せられた質問への回答は、返信先へ返すのではなくサイトに掲載
# する形になった (Ryo の意向変更)。回答は qa-answers.json に置き、
# 「みんなの声」と同じ流儀で fetch してカード表示する。
# 1件の形式: {"date": "2026-11-30", "name": "ニックネーム (任意)",
#            "question": "質問文", "answer": "回答文"}
# ---------------------------------------------------------------------------

QAANSWERS_MARKER = "pages-extra-qaanswers"

QAANSWERS_SNIPPET = """      <!-- pages-extra-qaanswers: 質問への回答 (GitHub Pages only, injected by apply_pages_extras.py) -->
      <section id="qa-answers">
        <div class="sec-head reveal">
          <span class="sec-tag tag-green">ANSWERS</span>
          <h2>質問への回答</h2>
          <p>質問箱に寄せられた質問への回答を、ここに掲載します。</p>
        </div>
        <div class="qa-list" id="qa-list"></div>
        <p class="qa-empty" id="qa-empty" hidden>まだ回答はありません。質問箱から質問をお寄せください。</p>
        <style>
          #qa-answers .qa-list { display: grid; gap: 12px; grid-template-columns: 1fr; }
          #qa-answers .qa-card { background: var(--surface); border: 1px solid var(--line); border-left: 5px solid var(--green); border-radius: 12px; padding: 14px 16px; box-shadow: var(--shadow); }
          #qa-answers .qa-card .qa-meta { font-weight: 700; color: var(--green); margin: 0 0 6px; font-size: 0.9rem; }
          #qa-answers .qa-card .qa-q { margin: 0 0 8px; color: var(--ink); white-space: pre-wrap; word-break: break-word; }
          #qa-answers .qa-card .qa-q::before { content: "Q. "; font-weight: 800; color: var(--green); }
          #qa-answers .qa-card .qa-a { margin: 0; color: var(--ink); white-space: pre-wrap; word-break: break-word; }
          #qa-answers .qa-card .qa-a::before { content: "A. "; font-weight: 800; color: var(--orange); }
          #qa-answers .qa-empty { color: var(--ink-soft); text-align: center; padding: 4px 0 18px; }
        </style>
        <script>
          (function () {
            var section = document.getElementById('qa-answers');
            if (!section) return;
            fetch('qa-answers.json', { cache: 'no-store' })
              .then(function (r) { if (!r.ok) throw new Error('fetch failed'); return r.json(); })
              .then(function (items) {
                if (!Array.isArray(items)) items = [];
                var list = document.getElementById('qa-list');
                var empty = document.getElementById('qa-empty');
                if (items.length === 0) {
                  list.style.display = 'none';
                  empty.hidden = false;
                  return;
                }
                items.forEach(function (v) {
                  var card = document.createElement('article');
                  card.className = 'qa-card';
                  var meta = document.createElement('p');
                  meta.className = 'qa-meta';
                  var rawName = (v && v.name != null) ? String(v.name).trim() : '';
                  var rawDate = (v && v.date != null) ? String(v.date).trim() : '';
                  meta.textContent = (rawName ? rawName : '匿名') + (rawDate ? '（' + rawDate + '）' : '');
                  var q = document.createElement('p');
                  q.className = 'qa-q';
                  q.textContent = (v && v.question != null) ? String(v.question) : '';
                  var a = document.createElement('p');
                  a.className = 'qa-a';
                  a.textContent = (v && v.answer != null) ? String(v.answer) : '';
                  card.appendChild(meta);
                  card.appendChild(q);
                  card.appendChild(a);
                  list.appendChild(card);
                });
              })
              .catch(function () {
                section.style.display = 'none';
              });
          })();
        </script>
      </section>

"""


def inject_qaanswers(html: str) -> str:
    """「質問への回答」セクションを、「みんなの声」「質問箱」と同じアンカーの直前 (= 質問箱の直後) に注入する。"""
    idx = hub_anchor_index(html, "質問への回答")
    return html[:idx] + QAANSWERS_SNIPPET + html[idx:]


# ---------------------------------------------------------------------------
# 追加要素の登録簿: (表示名, 既存判定マーカー, 注入関数)
# 将来の Pages 専用要素はここへ追加する。
# ---------------------------------------------------------------------------

EXTRAS = [
    ("Google Analytics (GA4)", GA4_MEASUREMENT_ID, inject_ga4),
    ("みんなの声セクション", VOICES_MARKER, inject_voices),
    ("質問箱ブロック", QABOX_MARKER, inject_qabox),
    ("質問への回答セクション", QAANSWERS_MARKER, inject_qaanswers),
]


def main() -> int:
    script_dir = Path(__file__).resolve().parent
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else script_dir / "index.html"

    html = target.read_text(encoding="utf-8")
    changed = False

    for name, marker, inject in EXTRAS:
        if marker in html:
            print(f"[skip] {name}: 既に含まれています (marker: {marker})")
            continue
        html = inject(html)
        changed = True
        print(f"[inject] {name}: 注入しました (marker: {marker})")

    if changed:
        target.write_text(html, encoding="utf-8")
        print(f"書き戻し完了: {target}")
    else:
        print("変更なし: すべての追加要素が既に含まれています")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
