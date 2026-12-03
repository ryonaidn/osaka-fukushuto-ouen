# axe-check — アクセシビリティ検査（axe-core、手動実行）

第5弾・基盤系で追加。axe-core（MPL-2.0、**改変せず**ライブラリとして利用）で
全25ページを WCAG 2.0/2.1 の A/AA ルールで検査し、違反を集計する。
CI ではなくローカル／手動実行の形（GitHub Actions への組み込み案は
`.github/workflows/change-routing.yml` の page-check ジョブを参照）。

実行（このフォルダで）:

```bash
cd tools/axe-check && npm install && node check.mjs
```

- 前提: Puppeteer の Chrome が `~/.cache/puppeteer` にあること
  （無ければ環境変数 `CHROME_PATH` で実行ファイルを指定）
- 結果は `results.json` にページ別・ルール別で出力される
- ページはローカルHTTPサーバーで配信し、外部リクエスト（フォント等）は
  遮断して検査する

## 初回結果（2026-12-03、v13.30 適用時）

- **違反ノード合計 67件**（25ページ）。内訳は2ルールのみ:
  - `color-contrast`（serious）66件 — 全ページ共通の要素が中心。
    主なもの: LINE共有ボタンの白文字／#06c755（2.25:1）、現在地表示
    `span[aria-current="page"]` の黄文字／緑背景（3.74:1）、
    `.tag-orange`（3.06:1）、金色の `.sec-tag`（3.81:1）など
  - `aria-allowed-attr`（critical）1件 — index の `#hajimete` に付いた
    `aria-expanded`（アコーディオン用スクリプトが付与するもの）
- 今回（v13.30）追加した要素（ツアーボタン・地図の拡大ボタン等）は
  違反に含まれていない
- 既存デザインの配色に関わるため、本ラウンドでは**記録のみ**とし、
  配色の見直しは別途判断する（特に LINE ボタンはブランド色が絡む）
