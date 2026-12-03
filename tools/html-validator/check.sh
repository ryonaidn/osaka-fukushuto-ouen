#!/bin/sh
# 全25ページを Nu Html Checker で検証し、結果を results.json に残す。
# 検証はローカル実行のみ（外部へページ内容は送らない）。
set -e
cd "$(dirname "$0")"
if [ ! -f .bin/vnu.jar ] || [ ! -x .bin/jre/bin/java ]; then sh fetch.sh; fi
cd ../..
tools/html-validator/.bin/jre/bin/java -jar tools/html-validator/.bin/vnu.jar \
  --format json index.html assets/*.html 2> tools/html-validator/results.json || true
python3 - <<'EOF'
import json, collections
d = json.load(open('tools/html-validator/results.json'))
msgs = d['messages']
errors = [m for m in msgs if m['type'] == 'error']
print(f"Nu Html Checker: 全{len(msgs)}件（error {len(errors)}件 / info {len(msgs)-len(errors)}件）")
for k, v in collections.Counter(m.get('message', '')[:60] for m in errors).most_common(5):
    print(f"  error x{v}: {k}…")
EOF
