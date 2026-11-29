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
# 追加要素の登録簿: (表示名, 既存判定マーカー, 注入関数)
# 将来の Pages 専用要素 (例: 閲覧者の声セクション) はここへ追加する。
# ---------------------------------------------------------------------------

EXTRAS = [
    ("Google Analytics (GA4)", GA4_MEASUREMENT_ID, inject_ga4),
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
