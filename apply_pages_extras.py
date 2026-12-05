#!/usr/bin/env python3
"""GitHub Pages 版専用の追加要素を各ページへ冪等に注入するスクリプト。

背景:
    GitHub Pages 版 (~/workspace/fukushuto-deploy/) の HTML は、
    Muse 版サイト (ソース) からの同期のたびに上書きコピーされる。
    Google アナリティクスなど「Pages 版だけの機能」は、同期後にこの
    スクリプトを再実行することで付け直せるよう、ここに集約する。

使い方:
    python3 apply_pages_extras.py [HTMLファイルのパス]
    (省略時はトップページ index.html と assets/ 配下の全ページを処理する)

冪等性:
    各追加要素は「既に含まれているか」をマーカー文字列で判定し、
    含まれていれば何もしない。二重注入は起きない。

追加要素の構成:
    - Google アナリティクス (GA4): トップページのみ
    - みんなの声セクション: トップページのみ
    - 分かりやすさフィードバック: 全ページ (印刷用チラシ flyer-print.html を除く)

変更履歴:
    - 2026-11-30: GA4・みんなの声・質問箱・質問への回答を追加
    - 2026-12-06: 質問箱と質問への回答を廃止 (投稿0件で未使用だったため、
      Ryo の指示)。代わりに全ページへ「分かりやすかったですか？」
      フィードバック (Google フォームへの事前入力リンク) を追加。
      質問箱の Google フォーム本体も同日削除済み (Drive のゴミ箱へ移動)。
"""

from pathlib import Path
import html as html_lib
import re
import sys
import urllib.parse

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
# 「みんなの声」は、このアンカーの直前に注入される。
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
# 追加要素 3: 「分かりやすかったですか？」フィードバック (2026-12-06 追加)
# 質問箱 (2026-11-30 追加) が投稿0件で未使用だったため廃止し、代わりに
# 全ページのフッター直前 (</main> の直前) へフィードバック欄を置く。
# ボタンは Google フォーム「分かりやすさアンケート」へのリンクで、
# 設問1 (3つの選択肢) と設問2 (ページ名・URL) が事前入力された状態で
# 開く (usp=pp_url + entry.* パラメータ)。サイト内で完結する送信の
# 仕組みは持たない。
#
# フォーム: 大阪副首都構想 応援サイト（非公式）｜分かりやすさアンケート
#   formId: 1gzFY7z0e8jgFqu58g_klXnkANqoEj__TbqSCAqByu7c
#   設問1 entry: 493403021 / 設問2 entry: 1656310825 / 設問3 entry: 692420645
#   (entry ID は 2026-12-06 にフォームの公開ページから取得し、
#    テスト送信で正しく記録されることを確認済み)
# 印刷用チラシ (flyer-print.html) は印刷レイアウト専用のため対象外。
# ---------------------------------------------------------------------------

FEEDBACK_MARKER = "pages-extra-feedback"

FEEDBACK_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfN1t6pmby1mXZ7DOi8JzXmtnLAw5tWEKCVSKohrzUbG8k40Q/viewform"
FEEDBACK_ENTRY_CHOICE = "entry.493403021"
FEEDBACK_ENTRY_PAGE = "entry.1656310825"
FEEDBACK_CHOICES = ("分かりやすかった", "だいたい分かった", "分かりにくかった")

SITE_BASE_URL = "https://ryonaidn.github.io/osaka-fukushuto-ouen/"

FEEDBACK_EXCLUDE = {"flyer-print.html"}


def feedback_url(page_title: str, page_url: str, choice: str) -> str:
    """事前入力つきフォームURL (HTML属性用に & を &amp; にした形) を返す。"""
    q_choice = urllib.parse.quote(choice)
    q_page = urllib.parse.quote(f"{page_title}｜{page_url}")
    raw = (
        f"{FEEDBACK_FORM_URL}?usp=pp_url"
        f"&{FEEDBACK_ENTRY_CHOICE}={q_choice}"
        f"&{FEEDBACK_ENTRY_PAGE}={q_page}"
    )
    return raw.replace("&", "&amp;")


def build_feedback_snippet(page_title: str, page_url: str) -> str:
    urls = [feedback_url(page_title, page_url, c) for c in FEEDBACK_CHOICES]
    return f"""      <!-- pages-extra-feedback: 分かりやすさフィードバック (GitHub Pages only, injected by apply_pages_extras.py) -->
      <section id="feedback">
        <div class="sec-head reveal">
          <span class="sec-tag tag-green">FEEDBACK</span>
          <h2>このページは分かりやすかったですか？</h2>
          <p>ボタンを押すと、アンケート（Googleフォーム）が新しいタブで開きます。ページ名は自動で入っています。分かりにくかった点や、追加してほしい説明も送れます。いただいた声は、ページの改善に使います。</p>
        </div>
        <div class="feedback-btns">
          <a class="btn btn-primary" href="{urls[0]}" target="_blank" rel="noopener">分かりやすかった</a>
          <a class="btn btn-ghost" href="{urls[1]}" target="_blank" rel="noopener">だいたい分かった</a>
          <a class="btn btn-ghost" href="{urls[2]}" target="_blank" rel="noopener">分かりにくかった</a>
        </div>
        <p class="note-small">アンケートフォームは、この非公式の応援サイトが用意したものです（大阪維新の会の公式フォームではありません）。</p>
        <style>
          #feedback .feedback-btns {{ display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-bottom: 12px; }}
          #feedback .note-small {{ text-align: center; }}
        </style>
      </section>

"""


def page_title_of(html: str) -> str:
    m = re.search(r"<title>(.*?)</title>", html, flags=re.S)
    if not m:
        return ""
    return html_lib.unescape(m.group(1)).strip()


def inject_feedback(html: str, page_title: str, page_url: str) -> str:
    """フィードバック欄を </main> の直前 (フッター直前) に注入する。"""
    snippet = build_feedback_snippet(page_title, page_url)
    idx = html.rfind("</main>")
    if idx != -1:
        return html[:idx] + snippet + html[idx:]
    idx = html.find("<footer")
    if idx == -1:
        raise ValueError("注入先 (</main> / <footer) が見つからないためフィードバック欄を注入できません")
    return html[:idx] + snippet + html[idx:]


# ---------------------------------------------------------------------------
# トップページ専用の追加要素の登録簿: (表示名, 既存判定マーカー, 注入関数)
# ---------------------------------------------------------------------------

INDEX_EXTRAS = [
    ("Google Analytics (GA4)", GA4_MEASUREMENT_ID, inject_ga4),
    ("みんなの声セクション", VOICES_MARKER, inject_voices),
]


def process_file(target: Path, script_dir: Path, is_index: bool) -> bool:
    """1ファイルを処理し、変更したら True を返す。"""
    html = target.read_text(encoding="utf-8")
    changed = False

    if is_index:
        for name, marker, inject in INDEX_EXTRAS:
            if marker in html:
                print(f"[skip] {target.name}: {name} は既に含まれています (marker: {marker})")
                continue
            html = inject(html)
            changed = True
            print(f"[inject] {target.name}: {name} を注入しました (marker: {marker})")

    if target.name in FEEDBACK_EXCLUDE:
        print(f"[skip] {target.name}: フィードバック欄の対象外ページです")
    elif FEEDBACK_MARKER in html:
        print(f"[skip] {target.name}: フィードバック欄は既に含まれています (marker: {FEEDBACK_MARKER})")
    else:
        rel = target.relative_to(script_dir).as_posix()
        page_url = SITE_BASE_URL if rel == "index.html" else SITE_BASE_URL + rel
        html = inject_feedback(html, page_title_of(html), page_url)
        changed = True
        print(f"[inject] {target.name}: フィードバック欄を注入しました (url: {page_url})")

    if changed:
        target.write_text(html, encoding="utf-8")
        print(f"書き戻し完了: {target}")
    return changed


def main() -> int:
    script_dir = Path(__file__).resolve().parent

    if len(sys.argv) > 1:
        target = Path(sys.argv[1]).resolve()
        process_file(target, script_dir, is_index=(target == (script_dir / "index.html")))
        return 0

    targets = [script_dir / "index.html"] + sorted((script_dir / "assets").glob("*.html"))
    for target in targets:
        process_file(target, script_dir, is_index=(target.name == "index.html" and target.parent == script_dir))
    print("すべての対象ファイルを処理しました")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
