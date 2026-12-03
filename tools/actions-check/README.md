# actions-check — ワークフロー案の検証（actionlint／zizmor）

`.github/workflows/` に未登録で残置しているワークフロー案8本
（link-check／lighthouse／ogp／image-optimize／pagefind／deploy-pages／
pr-preview／change-routing）を、登録前にローカルで検証する道具。
第6弾・基盤系（2026-12-03）で整備した。

- **actionlint**（1.7.12、MIT）： YAML 文法・式・シェルの誤り検出
- **zizmor**（1.33.1、MIT）： セキュリティ静的解析

実行： `sh run.sh`（初回は actionlint の取得と zizmor 用 venv を作る。
どちらも `.bin/` に置き、git 管理外）

## 初回結果（2026-12-03、v13.40）

### actionlint

- **deploy-pages.yml が YAML として壊れている**ことを検出（`on:` 配下の
  字下げが全て外れ、パース不能だった）。字下げを直して再検査し、
  **全8本 OK** になった。これが無ければ、登録した瞬間にエラーになる
  ファイルだった。

### zizmor（`--no-online-audits`、未抑制分の内訳）

| 監査項目 | 初回 | 修正後 | 備考 |
|---|---|---|---|
| template-injection | 2 | **0** | ogp.yml の `run:` 内 `${{ inputs.* }}` を `env:` 経由に変更 |
| excessive-permissions | 2 | **0** | lighthouse／link-check に `permissions: contents: read` を追加 |
| artipacked | 11 | 5 | 読み取り専用の6か所（change-routing の4か所、link-check、lighthouse）に `persist-credentials: false` を追加。残り5件は push が要るワークフロー（image-optimize／ogp／pagefind／deploy-pages／pr-preview）で、認証情報の保持が動作に必要なため意図的に残す |
| unpinned-uses | 26 | 26 | 全アクションがタグ参照（`@v4` 等）。ハッシュ固定は登録時にまとめて行う方針とし、ここでは記録のみ |

- 合計は 77 findings（うち抑制36）→ 65 findings（うち抑制34）。
- 抑制分は zizmor の既定で対象外になる低重要度の指摘。

## 役割分担

- 文法・式の誤り → actionlint、セキュリティ → zizmor、HTML の文法 →
  tools/html-validator（Nu）と tools の html-validate、という分担。
- ワークフロー登録（workflow スコープのトークン）後は、CI 側でも
  同じ検査を回すのが望ましい（現状はローカル実行のみ）。
