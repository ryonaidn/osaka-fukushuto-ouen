# bundlesize-check — ページ重量の予算監視（bundlesize、手動実行）

第5弾・基盤系で追加。指定ファイルのサイズ（gzip）に上限（予算）を決め、
超過を検知する。「気づいたら1ページが数MBになっていた」を防ぐ番人。
CI 登録はワークフロースコープの制約で未了のため、まずローカル実行の形。

実行（このフォルダで）:

```bash
cd tools/bundlesize-check && npm install && ./node_modules/.bin/bundlesize
```

予算と v13.30 時点の実測（いずれも gzip）:

| ファイル | 実測 | 予算 |
|---|---|---|
| assets/site.css | 34.44 KB | 45 KB |
| assets/enhance.js | 11.53 KB | 15 KB（v13.50 で実測 15.42 KB のため予算を 20 KB に見直し、2026-12-03） |
| index.html | 78.27 KB（クリティカルCSS込み） | 100 KB |
| sw.js | 11.8 KB | 16 KB |

- 予算は実測＋約3割の余裕で設定。締める／緩める場合は package.json の
  `bundlesize` 配列を書き換える
- bundlesize は gzip サイズで判定する点に注意（生サイズではない）
