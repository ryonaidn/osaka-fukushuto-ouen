// 用語集（assets/qa.html#glossary）の dt/dd テキストを抽出し、
// ふりがな付きHTMLを assets/ruby-data.js として事前生成する。
// 使い方: npm install && node generate.mjs
// 生成物は静的ファイルとして配信され、ページ表示時に kuromoji 辞書（約17MB）は読み込まれない。
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Kuroshiro from "kuroshiro";
import KuromojiAnalyzer from "kuroshiro-analyzer-kuromoji";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const qa = readFileSync(join(root, "assets", "qa.html"), "utf-8");
const section = qa.match(/<section id="glossary">([\s\S]*?)<\/section>/)[1];
const pairs = [...section.matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)];
const text = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const kuroshiro = new Kuroshiro();
await kuroshiro.init(new KuromojiAnalyzer());
const opts = { mode: "furigana", to: "hiragana" };
const out = [];
for (const [, dt, dd] of pairs) {
  out.push({
    term: await kuroshiro.convert(text(dt), opts),
    def: await kuroshiro.convert(text(dd), opts),
  });
}
const js =
  "/* ふりがなデータ: tools/ruby-gen/generate.mjs で事前生成（2026-12-03）。\n" +
  "   qa.html#glossary の用語・解説と同順。用語集の「ふりがな表示」ボタンで使う。 */\n" +
  "window.RUBY_GLOSSARY = " + JSON.stringify(out, null, 1) + ";\n";
writeFileSync(join(root, "assets", "ruby-data.js"), js);
console.log("generated:", out.length, "entries -> assets/ruby-data.js");
