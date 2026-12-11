#!/usr/bin/env bash
# push前チェック（v39.47 組み込み）
# 使い方: commit の前に  bash tools/prepush-check.sh
#   1) gitleaks: 変更・新規のテキストファイルだけを --redact でスキャン（値は表示しない）
#      全体スキャンは1.3GBで遅く、pagefind/・assets/vendor/ の第三者圧縮ファイルに
#      誤検出が出るため対象外。Lefthook はこのVMの git ラッパー制約
#      （core.hooksPath=/dev/null 強制）で install できないため手動実行の形。
#   2) 共通JS・SWの構文チェック
#   3) sw.js のプリキャッシュURLが実在するか（版数 ?v= の付け忘れ検出）
set -u
cd "$(dirname "$0")/.."
GITLEAKS="$HOME/workspace/github-tools/gitleaks/gitleaks"
fail=0

echo "== 1) gitleaks（変更ファイルのみ・redact） =="
files=$( { git diff --name-only HEAD; git ls-files --others --exclude-standard; } | sort -u \
  | grep -E '\.(html|js|css|json|xml|md|py|sh|cjs|mjs|txt|yml|yaml|toml|webmanifest)$' \
  | grep -vE '^(pagefind/|assets/vendor/)' || true )
if [ -z "$files" ]; then
  echo "対象ファイルなし"
elif [ ! -x "$GITLEAKS" ]; then
  echo "gitleaks が見つかりません: $GITLEAKS（~/workspace/github-tools/gitleaks/ に公式バイナリを配置）"
  fail=1
else
  count=$(printf '%s\n' "$files" | wc -l)
  echo "対象 ${count} ファイル"
  while IFS= read -r f; do
    [ -f "$f" ] || continue
    if ! "$GITLEAKS" dir "$f" -c .gitleaks.toml --redact --no-banner >/dev/null 2>&1; then
      echo "LEAK? $f （値は表示しません。gitleaks dir \"$f\" --redact で確認）"
      fail=1
    fi
  done <<< "$files"
  [ "$fail" -eq 0 ] && echo "検出なし"
fi

echo "== 2) 構文チェック =="
for f in assets/enhance.js assets/seasonal.js sw.js; do
  if node --check "$f" 2>/dev/null; then echo "OK $f"; else echo "NG $f"; fail=1; fi
done

echo "== 3) プリキャッシュ実在チェック =="
node - <<'NODE' || fail=1
const fs = require('fs');
const sw = fs.readFileSync('sw.js', 'utf8');
const urls = [...sw.matchAll(/'(\.\/[^']*)'/g)].map(m => m[1]);
let ng = 0;
for (const u of urls) {
  const p = u.replace(/^\.\//, '').split('?')[0] || 'index.html';
  if (!fs.existsSync(p)) { console.log('MISSING', u); ng++; }
}
console.log(`precache ${urls.length} 件 / 不在 ${ng} 件`);
process.exit(ng ? 1 : 0);
NODE

if [ "$fail" -eq 0 ]; then echo "prepush-check: PASS"; else echo "prepush-check: FAIL"; fi
exit "$fail"
