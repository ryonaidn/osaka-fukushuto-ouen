#!/usr/bin/env python3
"""Pagefind 索引を再生成する（2026-12-11 組み込み）。

使い方（デプロイ同期と apply_pages_extras.py の後、commit 前）:
    cd ~/workspace/fukushuto-deploy && python3 build_pagefind.py

仕組み:
    データ駆動ページ（blog-article.html?no=N 等）は静的HTMLに本文が無いため、
    assets/*-data.js の本文から索引専用HTMLを一時フォルダに生成し、
    静的ページ本文と合わせて Pagefind で索引化する。
    生成した索引は pagefind/ に置く。索引専用HTML自体は公開しない。
    結果リンク先は data-pagefind-meta の href（実記事URL）を検索UIが使う。

対象:
    ブログ全記事・Q&A全項目・判定所全件・用語集・24区・
    ポッドキャスト全回（説明＋文字起こし）・副首都新聞・静的ページ本文。
"""
import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
PAGEFIND_DIR = Path.home() / "workspace/github-tools/pagefind"

# 静的ページのうち索引から外すもの（描画専用・検索自身・オフライン用）
SKIP_STATIC = {
    "blog-article.html", "qa-article.html", "claim-article.html",
    "ward-article.html", "podcast-article.html", "glossary-article.html",
    "search.html", "offline.html",
}


def strip_tags(s):
    if not isinstance(s, str):
        return ""
    s = re.sub(r"<script.*?</script>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<style.*?</style>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def collect_strings(obj, skip_keys=()):
    out = []
    if isinstance(obj, str):
        out.append(strip_tags(obj))
    elif isinstance(obj, list):
        for v in obj:
            out += collect_strings(v, skip_keys)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k in skip_keys:
                continue
            out += collect_strings(v, skip_keys)
    return [s for s in out if s]


def load_data():
    js = """
global.window = {};
const fs = require('fs');
for (const f of ['blog-data.js','qa-data.js','claim-data.js','glossary-terms.js',
                 'ward-data.js','podcast-data.js','podcast-transcripts.js','shimbun-data.js']) {
  require(process.argv[1] + '/' + f);
}
process.stdout.write(JSON.stringify(window));
"""
    r = subprocess.run(["node", "-e", js, str(ASSETS)],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def page_html(title, kind, kind_label, href, body_text):
    esc = html.escape
    return (
        '<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8">'
        f"<title>{esc(title)}</title></head>"
        '<body data-pagefind-body>'
        f'<h1 data-pagefind-meta="title">{esc(title)}</h1>'
        f'<p data-pagefind-meta="kind:{esc(kind_label)}" '
        f'data-pagefind-filter="kind:{esc(kind)}"></p>'
        f'<p data-pagefind-meta="href:{esc(href)}"></p>'
        f"<div>{esc(body_text)}</div>"
        "</body></html>"
    )


class TextExtractor(HTMLParser):
    SKIP_TAGS = {"script", "style", "header", "footer", "nav", "noscript", "svg"}
    SKIP_CLASS = ("update-history", "site-header", "footer-nav", "next-links",
                  "page-band", "xs-chips")

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.title = ""
        self._skip_depth = 0
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class", "")
        if tag == "title":
            self._in_title = True
        if self._skip_depth:
            self._skip_depth += 1
        elif tag in self.SKIP_TAGS or any(c in cls for c in self.SKIP_CLASS):
            self._skip_depth = 1

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if self._skip_depth:
            self._skip_depth -= 1

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        elif not self._skip_depth:
            t = data.strip()
            if t:
                self.parts.append(t)


def static_pages():
    files = [ROOT / "index.html"] + sorted(ASSETS.glob("*.html"))
    for f in files:
        if f.name in SKIP_STATIC:
            continue
        src = f.read_text(encoding="utf-8", errors="ignore")
        if 'data-pagefind-ignore' in src[:2000]:
            continue
        if 'http-equiv="refresh"' in src[:3000]:
            continue
        ex = TextExtractor()
        ex.feed(src)
        title = re.sub(r"\s+", " ", ex.title).strip()
        title = title.split("｜")[0].strip() or f.stem
        rel = f.relative_to(ROOT).as_posix()
        text = " ".join(ex.parts)
        if len(text) < 80:
            continue
        yield rel, title, text


def main():
    data = load_data()
    items = []  # (staging_rel, title, kind, kind_label, href, text)

    for a in data.get("BLOG_ARTICLES", []):
        text = " ".join(collect_strings(
            [a.get("genre"), a.get("tags"), a.get("body"), a.get("qa")],
            skip_keys=("cover", "img", "src", "href")))
        items.append((f"assets/blog-pages/no-{a['no']}.html", a["title"],
                      "blog", "ブログ", f"assets/blog-article.html?no={a['no']}", text))

    for q in data.get("QA_DATA", []):
        text = " ".join(collect_strings(
            [q.get("catLabel"), q.get("text") or q.get("body")]))
        items.append((f"assets/qa-pages/no-{q['no']}.html", q["title"],
                      "qa", "Q&A", f"assets/qa-article.html?no={q['no']}", text))

    claims = data.get("CLAIM_DATA", {})
    for c in claims.get("claims", []) + claims.get("others", []):
        text = " ".join(collect_strings(
            [c.get("card"), c.get("reply"), c.get("points"), c.get("qa")],
            skip_keys=("gif", "video", "img", "src")))
        items.append((f"assets/claim-pages/{c['id']}.html", c["claim"],
                      "claim", "判定所", f"assets/claim-article.html?id={c['id']}", text))

    for i, t in enumerate(data.get("GLOSSARY_TERMS", []), 1):
        text = " ".join(collect_strings([t.get("def"), t.get("keys")]))
        items.append((f"assets/glossary-pages/no-{i}.html", t["term"],
                      "term", "用語集", f"assets/glossary-article.html?no={i}", text))

    for w in data.get("WARD_DATA", []):
        text = " ".join(collect_strings(w, skip_keys=("key",)))
        items.append((f"assets/ward-pages/{w['key']}.html", f"{w['name']}はどうなる？",
                      "ward", "あなたの区", f"assets/ward-article.html?ward={w['key']}", text))

    transcripts = data.get("PODCAST_TRANSCRIPTS", {})
    for i, p in enumerate(data.get("PODCAST_EPISODES", []), 1):
        tr = transcripts.get(str(i), {})
        text = " ".join(collect_strings(
            [p.get("genre"), p.get("body"), tr.get("lines")],
            skip_keys=("audio", "link")))
        items.append((f"assets/podcast-pages/no-{i}.html",
                      f"ポッドキャスト第{i}回「{p['title']}」",
                      "podcast", "ポッドキャスト",
                      f"assets/podcast-article.html?no={i}", text))

    shimbun_text = " ".join(collect_strings(data.get("SHIMBUN_DATA", []),
                                            skip_keys=("pages", "img", "pdf", "thumb", "videoSrc", "videoPoster")))
    items.append(("assets/shimbun.html", "副首都新聞 ― 毎日発行、画像・PDFとも無料で拡散歓迎",
                  "shimbun", "副首都新聞", "assets/shimbun.html",
                  "副首都新聞 新聞 ミニ新聞 印刷 配布 拡散 ダウンロード " + shimbun_text))

    n_static = 0
    for rel, title, text in static_pages():
        if rel == "assets/shimbun.html":
            continue  # 上の新聞項目と重複させない
        items.append((rel, title, "page", "ページ", rel, text))
        n_static += 1

    with tempfile.TemporaryDirectory(prefix="pagefind-src-") as td:
        stage = Path(td)
        for rel, title, kind, label, href, text in items:
            p = stage / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(page_html(title, kind, label, href, text), encoding="utf-8")

        out = ROOT / "pagefind"
        if out.exists():
            shutil.rmtree(out)
        r = subprocess.run(
            ["npx", "--no-install", "pagefind", "--site", str(stage),
             "--output-path", str(out), "--force-language", "ja",
             "--max-fragments", "60"],
            cwd=PAGEFIND_DIR, capture_output=True, text=True)
        sys.stdout.write(r.stdout[-2000:])
        if r.returncode != 0:
            sys.stderr.write(r.stderr[-2000:])
            return r.returncode

    total = sum(f.stat().st_size for f in (ROOT / "pagefind").rglob("*") if f.is_file())
    print(f"indexed items: {len(items)} (static pages: {n_static})")
    print(f"pagefind bundle: {total/1024:.0f} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
