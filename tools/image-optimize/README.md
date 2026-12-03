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
