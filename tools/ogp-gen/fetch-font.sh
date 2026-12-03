#!/bin/sh
# Noto Sans JP（OFL）のフォントを取得する。フォント自体はリポジトリに含めない。
set -e
cd "$(dirname "$0")"
mkdir -p fonts
curl -sL -o fonts/noto-sans-jp-400.woff "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@5.1.0/files/noto-sans-jp-japanese-400-normal.woff"
curl -sL -o fonts/noto-sans-jp-700.woff "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@5.1.0/files/noto-sans-jp-japanese-700-normal.woff"
echo "fonts fetched"
