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

撤去済みの要素 (過去に注入された分を取り除く処理だけを残す。再注入はしない):
    - 「分かりやすかったですか？」フィードバック: 2026-12-07 撤去
    - 「みんなの声」セクション: 2026-12-07 撤去

変更履歴:
    - 2026-11-30: GA4・みんなの声・質問箱・質問への回答を追加
    - 2026-12-06: 質問箱と質問への回答を廃止 (投稿0件で未使用だったため、
      Ryo の指示)。代わりに全ページへ「分かりやすかったですか？」
      フィードバック (Google フォームへの事前入力リンク) を追加。
      質問箱の Google フォーム本体も同日削除済み (Drive のゴミ箱へ移動)。
    - 2026-12-07: フィードバックを全ページから撤去 (Ryo 指示「ゴチャッてる」)。
    - 2026-12-07: 「みんなの声」セクションを撤去 (Ryo 指示「いらへんわ」)。
      声の投稿フォームと voices.json のデータは残してある (サイトから
      外しただけ)。あわせて「質問への回答」コーナーの表示が残っていない
      ことも確認済み (コーナー自体は 2026-12-06 に廃止済みで、
      qa-answers.json は未使用のまま残置)。
"""

from pathlib import Path
import re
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
# 旧・追加要素 2: 「みんなの声」セクション (2026-11-30 追加)
# 2026-12-07、Ryo 指示 (「いらへんわ」) で撤去しました。
# 声の投稿フォーム (Google フォーム) と voices.json のデータは残して
# あります (サイトから外しただけ)。
# ここでは、過去に注入されたセクションが残っているファイルから
# 取り除く処理だけを残します。再注入はしません。
# ---------------------------------------------------------------------------

VOICES_MARKER = "pages-extra-voices"

_VOICES_RE = re.compile(
    r" *<!-- pages-extra-voices:.*?-->\n"
    r" *<section id=\"voices\">.*?</section>\n\n?",
    re.S,
)


def strip_voices(html: str) -> str:
    """過去に注入された「みんなの声」セクションがあれば取り除く (無ければそのまま)。"""
    if VOICES_MARKER not in html:
        return html
    return _VOICES_RE.sub("", html)


# ---------------------------------------------------------------------------
# 旧・追加要素 3: 「分かりやすかったですか？」フィードバック (2026-12-06 追加)
# 2026-12-07、Ryo 指示 (「ゴチャッてる」) で全ページから撤去しました。
# アンケートの Google フォーム自体は残してあります (サイトから外しただけ)。
# ここでは、過去に注入された欄が残っているファイルから取り除く処理だけを
# 残します。再注入はしません。
# ---------------------------------------------------------------------------

FEEDBACK_MARKER = "pages-extra-feedback"

_FEEDBACK_RE = re.compile(
    r" *<!-- pages-extra-feedback:.*?-->\n"
    r" *<section id=\"feedback\">.*?</section>\n\n?",
    re.S,
)


def strip_feedback(html: str) -> str:
    """過去に注入されたフィードバック欄があれば取り除く (無ければそのまま)。"""
    if FEEDBACK_MARKER not in html:
        return html
    return _FEEDBACK_RE.sub("", html)


# ---------------------------------------------------------------------------
# トップページ専用の追加要素の登録簿: (表示名, 既存判定マーカー, 注入関数)
# ---------------------------------------------------------------------------

INDEX_EXTRAS = [
    ("Google Analytics (GA4)", GA4_MEASUREMENT_ID, inject_ga4),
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

    stripped = strip_feedback(html)
    if stripped != html:
        html = stripped
        changed = True
        print(f"[remove] {target.name}: フィードバック欄を撤去しました (2026-12-07 Ryo指示)")

    stripped = strip_voices(html)
    if stripped != html:
        html = stripped
        changed = True
        print(f"[remove] {target.name}: 「みんなの声」セクションを撤去しました (2026-12-07 Ryo指示)")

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
