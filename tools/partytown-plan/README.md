# Partytown 構成案（保留）— GA4 の Web Worker 実行

最終ラウンド（第8弾サイト側）スカウト候補 Partytown
（@builder.io/partytown 0.10.3、MIT）の組み込み検討記録。
結論は **保留（構成案のみ）**。配置と Service Worker の共存までは
ローカル実測で成立したが、計測の実到達をこの環境から検証できないため、
本番の GA4 を無検証で載せ替えることはしない。

## Partytown とは何か

- gtag.js のようなサードパーティスクリプトを Web Worker
  （サンドボックス iframe＋専用 Service Worker）で実行し、
  メインスレッドの負荷を下げる仕組み
- 送信先は変わらず既存 GA4 のみで、新たなデータの行き先は増えない
- このサイトで GA4 が入っているのはトップページ（index.html）だけ
  （apply_pages_extras.py が Pages 版にのみ注入）。対象は1ページに限られる

## ローカル実測で確認できたこと（2026-12-03、v13.50 作業時）

- lib 一式（partytown.js／partytown-sw.js／partytown-atomics.js／
  partytown-media.js）を `assets/vendor/partytown/` に自前ホストし、
  サブパス配信（/osaka-fukushuto-ouen/）でもサンドボックス iframe が
  生成され、Partytown の SW が有効化する
- 既存の Serwist 製 sw.js（ルートスコープ）と Partytown の SW
  （vendor/partytown スコープ）は競合せず、両方が active になる
- gtag/js の取得リクエストは Worker 経由で発行される
- ページの表示・既存機能に変化はなく、コンソールの新規エラーもなし
  （Tippy 由来の既知 pageerror のみ）

## 保留の理由

- 計測の実到達（gtag の config 処理と google-analytics.com への
  g/collect 送信、web-vitals イベントの forward）は、この VM の
  ヘッドレス Chromium から外部 HTTPS へ到達できない
  （ERR_TUNNEL_CONNECTION_FAILED）ため検証できなかった
- 方式が壊れた場合、ページ側にエラーは出ず **GA4 の計測だけが
  無言で止まる** 失敗の形になる。無検証の載せ替えはリスクが見合わない
- 対象がトップ1ページのみで、効果（async 読み込み中の gtag.js の
  メインスレッド負荷の軽減）も限定的

## 入れる場合の構成（検証できる環境ができたとき）

1. lib 一式を `assets/vendor/partytown/` に自前ホストする
   （debug フォルダは除く）
2. apply_pages_extras.py の GA4_SNIPPET を Partytown 形式に差し替える：
   - メインスレッド側に dataLayer と gtag スタブを残す
     （web-vitals の `window.gtag('event', ...)` 呼び出しのため）
   - `window.partytown = { lib: '/osaka-fukushuto-ouen/assets/vendor/partytown/', forward: ['dataLayer.push'] }`
   - partytown.js を読み込み、gtag/js は `type="text/partytown"` で指定する
3. 検証は、実ブラウザで g/collect の送信と GA4 リアルタイムレポートへの
   到達を確認してから本番反映する（web-vitals のイベント送信も含める）
