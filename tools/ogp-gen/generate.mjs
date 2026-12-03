// OGP画像（1200x630）を Satori（MPL-2.0、改変せず利用）で生成する。
// 使い方:
//   node generate.mjs --title "記事タイトル" [--label "ブログ"] [--out assets/ogp/xxx.png]
// フォントは fonts/ の Noto Sans JP（fetch-font.sh で取得、リポジトリには含めない）。
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");

const args = process.argv.slice(2);
function arg(name, fallback) {
  const i = args.indexOf("--" + name);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
}
const title = arg("title", "大阪副首都構想 応援サイト");
const label = arg("label", "ブログ");
const slug = createHash("sha1").update(title).digest("hex").slice(0, 10);
const out = resolve(root, arg("out", join("assets", "ogp", `ogp-${slug}.png`)));

const fonts = [
  { name: "Noto Sans JP", data: readFileSync(join(here, "fonts", "noto-sans-jp-400.woff")), weight: 400, style: "normal" },
  { name: "Noto Sans JP", data: readFileSync(join(here, "fonts", "noto-sans-jp-700.woff")), weight: 700, style: "normal" },
];

const el = (type, style, children) => ({ type, props: { style, children } });
const tree = el("div", {
  width: "100%", height: "100%", display: "flex", flexDirection: "column",
  backgroundColor: "#f7f9f2", fontFamily: "Noto Sans JP",
}, [
  el("div", { height: 26, backgroundColor: "#357a0d" }, ""),
  el("div", { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px" }, [
    el("div", { fontSize: 30, color: "#357a0d", fontWeight: 700, marginBottom: 22 }, label),
    el("div", { fontSize: 58, color: "#1d2417", fontWeight: 700, lineHeight: 1.35 }, title),
  ]),
  el("div", { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 72px 44px" }, [
    el("div", { fontSize: 28, color: "#1d2417", fontWeight: 700 }, "大阪副首都構想 応援サイト"),
    el("div", { fontSize: 20, color: "#6a7461" }, "非公式の応援サイトです"),
  ]),
]);

const svg = await satori(tree, { width: 1200, height: 630, fonts });
const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log("generated:", out, png.length, "bytes");
