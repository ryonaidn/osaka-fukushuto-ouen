# webhint-check — サイト品質チェック（webhint、手動実行）

第3弾で追加。webhint（Apache-2.0）を CI ではなくローカル／手動実行の形で使う。
設定は `.hintrc`：対象は全25ページ（local コネクタ）、検査セットは
当サイト向けに絞ってある（サーバー応答ヘッダー系・ビルド系・PWA マニフェスト系は
Pages では制御できないため off、セキュリティとメタ情報の基本項目は error）。

実行（リポジトリ直下から。対象パスが cwd 内に要るため、このフォルダからは実行しない）:

```bash
cd ~/workspace/fukushuto-deploy
tools/webhint-check/node_modules/.bin/hint -c tools/webhint-check/.hintrc .
```

## 初回結果（2026-12-03、v13.10 適用時）

- **0 errors / 191 warnings / 0 hints**
- 警告は全件 `no-inline-styles`（サイトの既存作法であるインラインスタイルの指摘。
  一括排除は大改修になるため、現状は記録のみ）
- error 指定した項目（disown-opener、meta-charset-utf-8、meta-viewport、
  no-protocol-relative-urls）は全ページ問題なし
