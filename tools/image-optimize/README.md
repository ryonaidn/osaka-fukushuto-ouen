# image-optimize — 画像の自動圧縮（CI用）

sharp（Apache-2.0）で JPEG/PNG/WebP を再エンコードし、小さくなる場合だけ
置き換える。GPL の calibreapp/image-actions は使わない方針のため、
この自前スクリプト＋GitHub Actions（`.github/workflows/image-optimize.yml`）で回す。

ローカル実行:
```bash
cd tools/image-optimize && npm install
node optimize.mjs ../../assets --dry-run   # 見積もり
node optimize.mjs ../../assets             # 実行
```

## variants.mjs — レスポンシブ・バリアント生成（第3弾で追加、11ty/image 相当）

形式変換とサイズ違い生成はこちらが担当する（optimize.mjs の圧縮とは役割分担）。

```bash
node variants.mjs ../../assets/osaka-castle.jpg   # -800.webp / -1600.webp を生成
```

- 元画像の隣に `<名前>-800.webp`（幅800）と `<名前>-1600.webp`（幅1600、
  元が 1600px を超える場合のみ）を書き出す
- ページ側は `<picture><source type="image/webp" srcset="…" sizes="…">` で参照する
- 適用済み: library.html の素材13点、index.html のカルーセル等6点（v13.10）
