#!/bin/sh
# GitHub Actions ワークフロー案（.github/workflows/ の8本）の検査。
# - actionlint: YAML 文法・式・シェルスクリプトの誤り検出
# - zizmor: セキュリティ静的解析（権限過剰・式インジェクション・ピン留め等）
# どちらもローカル実行のみで、外部へデータは送らない（zizmor は --no-online-audits）。
set -e
cd "$(dirname "$0")"
if [ ! -x .bin/actionlint ]; then sh fetch.sh; fi
if [ ! -x .bin/venv/bin/zizmor ]; then
  python3 -m venv .bin/venv
  .bin/venv/bin/pip install -q zizmor
fi
echo "== actionlint =="
.bin/actionlint ../../.github/workflows/*.yml && echo "actionlint: 全ファイル OK"
echo
echo "== zizmor =="
.bin/venv/bin/zizmor --no-online-audits ../../.github/workflows/ || true
