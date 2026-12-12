/* enhance.js — 読みやすさ拡張（2026-12-03 v12.70 で追加、v13.00・v13.10・v13.20・v13.30・v13.40・v13.50 で拡張）
   1) BudouX: 本文の日本語を文節単位で改行しやすくする（vendor/budoux-ja.min.js）
   2) Tippy.js: 用語集（qa.html#glossary 全38語）と連動した用語ポップアップ
   3) Pagefind: サイト内全文検索（v13.00、インデックスは自前ホスト）
   4) ics: 住民投票日のカレンダー登録ボタン（.ics-btn）の共通実装（v13.00）
   5) Rough Notation: 要点への手描き風アノテーション（v13.00、[data-annotate] のみ）
   6) Lenis: マンガページのスムーズスクロール（v13.00、対象ページ限定）
   7) sharer.js: フッターの共有ボタン（追跡なし、v13.00）
   8) Service Worker（Serwist製 sw.js）の登録（v13.00）
   9) PhotoSwipe: マンガ・図解GIF・素材集・ブログの画像ビューア（v13.10、対象ページ限定）
   10) canvas-confetti: 達成モーメントだけの控えめな紙吹雪（v13.10）
   11) WanaKana: 検索窓のローマ字入力→かな変換の補助（v13.10）
   12) lite-youtube-embed: YouTube 埋め込みの軽量表示（v13.20、トップの公式動画2本）
   13) quicklink: 同一サイト内リンクの先読み（v13.20、データセーバー時は無効）
   14) AnchorJS: 長文ページの見出しへのアンカーリンク（v13.20、対象ページ限定）
   15) tocbot: 長文ページの目次（v13.20、対象ページ限定）
   16) Driver.js: トップの「はじめての人へ」ガイドツアー（v13.30、トップのみ。
       初回訪問時に1回だけ自動開始し、ボタンからいつでも再生できる）
   17) svg-pan-zoom: データマップ（numbers）の拡大・移動（v13.30、対象ページ限定。
       ホイールズームは無効＝ページスクロールの邪魔をしない）
   18) web-vitals: 実端末のパフォーマンス実測（LCP／INP／CLS 等）を、導入済みの
       GA4 へイベントとして集約（v13.40、全ページ。送信先は GA4 のみ）
   19) lucide: enhance.js が差し込む操作系UIのアイコンを線画SVGに統一（v13.40。
       検索・閉じる・カレンダー登録・地図の拡大縮小・共有ラベル。ISC）
   20) CountUp.js: 数字が主役の統計値だけ、画面に入ったときに数え上げる
       演出（v13.50、numbers のみ。動きを減らす設定では演出なし＝
       最初から確定値の表示。MIT）
   21) D3.js: 24区の高齢化率×子ども割合の散布図（v13.50、numbers のみ。
       uPlot＝市全体の時系列、データマップ＝地理の色分けとは別の
       「区と区の関係」を見る図。データはデータマップと同じ公表資料。ISC）
   22) 「サイトの使い方」ポップアップ（v21.10、全ページ＝flyer-print は
       enhance.js を読まないため自動で対象外）。訪問のたびに右下へ小さく
       表示し、guide.html の要点と各コーナーへのリンクを案内する。
       「次回から表示しない」にチェックして閉じた端末では localStorage
       （fukushuto.guidePopup.hide）に記録し、以後は表示しない。
       背景を覆わず、スクロールや他の操作は妨げない。
   23) 横開閉サイドタブ欄（v21.20、全ページ＝flyer-print は対象外）。
       左端の細いタブから開くサイドバー式のページ一覧で、構成は
       再編後のトップナビ＋右上の補助リンクと一致させている。
       v21.60 で全ページ・応援ツールの全項目を載せる形に拡充した。
   24) ダークモード切替ボタン（v26.60、全ページ＝flyer-print は対象外）。
   25) フッターの出典・更新履歴アコーディオン（v27.80、全ページ＝flyer-print は対象外）。
       「画像の出典・ライセンス」と「更新履歴」を、見出し＋開閉ボタンだけの
       形に畳む（既定は閉）。ページ側で既に畳まれている場合は二重処理しない。
       ヘッダーに「ダークモード：オン／オフ」ボタンを差し込む。テーマの
       適用そのものは各ページ <head> の早期スクリプトが html の
       data-theme 属性で行い（未設定時は端末の prefers-color-scheme に
       追随）、ここでは表示の反映とクリック時の切替・保存
       （localStorage の fukushuto.theme）だけを担う。
   26) AutoAnimate: ブログ・動画・ポッドキャスト一覧の絞り込み並び替え
       アニメーション（v39.57、対象ページ限定・遅延読込。動きを減らす
       設定では読み込まない。MIT）
   どれも自前ホストのライブラリだけを使い、外部へデータは送らない。
   動的に描画される内容（ブログ記事など）には適用されない。 */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  var GLOSS_PAGES = [
    'index.html', 'concept.html', 'qa.html', 'numbers.html', 'mirai.html',
    'kyotei.html', 'taian.html', 'kawaranai.html', 'jisseki.html',
    'family.html', 'myward.html', 'news.html', 'info.html', 'library.html'
  ];
  var glossEnabled = GLOSS_PAGES.indexOf(page) !== -1;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
  }

  /* ---------------- BudouX ---------------- */
  function applyBudoux() {
    if (!window.customElements || !customElements.get('budoux-ja')) return;
    var els = document.querySelectorAll('p, li, dd, td');
    els.forEach(function (el) {
      if (el.closest('header, nav, footer, script, style, form, .tool-block, #glossary, .update-history')) return;
      if (el.querySelector('button, input, select, textarea, canvas, video, iframe, svg, form, div, ul, ol, table, section, article')) return;
      var text = el.textContent.replace(/\s+/g, '');
      if (text.length < 10) return;
      var bx = document.createElement('budoux-ja');
      while (el.firstChild) bx.appendChild(el.firstChild);
      el.appendChild(bx);
    });
  }

  /* ---------------- 用語ポップアップ ---------------- */
  var SKIP_SEL = 'a, button, script, style, nav, header, footer, h1, h2, h3, dt, select, textarea, form, .tool-block, #glossary, .update-history, .gloss-term, [data-nogloss]';

  function wrapGlossTerms() {
    if (!window.GLOSSARY_TERMS) return 0;
    var entries = [];
    window.GLOSSARY_TERMS.forEach(function (t) {
      t.keys.forEach(function (k) {
        if (k.length >= 2) entries.push({ key: k, term: t.term, def: t.def });
      });
    });
    entries.sort(function (a, b) { return b.key.length - a.key.length; });

    var used = {};   // 1ページにつき各用語1回まで
    var wrapped = 0;
    var MAX_WRAP = 80;

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || node.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
        var p = node.parentElement;
        if (!p || p.closest(SKIP_SEL)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(function (node) {
      if (wrapped >= MAX_WRAP) return;
      var text = node.nodeValue;
      // このテキストノード内で最も早い位置に現れる未使用キーを探す
      var best = null;
      entries.forEach(function (e) {
        if (used[e.term]) return;
        var idx = text.indexOf(e.key);
        if (idx !== -1 && (!best || idx < best.idx || (idx === best.idx && e.key.length > best.entry.key.length))) {
          best = { idx: idx, entry: e };
        }
      });
      if (!best) return;
      var e = best.entry;
      var frag = document.createDocumentFragment();
      var before = text.slice(0, best.idx);
      var after = text.slice(best.idx + e.key.length);
      if (before) frag.appendChild(document.createTextNode(before));
      var span = document.createElement('span');
      span.className = 'gloss-term';
      span.setAttribute('tabindex', '0');
      span.setAttribute('data-term', e.term);
      span.textContent = e.key;
      frag.appendChild(span);
      if (after) frag.appendChild(document.createTextNode(after));
      node.parentNode.replaceChild(frag, node);
      used[e.term] = true;
      wrapped++;
    });
    return wrapped;
  }

  function initTippy() {
    if (!window.tippy) return;
    var byTerm = {};
    window.GLOSSARY_TERMS.forEach(function (t) { byTerm[t.term] = t; });
    var qaHref = base + 'qa.html#glossary';
    tippy('.gloss-term', {
      allowHTML: true,
      theme: 'fukushuto',
      placement: 'top',
      maxWidth: 320,
      delay: [80, 0],
      content: function (ref) {
        var t = byTerm[ref.getAttribute('data-term')];
        if (!t) return '';
        return '<strong>' + esc(t.term) + '</strong><br>' + esc(t.def) +
               '<br><a href="' + qaHref + '" style="color:#9fd8bb;text-decoration:underline;">用語集で見る</a>';
      }
    });
  }

  /* ---------------- 起動 ---------------- */
  function start() {
    var jobs = [];
    // BudouX は全ページ
    jobs.push(loadScript(base + 'vendor/budoux-ja.min.js').then(applyBudoux).catch(function () {}));
    if (glossEnabled) {
      loadCss(base + 'vendor/tippy.css');
      jobs.push(
        loadScript(base + 'glossary-terms.js')
          .then(function () { return loadScript(base + 'vendor/tippy-bundle.umd.min.js'); })
          .then(function () { if (wrapGlossTerms() > 0) initTippy(); })
          .catch(function () {})
      );
    }
    return Promise.all(jobs);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ============ v13.00 拡張（検索・カレンダー・注釈・スクロール・共有・PWA） ============ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var rootBase = base.replace(/assets\/$/, ''); // サイトのルート（pagefind/ や sw.js の置き場）
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  /* ---------------- 3) サイト内検索（Pagefind） ---------------- */
  var searchUiLoaded = false;
  var searchTrap = null; // focus-trap（v39.47）：検索オーバーレイを開いている間、Tab移動をパネル内に閉じ込める
  function activateSearchTrap(overlay) {
    var panel = overlay.querySelector('.search-panel');
    if (!panel) return;
    function go() {
      if (!window.focusTrap || searchTrap) return;
      try {
        searchTrap = window.focusTrap.createFocusTrap(panel, {
          escapeDeactivates: false, // Escは既存のkeydown処理で閉じる
          clickOutsideDeactivates: false,
          initialFocus: false,
          fallbackFocus: panel
        });
        searchTrap.activate();
      } catch (err) { searchTrap = null; }
    }
    if (window.focusTrap) { go(); return; }
    loadScript(base + 'vendor/tabbable.umd.min.js')
      .then(function () { return loadScript(base + 'vendor/focus-trap.umd.min.js'); })
      .then(go).catch(function () {}); // 読めなくても検索自体は従来どおり使える
  }
  function openSearch() {
    var overlay = document.getElementById('site-search-overlay');
    if (!overlay) return;
    overlay.hidden = false;
    activateSearchTrap(overlay);
    document.body.style.overflow = 'hidden';
    if (!searchUiLoaded && window.PagefindUI) {
      searchUiLoaded = true;
      new window.PagefindUI({
        element: '#site-search-ui',
        bundlePath: rootBase + 'pagefind/',
        showImages: false,
        showSubResults: true,
        resetStyles: false,
        /* 日本語複合語（区役所など）を分かち書きの区切りをまたいで当てる */
        processTerm: function (term) {
          term = (term || '').trim();
          return (!term || /[\s　"]/.test(term)) ? term : '"' + term + '"';
        }
      });
    }
    var input = overlay.querySelector('.pagefind-ui__search-input');
    if (input) setTimeout(function () { input.focus(); }, 60);
  }
  function closeSearch() {
    var overlay = document.getElementById('site-search-overlay');
    if (!overlay || overlay.hidden) return;
    if (searchTrap) { try { searchTrap.deactivate(); } catch (err) {} searchTrap = null; }
    overlay.hidden = true;
    document.body.style.overflow = '';
  }
  function initSearch() {
    var sns = document.querySelector('.site-header .site-sns');
    if (!sns || document.getElementById('site-search-overlay')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sns-btn search-open-btn';
    btn.setAttribute('aria-label', 'サイト内検索を開く');
    btn.innerHTML = '<svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg><span>検索</span>';
    btn.addEventListener('click', function () {
      if (window.PagefindUI) { openSearch(); return; }
      loadCss(rootBase + 'pagefind/pagefind-ui.css');
      loadScript(rootBase + 'pagefind/pagefind-ui.js').then(openSearch).catch(function () {});
    });
    sns.appendChild(btn);

    var overlay = document.createElement('div');
    overlay.id = 'site-search-overlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'サイト内検索');
    overlay.innerHTML =
      '<div class="search-panel">' +
      '<div class="search-panel-head"><strong>サイト内検索</strong>' +
      '<button type="button" class="search-close-btn" aria-label="検索を閉じる">閉じる<svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>' +
      '<div id="site-search-ui"></div>' +
      '<p class="search-note">Q&amp;A・用語集・解説ページ・マンガの説明文など、サイト全体から探せます。</p>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.search-close-btn').addEventListener('click', closeSearch);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeSearch(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSearch(); });
  }

  /* ---------------- 4) カレンダー登録（ics） ---------------- */
  var ICS_INLINE_PAGES = ['kawaranai.html', 'tool.html']; // 自前の downloadICS 実装があるページは二重に付けない
  function initIcs() {
    if (ICS_INLINE_PAGES.indexOf(page) !== -1) return;
    initCalIcs();
    var btns = document.querySelectorAll('.ics-btn');
    if (!btns.length) return;
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        loadScript(base + 'vendor/ics.min.js').then(function () {
          if (!window.ICS) return;
          var r = window.ICS.createEvent({
            productId: '-//osaka-fukushuto-ouen//vote-reminder//JP',
            uid: 'osaka-fukushuto-vote-20270411@ryonaidn.github.io',
            title: '大阪副首都構想 住民投票（2027年4月11日（予定））',
            description: '住民投票は2027年4月11日（予定）です。日程は予定であり、正式決定後に変更される場合があります。正式な投票日は今後決まります。最新情報は大阪市の公式情報でご確認ください。大阪副首都構想 応援サイト（非公式）：https://ryonaidn.github.io/osaka-fukushuto-ouen/',
            start: [2027, 4, 11],
            end: [2027, 4, 12],
            alarms: [{
              action: 'display',
              description: '明日は住民投票の日です（2027年4月11日（予定））',
              trigger: { days: 1, before: true }
            }]
          });
          if (r.error || !r.value) return;
          var blob = new Blob([r.value], { type: 'text/calendar;charset=utf-8' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'osaka-fukushuto-vote-20270411.ics';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
          var note = b.parentNode.querySelector('.ics-done-note');
          if (!note) {
            note = document.createElement('p');
            note.className = 'ics-done-note note-small';
            b.parentNode.insertBefore(note, b.nextSibling);
          }
          note.textContent = 'カレンダー用ファイル（.ics）を保存しました。開くと、2027年4月11日（予定）で予定を登録できます。';
        }).catch(function () {});
      });
    });
  }


  /* イベントカレンダー（calendar.html）の各日程用 .ics 生成。
     ボタン側の data 属性（既存の確定日程のみ）から作り、外部送信はしない。
     iPhone の標準カレンダー等、Google カレンダー以外のアプリ向け。 */
  function initCalIcs() {
    var btns = document.querySelectorAll('.cal-ics-btn');
    if (!btns.length) return;
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        loadScript(base + 'vendor/ics.min.js').then(function () {
          if (!window.ICS) return;
          function ymd(v) { return v.split('-').map(function (x) { return parseInt(x, 10); }); }
          var title = b.getAttribute('data-title') || '';
          var r = window.ICS.createEvent({
            productId: '-//osaka-fukushuto-ouen//event-calendar//JP',
            uid: (b.getAttribute('data-uid') || 'event') + '@ryonaidn.github.io',
            title: title,
            description: '大阪副首都構想 応援サイト（非公式）のイベントカレンダーより。日程は予定・想定を含みます。最新情報は公式発表をご確認ください。https://ryonaidn.github.io/osaka-fukushuto-ouen/assets/calendar.html',
            start: ymd(b.getAttribute('data-start')),
            end: ymd(b.getAttribute('data-end'))
          });
          if (r.error || !r.value) return;
          var blob = new Blob([r.value], { type: 'text/calendar;charset=utf-8' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = (b.getAttribute('data-uid') || 'event') + '.ics';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
          var note = b.parentNode.querySelector('.ics-done-note');
          if (!note) {
            note = document.createElement('p');
            note.className = 'ics-done-note note-small';
            b.parentNode.appendChild(note);
          }
          note.textContent = 'カレンダー用ファイル（.ics）を保存しました。開くと「' + title + '」を予定に登録できます。';
        }).catch(function () {});
      });
    });
  }

  /* ---------------- 5) 手描き風アノテーション（Rough Notation） ---------------- */
  function initAnnotate() {
    var els = document.querySelectorAll('[data-annotate]');
    if (!els.length) return;
    loadScript(base + 'vendor/rough-notation.iife.min.js').then(function () {
      if (!window.RoughNotation) return;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          io.unobserve(el);
          var type = el.getAttribute('data-annotate') || 'underline';
          var color = el.getAttribute('data-annotate-color') ||
            (type === 'circle' ? '#00693a' : '#dd7a08');
          window.RoughNotation.annotate(el, {
            type: type, color: color, animate: true, animationDuration: 700, padding: 2
          }).show();
        });
      }, { threshold: 0.4 });
      els.forEach(function (el) { io.observe(el); });
    }).catch(function () {});
  }

  /* ---------------- 6) スムーズスクロール（Lenis、マンガページのみ） ---------------- */
  var LENIS_PAGES = ['longmanga.html', 'manga.html'];
  function initLenis() {
    if (LENIS_PAGES.indexOf(page) === -1) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    loadScript(base + 'vendor/lenis.min.js').then(function () {
      if (!window.Lenis) return;
      var lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1 });
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }).catch(function () {});
  }

  /* ---------------- 7) 共有ボタン ----------------
     フッターの「このページを広める」は seasonal.js 側の共通実装（.page-share-sec）に一本化したため、
     ここでは注入しない（二重表示の防止。v27.30で一本化） */

  /* ---------------- 8) Service Worker 登録＋更新通知 ----------------
     登録はこのモジュールに一本化する（モジュール27はインストール案内のみ）。
     v32.4：新しいSWが待機状態になったら、画面の下に控えめな通知バーを出し、
     利用者が「更新する」を押したときだけ待機中のSWへ SKIP_WAITING を送って
     有効化し、controllerchange で1回だけ再読み込みする。自動で勝手に
     再読み込みはしない。閉じるボタンで通知を消すこともできる。 */
  var swReloading = false;
  var swUpdateRequested = false;
  var swWaitingWorker = null;
  function showSwUpdateBar() {
    if (document.getElementById('sw-update-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'sw-update-bar';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;' +
      'max-width:560px;margin:0 auto;background:#0f5132;color:#fdfcf8;border-radius:12px;' +
      'padding:12px 16px;box-shadow:0 4px 18px rgba(0,0,0,.28);display:flex;' +
      'align-items:center;gap:10px;flex-wrap:wrap;font-size:.95rem;line-height:1.5;';
    var msg = document.createElement('span');
    msg.textContent = '新しい版が用意できました。';
    msg.style.cssText = 'flex:1 1 auto;min-width:180px;';
    var upd = document.createElement('button');
    upd.type = 'button';
    upd.textContent = 'タップで更新';
    upd.style.cssText = 'background:#fdfcf8;color:#0f5132;border:none;border-radius:999px;' +
      'padding:9px 18px;font-weight:700;font-size:.95rem;cursor:pointer;min-height:44px;';
    upd.addEventListener('click', function () {
      swUpdateRequested = true;
      if (swWaitingWorker) swWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '閉じる';
    close.setAttribute('aria-label', '更新の通知を閉じる');
    close.style.cssText = 'background:transparent;color:#fdfcf8;border:1px solid #fdfcf8;' +
      'border-radius:999px;padding:9px 14px;font-size:.9rem;cursor:pointer;min-height:44px;';
    close.addEventListener('click', function () { bar.remove(); });
    bar.appendChild(msg);
    bar.appendChild(upd);
    bar.appendChild(close);
    document.body.appendChild(bar);
  }
  function initSw() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      /* 再読み込みは「更新する」を押したときだけ（初回登録時の claim では再読み込みしない） */
      if (!swUpdateRequested || swReloading) return;
      swReloading = true;
      location.reload();
    });
    navigator.serviceWorker.register(rootBase + 'sw.js').then(function (reg) {
      if (reg.waiting && navigator.serviceWorker.controller) {
        swWaitingWorker = reg.waiting;
        showSwUpdateBar();
      }
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            swWaitingWorker = reg.waiting || nw;
            showSwUpdateBar();
          }
        });
      });
      reg.update();
      setInterval(function () { reg.update(); }, 30 * 60 * 1000);
    }).catch(function () {});
  }

  function start2() {
    initSearch();
    initIcs();
    initAnnotate();
    initLenis();
    initSw();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start2);
  } else {
    start2();
  }
})();

/* ============ v13.10 拡張（画像ビューア・達成演出・検索のかな補助） ============ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  /* ---------------- 9) 画像ビューア（PhotoSwipe） ----------------
     マンガ（4コマ・長編）／図解GIF集／素材集／ブログの本文画像をクリックで
     拡大表示する。リンク・ボタン内の画像や小さなアイコンは対象外。
     動的に描画される画像（マンガ・ブログ）にも効くよう、クリック時点で
     ページ内の対象画像を集めてデータソースを作る委譲方式。 */
  var PSWP_PAGES = ['manga.html', 'longmanga.html', 'gif.html', 'library.html', 'blog.html'];
  function pswpTarget(img) {
    if (!img.closest('main')) return false;
    if (img.closest('a, button, header, footer, nav, form, .gururin-spot, .no-pswp')) return false;
    if (img.classList.contains('site-brand-mark') || img.classList.contains('char-icon')) return false;
    if (img.naturalWidth && img.naturalWidth > 0 && img.naturalWidth < 160) return false;
    return true;
  }
  function initPhotoSwipe() {
    if (PSWP_PAGES.indexOf(page) === -1) return;
    document.body.setAttribute('data-pswp', 'on');
    var loading = null;
    document.addEventListener('click', function (e) {
      var img = (e.target && e.target.closest) ? e.target.closest('img') : null;
      if (!img || !pswpTarget(img)) return;
      var imgs = Array.prototype.filter.call(document.querySelectorAll('main img'), pswpTarget);
      var idx = imgs.indexOf(img);
      if (idx === -1) return;
      e.preventDefault();
      var open = function () {
        if (!window.PhotoSwipe) return;
        var items = imgs.map(function (im) {
          var w = im.naturalWidth, h = im.naturalHeight;
          if (!w || !h) {
            var r = im.getBoundingClientRect();
            w = 1200;
            h = (r.width > 0 && r.height > 0) ? Math.round(1200 * r.height / r.width) : 1200;
          }
          return { src: im.currentSrc || im.src, width: w, height: h, alt: im.alt || '' };
        });
        var pswp = new window.PhotoSwipe({ dataSource: items, index: idx, bgOpacity: 0.92 });
        pswp.init();
      };
      if (window.PhotoSwipe) { open(); return; }
      if (!loading) {
        loadCss(base + 'vendor/photoswipe.css');
        loading = loadScript(base + 'vendor/photoswipe.umd.min.js');
      }
      loading.then(open).catch(function () {});
    });
  }

  /* ---------------- 10) 達成モーメントの紙吹雪（canvas-confetti） ----------------
     出しどころは達成場面だけに限定する：
     ・クイズ（quiz.html）で全問正解したとき（結果表示を監視）
     ・隠れぐるりん全16体コンプリートのとき（seasonal.js から呼ばれる）
     ・応援ツールで「賛成な理由」カードを保存したとき（tool.html） */
  var confettiLoading = null;
  window.__fukushutoConfetti = function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var fire = function () {
      if (!window.confetti) return;
      window.confetti({
        particleCount: 80, spread: 70, startVelocity: 30,
        origin: { y: 0.65 }, disableForReducedMotion: true,
        colors: ['#00693a', '#35a852', '#f2a007', '#ffffff']
      });
    };
    if (window.confetti) { fire(); return; }
    if (!confettiLoading) confettiLoading = loadScript(base + 'vendor/confetti.browser.js');
    confettiLoading.then(fire).catch(function () {});
  };
  function initAchievementConfetti() {
    if (page === 'quiz.html') {
      var result = document.getElementById('quiz-result');
      if (result && window.MutationObserver) {
        var lastText = '';
        new MutationObserver(function () {
          var t = result.textContent || '';
          if (t && t !== lastText && t.indexOf('全問正解') !== -1) {
            lastText = t;
            window.__fukushutoConfetti();
          }
        }).observe(result, { childList: true, characterData: true, subtree: true });
      }
    }
    if (page === 'tool.html') {
      ['reason-download', 'reason-dom-download'].forEach(function (id) {
        var b = document.getElementById(id);
        if (b) b.addEventListener('click', function () {
          setTimeout(function () { window.__fukushutoConfetti(); }, 350);
        });
      });
    }
  }

  /* ---------------- 11) 検索のかな補助（WanaKana） ----------------
     Pagefind の検索窓にローマ字で入力されたら、かな変換した候補を
     「『○○』で検索する」ボタンとして提示する（自動では書き換えない）。 */
  var kanaLoading = null;
  function attachKanaAssist(input) {
    var holder = document.getElementById('site-search-ui');
    if (!holder || document.querySelector('.kana-suggest')) return;
    var bar = document.createElement('div');
    bar.className = 'kana-suggest';
    bar.hidden = true;
    bar.innerHTML = '<span class="kana-suggest-label">ローマ字で入力されました。</span>' +
      '<button type="button" class="kana-suggest-btn"></button>';
    holder.appendChild(bar);
    var btn = bar.querySelector('.kana-suggest-btn');
    var currentKana = '';
    btn.addEventListener('click', function () {
      if (!currentKana) return;
      input.value = currentKana;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      bar.hidden = true;
    });
    input.addEventListener('input', function () {
      var v = input.value.trim();
      if (!/^[a-zA-Z][a-zA-Z0-9 '\-]*$/.test(v)) { bar.hidden = true; return; }
      var show = function () {
        if (!window.wanakana) return;
        var kana = window.wanakana.toHiragana(v);
        if (!kana || kana === v || !/[ぁ-ん]/.test(kana)) { bar.hidden = true; return; }
        currentKana = kana;
        btn.textContent = '「' + kana + '」で検索する';
        bar.hidden = false;
      };
      if (window.wanakana) { show(); return; }
      if (!kanaLoading) kanaLoading = loadScript(base + 'vendor/wanakana.min.js');
      kanaLoading.then(show).catch(function () {});
    });
  }
  function initKanaAssist() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function () {
      var input = document.querySelector('.pagefind-ui__search-input');
      if (!input) return;
      mo.disconnect();
      attachKanaAssist(input);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  function start3() {
    initPhotoSwipe();
    initAchievementConfetti();
    initKanaAssist();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start3);
  } else {
    start3();
  }
})();

/* ============ v13.20 拡張（動画の軽量化・先読み・目次・見出しアンカー） ============ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  /* ---------------- 12) YouTube 埋め込みの軽量表示（lite-youtube-embed） ----------------
     <lite-youtube> があるページでのみ読み込む。サムネイルは自前ホストの
     画像を要素の背景に指定済み（無指定だと YouTube の画像CDNから取る）。 */
  function initLiteYoutube() {
    if (!document.querySelector('lite-youtube')) return;
    loadCss(base + 'vendor/lite-yt-embed.css');
    loadScript(base + 'vendor/lite-yt-embed.js').catch(function () {});
  }

  /* ---------------- 13) リンク先読み（quicklink） ----------------
     画面に入った同一サイト内のリンクだけを、アイドル時間に先読みする。
     データセーバー有効時と低速回線（2G相当）では何もしない。
     同一ページ内アンカーと、ダウンロード系ファイルは対象外。 */
  function initQuicklink() {
    var conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g/.test(conn.effectiveType || ''))) return;
    var start = function () {
      loadScript(base + 'vendor/quicklink.umd.js').then(function () {
        if (!window.quicklink) return;
        window.quicklink.listen({
          origins: [location.hostname],
          ignores: [
            function (uri) {
              try {
                var u = new URL(uri, location.href);
                return u.pathname === location.pathname && !!u.hash;
              } catch (e) { return false; }
            },
            function (uri, elem) {
              return !!(elem && elem.hasAttribute && elem.hasAttribute('download'));
            },
            /\.(?:mp4|webp|jpe?g|png|gif|ics|zip|pdf)(?:\?|$)/i
          ]
        });
      }).catch(function () {});
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(start, { timeout: 3000 });
    } else {
      setTimeout(start, 1200);
    }
  }

  /* ---------------- 見出しへの id 付与（目次・アンカー共用） ----------------
     対象ページの main 内 h2/h3 に、文書順で sec-1, sec-2… の id を付ける。
     既に id がある見出しはそのまま使う。 */
  var ANCHOR_PAGES = ['concept.html', 'taian.html', 'kawaranai.html', 'mirai.html', 'kyotei.html', 'numbers.html'];
  var TOC_PAGES = ['concept.html', 'kawaranai.html'];
  function assignHeadingIds() {
    if (ANCHOR_PAGES.indexOf(page) === -1) return;
    var n = 0;
    document.querySelectorAll('main h2, main h3').forEach(function (h) {
      if (!h.id) { n += 1; h.id = 'sec-' + n; }
    });
  }

  /* ---------------- 14) 見出しアンカーリンク（AnchorJS） ----------------
     長文ページの見出しに、ホバーで「#」リンクを出す。その節を指す
     URL（…#sec-3）を共有に使える。タッチ環境では CSS で非表示。 */
  function initAnchors() {
    if (ANCHOR_PAGES.indexOf(page) === -1) return;
    loadScript(base + 'vendor/anchor.min.js').then(function () {
      if (!window.anchors) return;
      window.anchors.options = { icon: '#', placement: 'right', visible: 'hover' };
      window.anchors.add('main h2, main h3');
    }).catch(function () {});
  }

  /* ---------------- 15) 目次（tocbot、対象ページ限定） ----------------
     「構想の中身」「変わらないこと」の冒頭（.sec-head の直後）に、
     折りたたみ式の目次を差し込む。スクロール位置に応じた現在地表示つき。 */
  function initToc() {
    if (TOC_PAGES.indexOf(page) === -1) return;
    var head = document.querySelector('main .sec-head');
    if (!head) return;
    var details = document.createElement('details');
    details.className = 'toc-box';
    var summary = document.createElement('summary');
    summary.textContent = 'このページの目次';
    var nav = document.createElement('nav');
    nav.className = 'js-toc toc-nav';
    nav.setAttribute('aria-label', 'このページの目次');
    details.appendChild(summary);
    details.appendChild(nav);
    head.insertAdjacentElement('afterend', details);
    loadCss(base + 'vendor/tocbot.css');
    loadScript(base + 'vendor/tocbot.min.js').then(function () {
      if (!window.tocbot) return;
      window.tocbot.init({
        tocSelector: '.js-toc',
        contentSelector: 'main',
        headingSelector: 'h2, h3',
        hasInnerContainers: true,
        orderedList: false,
        scrollSmooth: false,
        collapseDepth: 6
      });
    }).catch(function () {});
  }

  function start4() {
    initLiteYoutube();
    initQuicklink();
    assignHeadingIds();
    initAnchors();
    initToc();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start4);
  } else {
    start4();
  }
})();

/* ============ v13.30 拡張（初回ガイドツアー・データマップの拡大） ============ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------------- 16) 初回ガイドツアー（Driver.js、トップのみ） ----------------
     「はじめての人へ」の3ステップ・検索・住民投票の呼びかけを順に案内する。
     初回訪問時に1回だけ自動で始める（localStorage で記録。ハッシュ付きの
     ディープリンクでは始めない）。節内のボタンからいつでも再生できる。
     動きを減らす設定の人には自動開始しない（ボタンからは使える）。 */
  var TOUR_KEY = 'fukushuto-tour-v1330';
  function tourSteps() {
    var defs = [
      { sel: '#hajimete', title: 'ようこそ！', desc: 'このサイトは、大阪副首都構想を応援する非公式サイトです。はじめての方向けに、歩き方を30秒で案内します。' },
      { sel: '.steps3 .step3-card:nth-child(1)', title: 'ステップ1 ― まず動画でつかむ', desc: '60秒の動画で、構想の全体像をざっくりつかめます。' },
      { sel: '.steps3 .step3-card:nth-child(2)', title: 'ステップ2 ― 読んで理解する', desc: 'ブログの基礎編で、副首都の仕組みをやさしく読み解けます。' },
      { sel: '.steps3 .step3-card:nth-child(3)', title: 'ステップ3 ― クイズで試す', desc: '10問のクイズで、分かったつもりになっていないか腕試しできます。' },
      { sel: '.search-open-btn', title: '知りたい言葉は検索で', desc: '画面上の「検索」から、サイト内を言葉で探せます。用語の意味もポップアップで出ます。' },
      { sel: '#cta', title: '決めるのは住民投票です', desc: '是非は2027年4月11日（予定）の住民投票で決まります。まず知ることから、一緒に始めましょう。' }
    ];
    var steps = [];
    defs.forEach(function (d) {
      var el = document.querySelector(d.sel);
      if (el) steps.push({ element: el, popover: { title: d.title, description: d.desc, side: 'bottom', align: 'start' } });
    });
    return steps;
  }
  function startTour() {
    var factory = null;
    if (window.driver && window.driver.js && typeof window.driver.js.driver === 'function') factory = window.driver.js.driver;
    else if (window.driver && typeof window.driver.driver === 'function') factory = window.driver.driver;
    else if (typeof window.driver === 'function') factory = window.driver;
    if (!factory) return;
    var steps = tourSteps();
    if (!steps.length) return;
    try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) {}
    var d = factory({
      showProgress: true,
      progressText: '{{current}} / {{total}}',
      nextBtnText: '次へ →',
      prevBtnText: '← 戻る',
      doneBtnText: 'おわる',
      allowClose: true,
      overlayOpacity: 0.55,
      stagePadding: 6,
      popoverClass: 'fukushuto-tour-popover',
      steps: steps
    });
    d.drive();
  }
  function initTour() {
    if (page !== 'index.html') return;
    var sec = document.getElementById('hajimete');
    if (!sec) return;
    loadCss(base + 'vendor/driver.css');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tour-start-btn';
    btn.textContent = '▶ サイトの歩き方ツアー（約30秒）';
    btn.addEventListener('click', function () {
      loadScript(base + 'vendor/driver.iife.min.js').then(startTour).catch(function () {});
    });
    sec.appendChild(btn);
    var seen = false;
    try { seen = !!localStorage.getItem(TOUR_KEY); } catch (e) { seen = true; }
    if (!seen && !location.hash && !reducedMotion()) {
      loadScript(base + 'vendor/driver.iife.min.js').then(function () {
        setTimeout(startTour, 900);
      }).catch(function () {});
    }
  }


  /* ---------------- 16b) 「サイトの使い方」案内ツアー（Driver.js、guide のみ） ----------------
     検索・副首都新聞・判定所など主要導線を順にハイライトする。
     開始はボタンのみ（自動開始しない）。本文は静的HTMLのまま読める。 */
  function guideTourSteps() {
    var defs = [
      { sel: '.search-open-btn', title: 'まず検索', desc: '画面上の「検索」から、サイト全体を言葉で探せます。気になる言葉をそのまま入れてみてください。' },
      { sel: '.nav-shimbun', title: '副首都新聞', desc: '要点を新聞の形にまとめた「副首都新聞」は毎朝発行です。まず今日の紙面からどうぞ。' },
      { sel: '.nav-taian', title: 'うそ？ほんと？判定所', desc: '広まっている主張を、資料をもとに1件ずつ確かめています。気になる主張はここで確認できます。' },
      { sel: '.nav-qa', title: 'チャット・Q&A', desc: 'よくある疑問に1つずつ答えています。テーマで絞り込むこともできます。' },
      { sel: '.nav-search', title: '横断検索', desc: 'Q&A・判定所・ブログ・用語集をまとめて言葉で探せる入口です。' },
      { sel: '#contents', title: '全体目次', desc: 'このページの下部に全ページの目次があります。迷ったら、ここに戻ってきてください。' }
    ];
    var steps = [];
    defs.forEach(function (d) {
      var el = document.querySelector(d.sel);
      if (el) steps.push({ element: el, popover: { title: d.title, description: d.desc, side: 'bottom', align: 'start' } });
    });
    return steps;
  }
  function startGuideTour() {
    var factory = null;
    if (window.driver && window.driver.js && typeof window.driver.js.driver === 'function') factory = window.driver.js.driver;
    else if (window.driver && typeof window.driver.driver === 'function') factory = window.driver.driver;
    else if (typeof window.driver === 'function') factory = window.driver;
    if (!factory) return;
    var steps = guideTourSteps();
    if (!steps.length) return;
    var d = factory({
      showProgress: true,
      progressText: '{{current}} / {{total}}',
      nextBtnText: '次へ →',
      prevBtnText: '← 戻る',
      doneBtnText: 'おわる',
      allowClose: true,
      overlayOpacity: 0.55,
      stagePadding: 6,
      popoverClass: 'fukushuto-tour-popover',
      steps: steps
    });
    d.drive();
  }
  function initGuideTour() {
    if (page !== 'guide.html') return;
    var head = document.querySelector('#guide .sec-head');
    if (!head) return;
    loadCss(base + 'vendor/driver.css');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tour-start-btn guide-tour-btn';
    btn.textContent = '▶ 主要な入口を案内するツアー（約30秒）';
    btn.addEventListener('click', function () {
      loadScript(base + 'vendor/driver.iife.min.js').then(startGuideTour).catch(function () {});
    });
    head.appendChild(btn);
  }

  /* ---------------- 17) データマップの拡大・移動（svg-pan-zoom、numbers のみ） ----------------
     既存の自前SVGマップ（#ward-map）に、ドラッグ移動とピンチ／ボタンでの
     拡大縮小だけを足す。区のタップ選択はそのまま使えるよう、ドラッグした
     直後のクリックは飲み込む。ホイールズームは無効（ページのスクロールを
     妨げないため）。拡大はボタンとピンチで行う。 */
  function initWardMapZoom() {
    if (page !== 'numbers.html') return;
    var svg = document.getElementById('ward-map');
    if (!svg) return;
    // タブ等で隠れている間はサイズが測れないため、実際に見えた時点で初期化する
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.disconnect();
          setupWardMapZoom(svg);
        });
      }, { threshold: 0.05 });
      io.observe(svg);
    } else {
      setupWardMapZoom(svg);
    }
  }
  function setupWardMapZoom(svg, retried) {
    if (!svg.getBoundingClientRect().width && !retried) {
      setTimeout(function () { setupWardMapZoom(svg, true); }, 400);
      return;
    }
    loadScript(base + 'vendor/svg-pan-zoom.min.js').then(function () {
      if (typeof window.svgPanZoom !== 'function') return;
      var downX = 0, downY = 0;
      svg.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; }, true);
      svg.addEventListener('click', function (e) {
        // ドラッグ（移動）の直後に発生するクリックは、区の選択として扱わない
        var dx = e.clientX - downX, dy = e.clientY - downY;
        if (dx * dx + dy * dy > 36) { e.stopPropagation(); e.preventDefault(); }
      }, true);
      // タッチでは svg-pan-zoom がタップの click を飲み込み、区の要点が出ないことがある。
      // 動いていない短いタップなら、タップ位置の区へ click を送り直して要点表示を確実に呼ぶ
      // （本物の click が届いた場合でも、選択し直すだけで害はない）。
      var downT = 0;
      svg.addEventListener('pointerdown', function () { downT = Date.now(); }, true);
      svg.addEventListener('pointerup', function (e) {
        var dx = e.clientX - downX, dy = e.clientY - downY;
        if (dx * dx + dy * dy > 36 || Date.now() - downT > 600) return;
        var el = document.elementFromPoint(e.clientX, e.clientY);
        var path = el && el.closest ? el.closest('.ward-path') : null;
        if (!path || !svg.contains(path)) return;
        var cx = e.clientX, cy = e.clientY;
        setTimeout(function () {
          path.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: cx, clientY: cy }));
        }, 0);
      }, true);
      var pz = window.svgPanZoom(svg, {
        zoomEnabled: true,
        panEnabled: true,
        controlIconsEnabled: false,
        dblClickZoomEnabled: false,
        mouseWheelZoomEnabled: false,
        fit: true,
        center: true,
        minZoom: 1,
        maxZoom: 6,
        zoomScaleSensitivity: 0.35
      });
      var wrap = svg.closest('.map-wrap');
      if (wrap) {
        var ctl = document.createElement('div');
        ctl.className = 'map-zoom-controls';
        ctl.setAttribute('role', 'group');
        ctl.setAttribute('aria-label', '地図の拡大・縮小');
        ctl.innerHTML =
          '<button type="button" class="map-zoom-btn" data-z="in" aria-label="地図を拡大する"><svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg></button>' +
          '<button type="button" class="map-zoom-btn" data-z="out" aria-label="地図を縮小する"><svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>' +
          '<button type="button" class="map-zoom-btn map-zoom-reset" data-z="reset"><svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>全体を表示</button>';
        ctl.addEventListener('click', function (e) {
          var b = e.target.closest('[data-z]');
          if (!b) return;
          var z = b.getAttribute('data-z');
          if (z === 'in') pz.zoomIn();
          else if (z === 'out') pz.zoomOut();
          else { pz.resetZoom(); pz.center(); }
        });
        wrap.appendChild(ctl);
      }
    }).catch(function () {});
  }

  function start5() {
    initTour();
    initGuideTour();
    initWardMapZoom();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start5);
  } else {
    start5();
  }
})();

/* ============ v13.40 拡張（実端末パフォーマンス計測・アイコン統一の残り） ============ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  /* ---------------- 18) 実端末パフォーマンス計測（web-vitals → GA4） ----------------
     訪問者の実端末で Core Web Vitals（LCP／INP／CLS／FCP／TTFB）を測り、
     導入済みの GA4（gtag）へイベントとして送る。送信先は GA4 のみで、
     新たなデータの行き先は増やさない。gtag が無い環境では何もしない。
     計測はアイドル時間に開始し、表示の邪魔をしない。 */
  function sendVital(metric) {
    window.gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.id,
      value: Math.round(metric.name === 'CLS' ? metric.delta * 1000 : metric.delta),
      metric_id: metric.id,
      metric_value: metric.value,
      metric_delta: metric.delta,
      metric_rating: metric.rating,
      non_interaction: true
    });
  }
  function initWebVitals() {
    if (typeof window.gtag !== 'function') return;
    var start = function () {
      loadScript(base + 'vendor/web-vitals.iife.js').then(function () {
        var wv = window.webVitals;
        if (!wv) return;
        wv.onCLS(sendVital);
        wv.onINP(sendVital);
        wv.onLCP(sendVital);
        wv.onFCP(sendVital);
        wv.onTTFB(sendVital);
      }).catch(function () {});
    };
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(start, { timeout: 3000 });
    } else {
      window.addEventListener('load', function () { setTimeout(start, 1500); });
    }
  }

  /* ---------------- 19) アイコン統一（lucide）: カレンダー登録ボタン ----------------
     .ics-btn の先頭にカレンダーの線画アイコンを付ける（自前実装のボタンが
     あるページも含め、全ページで見た目を揃える）。 */
  var CALENDAR_ICON = '<svg class="lucide-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>';
  function initIcsIcons() {
    var btns = document.querySelectorAll('.ics-btn');
    btns.forEach(function (b) {
      if (b.querySelector('svg.lucide-icon')) return;
      var holder = document.createElement('span');
      holder.innerHTML = CALENDAR_ICON;
      b.insertBefore(holder.firstChild, b.firstChild);
    });
  }

  function start6() {
    initWebVitals();
    initIcsIcons();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start6);
  } else {
    start6();
  }
})();

/* ============ v13.50 拡張（数字の演出・区の散布図） ============ */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';
  if (page !== 'numbers.html' && page !== 'index.html') return;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function whenVisible(el, cb) {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.disconnect(); cb(); }
      });
    }, { rootMargin: '120px' });
    io.observe(el);
  }

  /* ---------------- 20) 数字のカウントアップ（CountUp.js、numbers／トップ） ----------------
     [data-countup] を付けた統計値だけが対象。元のテキストが確定値として
     HTML に残っており、演出は上乗せのみ（失敗しても数字は正しく読める）。
     動きを減らす設定では演出をせず、確定値のままにする。 */
  function initCountUp() {
    var els = document.querySelectorAll('[data-countup]');
    if (!els.length || reducedMotion()) return;
    loadScript(base + 'vendor/countUp.umd.js').then(function () {
      if (!window.countUp || !window.countUp.CountUp) return;
      els.forEach(function (el) {
        whenVisible(el, function () {
          var cu = new window.countUp.CountUp(el, parseFloat(el.getAttribute('data-countup')), {
            startVal: 0,
            duration: 1.4,
            decimalPlaces: parseInt(el.getAttribute('data-decimals') || '0', 10),
            separator: ',',
            decimal: '.',
            prefix: el.getAttribute('data-prefix') || '',
            suffix: el.getAttribute('data-suffix') || ''
          });
          if (cu && !cu.error) cu.start();
        });
      });
    }).catch(function () {});
  }

  /* ---------------- 21) 24区の散布図（D3.js、numbers のみ） ----------------
     横軸＝子ども割合（15歳未満）、縦軸＝高齢化率（65歳以上）。点の色は
     データマップと同じ、協定書案での特別区の区割り。データはデータマップと
     同じ公表資料（大阪市・住民基本台帳人口、令和8年9月末日現在）に基づく
     numbers.html 内の区別統計と同値。 */
  var SCATTER_DATA = [{"name":"北区","sp":"北区","pop":144409,"elderly":17.5,"kids":10.0},{"name":"都島区","sp":"北区","pop":108148,"elderly":24.0,"kids":10.1},{"name":"福島区","sp":"北区","pop":83004,"elderly":18.2,"kids":11.3},{"name":"此花区","sp":"淀川区","pop":64145,"elderly":27.0,"kids":10.2},{"name":"中央区","sp":"中央区","pop":120987,"elderly":14.2,"kids":9.7},{"name":"西区","sp":"中央区","pop":113620,"elderly":14.6,"kids":10.7},{"name":"港区","sp":"中央区","pop":80911,"elderly":25.7,"kids":8.8},{"name":"大正区","sp":"中央区","pop":61777,"elderly":30.5,"kids":8.9},{"name":"天王寺区","sp":"天王寺区","pop":86142,"elderly":19.5,"kids":14.0},{"name":"浪速区","sp":"中央区","pop":79483,"elderly":15.1,"kids":6.3},{"name":"西淀川区","sp":"淀川区","pop":98852,"elderly":24.4,"kids":9.5},{"name":"淀川区","sp":"淀川区","pop":189137,"elderly":21.3,"kids":8.8},{"name":"東淀川区","sp":"淀川区","pop":174414,"elderly":23.9,"kids":8.7},{"name":"東成区","sp":"天王寺区","pop":89397,"elderly":22.7,"kids":9.2},{"name":"生野区","sp":"天王寺区","pop":127956,"elderly":27.9,"kids":8.9},{"name":"旭区","sp":"北区","pop":91765,"elderly":28.1,"kids":10.2},{"name":"城東区","sp":"北区","pop":171337,"elderly":24.6,"kids":11.0},{"name":"鶴見区","sp":"北区","pop":111360,"elderly":23.0,"kids":12.8},{"name":"阿倍野区","sp":"天王寺区","pop":113500,"elderly":24.5,"kids":12.4},{"name":"住之江区","sp":"中央区","pop":117143,"elderly":31.0,"kids":9.2},{"name":"住吉区","sp":"天王寺区","pop":153603,"elderly":26.6,"kids":10.3},{"name":"東住吉区","sp":"天王寺区","pop":135300,"elderly":26.9,"kids":10.9},{"name":"平野区","sp":"天王寺区","pop":186847,"elderly":28.1,"kids":9.8},{"name":"西成区","sp":"中央区","pop":104298,"elderly":33.4,"kids":6.3}];
  var SCATTER_COLORS = { '中央区': '#EE7623', '北区': '#54B07A', '淀川区': '#A8CC3E', '天王寺区': '#F0C631' };

  function drawScatter() {
    var host = document.getElementById('ward-scatter');
    if (!host || !window.d3 || host.querySelector('svg')) return;
    var read = document.getElementById('scatter-read');
    var W = Math.min(host.clientWidth || 760, 760);
    var H = W < 560 ? 400 : 440;
    var M = { top: 16, right: 18, bottom: 46, left: 48 };
    var d3 = window.d3;
    var svg = d3.select(host).append('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + H)
      .attr('class', 'scatter-svg')
      .attr('aria-hidden', 'true');
    var x = d3.scaleLinear().domain([5, 15]).range([M.left, W - M.right]);
    var y = d3.scaleLinear().domain([12, 36]).range([H - M.bottom, M.top]);

    var gx = svg.append('g').attr('class', 'scatter-grid');
    x.ticks(5).forEach(function (t) {
      gx.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', M.top).attr('y2', H - M.bottom);
    });
    var gy = svg.append('g').attr('class', 'scatter-grid');
    y.ticks(6).forEach(function (t) {
      gy.append('line').attr('x1', M.left).attr('x2', W - M.right).attr('y1', y(t)).attr('y2', y(t));
    });
    var ax = svg.append('g').attr('class', 'scatter-axis')
      .attr('transform', 'translate(0,' + (H - M.bottom) + ')')
      .call(d3.axisBottom(x).ticks(5).tickFormat(function (t) { return t + '%'; }));
    var ay = svg.append('g').attr('class', 'scatter-axis')
      .attr('transform', 'translate(' + M.left + ',0)')
      .call(d3.axisLeft(y).ticks(6).tickFormat(function (t) { return t + '%'; }));
    ax.select('.domain').remove();
    ay.select('.domain').remove();
    svg.append('text').attr('class', 'scatter-axis-label')
      .attr('x', (M.left + W - M.right) / 2).attr('y', H - 8)
      .attr('text-anchor', 'middle').text('子ども割合（15歳未満）→');
    svg.append('text').attr('class', 'scatter-axis-label')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(M.top + H - M.bottom) / 2).attr('y', 14)
      .attr('text-anchor', 'middle').text('高齢化率（65歳以上）→');

    var selected = null;
    var groups = svg.selectAll('g.scatter-dot')
      .data(SCATTER_DATA).enter().append('g')
      .attr('class', 'scatter-dot')
      .attr('transform', function (d) { return 'translate(' + x(d.kids) + ',' + y(d.elderly) + ')'; });
    groups.append('title').text(function (d) {
      return d.name + '：高齢化率 ' + d.elderly + '%／子ども割合 ' + d.kids + '%';
    });
    groups.append('circle')
      .attr('r', 10)
      .attr('fill', function (d) { return SCATTER_COLORS[d.sp] || '#999'; });
    groups.append('text')
      .attr('x', 14).attr('y', 4)
      .text(function (d) { return d.name; });
    groups.on('click', function (event, d) {
      if (selected) selected.classed('is-selected', false);
      selected = d3.select(this);
      selected.classed('is-selected', true);
      if (read) {
        read.textContent = d.name + '（特別区は' + d.sp + '）― 高齢化率 ' + d.elderly +
          '%／子ども割合 ' + d.kids + '%／人口 ' + d.pop.toLocaleString('ja-JP') + '人';
      }
    });
  }

  function initScatter() {
    var host = document.getElementById('ward-scatter');
    if (!host) return;
    whenVisible(host, function () {
      loadScript(base + 'vendor/d3.min.js').then(drawScatter).catch(function () {
        var read = document.getElementById('scatter-read');
        if (read) read.textContent = '散布図を読み込めませんでした。区ごとの数字は、上のデータマップで区をタップすると見られます。';
      });
    });
  }

  function start7() {
    initCountUp();
    initScatter();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start7);
  } else {
    start7();
  }
})();

/* ---------------- 22) 「サイトの使い方」ポップアップ ----------------
   訪問のたびに右下へ小さく表示する（flyer-print.html は enhance.js を
   読まないため自動で対象外）。背景は覆わず、スクロールや他の操作は
   妨げない。「次回から表示しない」にチェックして閉じた端末では
   localStorage に記録し、以後は表示しない。 */
(function () {
  'use strict';
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var KEY = 'fukushuto.guidePopup.hide';

  function hidden() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  if (hidden()) return;

  var css = [
    '.guide-pop{position:fixed;right:16px;bottom:16px;z-index:9990;width:min(342px,calc(100vw - 32px));',
    'background:var(--surface,#fff);color:var(--ink,#1d2417);border:1px solid var(--line,#d8dcd0);',
    'border-radius:14px;box-shadow:0 10px 32px rgba(20,30,10,.28);padding:14px 16px 12px;',
    'font-size:14px;line-height:1.55;opacity:0;transform:translateY(10px);',
    'transition:opacity .35s ease,transform .35s ease}',
    '.guide-pop.show{opacity:1;transform:none}',
    '.guide-pop h2{font-size:16px;margin:0 28px 4px 0;line-height:1.4}',
    '.guide-pop p{margin:0 0 8px;color:var(--ink-soft,#46523c)}',
    '.guide-pop .gp-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:none;border-radius:50%;',
    'background:var(--surface-2,#eff1ea);color:var(--ink,#1d2417);font-size:16px;line-height:1;cursor:pointer}',
    '.guide-pop .gp-links{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:4px}',
    '.guide-pop .gp-links a{color:var(--blue,#00693a);font-weight:700;text-decoration:none}',
    '.guide-pop .gp-links a:hover{text-decoration:underline}',
    '.guide-pop .gp-corners{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 10px}',
    '.guide-pop .gp-corners a{display:block;text-align:center;padding:7px 4px;border:1px solid var(--line,#d8dcd0);',
    'border-radius:9px;color:var(--ink,#1d2417);text-decoration:none;font-weight:700;background:var(--surface-2,#eff1ea)}',
    '.guide-pop .gp-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;',
    'border-top:1px solid var(--line,#d8dcd0);padding-top:10px}',
    '.guide-pop .gp-foot label{display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px}',
    '.guide-pop .gp-foot input{width:16px;height:16px;accent-color:var(--blue,#00693a)}',
    '.guide-pop .gp-close{border:none;border-radius:8px;padding:8px 16px;cursor:pointer;font-weight:700;',
    'background:var(--blue,#00693a);color:#fff;font-size:14px}',
    '@media (prefers-reduced-motion: reduce){.guide-pop{transition:none}}',
    '@media print{.guide-pop{display:none}}'
  ].join('');

  function build() {
    if (hidden() || document.querySelector('.guide-pop')) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    var pop = document.createElement('div');
    pop.className = 'guide-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'サイトの使い方のご案内');
    var detailRow = page === 'guide.html' ? '' :
      '<li><a href="' + base + 'guide.html">詳しい使い方を見る →</a></li>';
    pop.innerHTML =
      '<button type="button" class="gp-x" aria-label="閉じる">×</button>' +
      '<h2>🧭 サイトの使い方</h2>' +
      '<p>はじめての方へ。このサイトの歩き方を、短くご案内します。</p>' +
      '<ul class="gp-links">' +
      '<li><a href="' + base + 'search.html#gururin-chat">🌀 ぐるりんに聞く（質問を選ぶだけ）</a></li>' +
      '<li><a href="' + base + 'shindan.html">🔍 関心から探す ― 入口診断</a></li>' +
      '<li><a href="' + base + 'michinori.html">🗓️ 2031年までの道のり（年表）</a></li>' +
      detailRow +
      '</ul>' +
      '<div class="gp-corners">' +
      '<a href="' + base + 'concept.html">知る</a>' +
      '<a href="' + base + 'qa.html">疑問に答える</a>' +
      '<a href="' + base + 'manga.html">楽しむ</a>' +
      '<a href="' + base + 'vote.html">参加する・広める</a>' +
      '</div>' +
      '<div class="gp-foot">' +
      '<label><input type="checkbox" class="gp-noshow"> 次回から表示しない</label>' +
      '<button type="button" class="gp-close">閉じる</button>' +
      '</div>';
    document.body.appendChild(pop);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { pop.classList.add('show'); });
    });
    function close() {
      var chk = pop.querySelector('.gp-noshow');
      if (chk && chk.checked) {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
      }
      pop.classList.remove('show');
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 380);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    pop.querySelector('.gp-x').addEventListener('click', close);
    pop.querySelector('.gp-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  function tryShow(tries) {
    /* トップのガイドツアー（Driver.js）表示中は重ならないよう少し待つ */
    if (document.querySelector('.driver-overlay, .driver-active-element, .driver-popover')) {
      if (tries < 6) setTimeout(function () { tryShow(tries + 1); }, 1500);
      return;
    }
    build();
  }

  function start() { setTimeout(function () { tryShow(0); }, 700); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ---------------- 23) 「あなたの考えチェック」ポップアップ（トップページのみ） ----------------
   v26.10 で追加。トップページを開いたときに右下へ小さく表示し、
   あなたの考えチェック（tool.html#tool-shindan）へ案内する。
   使い方ポップアップ（22）と同時に出て重ならないよう、使い方
   ポップアップが表示される回（＝「次回から表示しない」が未設定の
   端末）ではそちらを優先し、このポップアップは出さない。使い方
   ポップアップを出さない設定にした端末で、次回以降に表示される。
   こちらも「次回から表示しない」にチェックして閉じた端末では
   localStorage に記録し、以後は表示しない（作法は 22 と同じ）。 */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page !== 'index.html' && page !== '') return;
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var KEY = 'fukushuto.vmPopup.hide';
  var GUIDE_KEY = 'fukushuto.guidePopup.hide';

  function get(k) {
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  if (get(KEY) === '1') return;
  /* 使い方ポップアップが表示される回は、そちらを優先して出さない */
  if (get(GUIDE_KEY) !== '1') return;

  var css = [
    '.vm-pop{position:fixed;right:16px;bottom:16px;z-index:9989;width:min(342px,calc(100vw - 32px));',
    'background:var(--surface,#fff);color:var(--ink,#1d2417);border:1px solid var(--line,#d8dcd0);',
    'border-radius:14px;box-shadow:0 10px 32px rgba(20,30,10,.28);padding:14px 16px 12px;',
    'font-size:14px;line-height:1.55;opacity:0;transform:translateY(10px);',
    'transition:opacity .35s ease,transform .35s ease}',
    '.vm-pop.show{opacity:1;transform:none}',
    '.vm-pop h2{font-size:16px;margin:0 28px 4px 0;line-height:1.4}',
    '.vm-pop p{margin:0 0 8px;color:var(--ink-soft,#46523c)}',
    '.vm-pop .vp-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border:none;border-radius:50%;',
    'background:var(--surface-2,#eff1ea);color:var(--ink,#1d2417);font-size:16px;line-height:1;cursor:pointer}',
    '.vm-pop .vp-cta{margin:0 0 10px}',
    '.vm-pop .vp-cta a{display:block;text-align:center;padding:10px 8px;border-radius:9px;',
    'background:var(--blue,#00693a);color:#fff;font-weight:700;text-decoration:none}',
    '.vm-pop .vp-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;',
    'border-top:1px solid var(--line,#d8dcd0);padding-top:10px}',
    '.vm-pop .vp-foot label{display:flex;align-items:center;gap:6px;cursor:pointer;font-size:13px}',
    '.vm-pop .vp-foot input{width:16px;height:16px;accent-color:var(--blue,#00693a)}',
    '.vm-pop .vp-close{border:none;border-radius:8px;padding:8px 16px;cursor:pointer;font-weight:700;',
    'background:var(--surface-2,#eff1ea);color:var(--ink,#1d2417);font-size:14px}',
    '@media (prefers-reduced-motion: reduce){.vm-pop{transition:none}}',
    '@media print{.vm-pop{display:none}}'
  ].join('');

  function build() {
    if (get(KEY) === '1' || document.querySelector('.vm-pop, .guide-pop')) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    var pop = document.createElement('div');
    pop.className = 'vm-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'あなたの考えチェックのご案内');
    pop.innerHTML =
      '<button type="button" class="vp-x" aria-label="閉じる">×</button>' +
      '<h2>📊 賛成か反対か、迷っていませんか？</h2>' +
      '<p>副首都構想の主な論点10問に答えると、あなたの「賛成割合」が分かる診断ができました。選挙のボートマッチのような道具です。</p>' +
      '<p class="vp-cta"><a href="' + base + 'tool-shindan.html">あなたの考えチェックをやってみる →</a></p>' +
      '<div class="vp-foot">' +
      '<label><input type="checkbox" class="vp-noshow"> 次回から表示しない</label>' +
      '<button type="button" class="vp-close">閉じる</button>' +
      '</div>';
    document.body.appendChild(pop);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { pop.classList.add('show'); });
    });
    function close() {
      var chk = pop.querySelector('.vp-noshow');
      if (chk && chk.checked) {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
      }
      pop.classList.remove('show');
      setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 380);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    pop.querySelector('.vp-x').addEventListener('click', close);
    pop.querySelector('.vp-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  function tryShow(tries) {
    /* 使い方ポップアップやガイドツアー表示中は重ならないよう少し待つ */
    if (document.querySelector('.guide-pop, .driver-overlay, .driver-active-element, .driver-popover')) {
      if (tries < 6) setTimeout(function () { tryShow(tries + 1); }, 1500);
      return;
    }
    build();
  }

  function start() { setTimeout(function () { tryShow(0); }, 1200); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ============ v21.20 拡張（横開閉サイドタブ欄） ============
   画面の左端に常駐する細いタブから開く、サイドバー式のページ一覧。
   閉じた状態が既定で、本文や既存のUI（ヘッダーナビ・使い方ポップアップ・
   文字サイズ切替）とは重ならない。開いたときはオーバーレイ表示で本文を
   圧迫しない。リンク構成は再編後のトップナビ＋右上の補助リンクと一致。
   flyer-print.html は enhance.js を読まないため自動で対象外。
   v21.60 でリンク構成を「サイトの全部」へ拡充したが、v36.4 の再設計
   （Ryo承認）で柱ページ＋全体目次への入口に絞り直した。 */
(function () {
  'use strict';
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var GROUPS = [
    ["\u{1F4DA} 主なページ", [["index.html", "\u{1F3E0} トップ"], ["concept.html", "\u{1F4D8} 構想の中身・ヒストリー"], ["numbers.html", "\u{1F522} 数字で見る大阪"], ["myward.html", "\u{1F4CD} あなたの区"], ["michinori.html", "\u{1F5D3}\u{FE0F} 2031年までの道のり"], ["vote.html", "\u{1F5F3}\u{FE0F} 住民投票"]]],
    ["\u{1F4D6} 読む・聞く・見る", [["shimbun.html", "\u{1F4F0} 副首都新聞"], ["blog.html", "\u{270F}\u{FE0F} ブログ"], ["qa.html", "\u{1F4AC} チャット・Q&A"], ["taian.html", "\u{2696}\u{FE0F} うそ？ほんと？判定所"], ["video.html", "\u{1F3AC} 動画・音声"], ["manga.html", "\u{1F5BC}\u{FE0F} マンガ"]]],
    ["\u{1F50D} 探す・使う", [["search.html", "\u{1F50D} 横断検索"], ["tool.html", "\u{1F4E4} 応援ツール集"], ["guide.html", "\u{1F5C2}\u{FE0F} サイトの使い方・全体目次"]]]
  ];
  /* v21.60：Ryo指示で、サイドタブ欄にサイトの全部を載せる形へ拡充した（全59リンク）。
     v36.4（再設計・Ryo承認）：「全部載せ」を改め、柱ページ15件＋全体目次への入口に
     絞った。残りのページは全体目次・各ページの文脈リンク・横断検索から辿れる。
     補助リンク（使い方／ライブラリ／ぐるりんに聞く）は従来どおり上部のピル。 */
  var UTILS = [['guide.html', '📖 使い方'], ['library.html', '📚 ライブラリ'], ['search.html', '💬 ぐるりんに聞く']];

  function hrefFor(f) {
    if (f === 'index.html') return base ? base.replace(/[^/]+\/$/, '') + 'index.html' : '../index.html';
    return base + f;
  }

  var css = [
    '.side-tab-toggle{position:fixed;left:0;top:38%;z-index:9980;writing-mode:vertical-rl;',
    'background:var(--blue,#00693a);color:#fff;border:none;border-radius:0 10px 10px 0;',
    'padding:14px 7px;font-size:13px;font-weight:700;letter-spacing:.12em;cursor:pointer;',
    'box-shadow:2px 2px 10px rgba(20,30,10,.25);font-family:inherit}',
    '.side-tab-toggle:hover{filter:brightness(1.12)}',
    '.side-tab-backdrop{position:fixed;inset:0;z-index:9994;background:rgba(20,30,10,.38);',
    'opacity:0;pointer-events:none;transition:opacity .28s ease}',
    '.side-tab-backdrop.open{opacity:1;pointer-events:auto}',
    '.side-tab-panel{position:fixed;left:0;top:0;z-index:9995;height:100dvh;width:min(320px,86vw);',
    'background:var(--surface,#fff);color:var(--ink,#1d2417);box-shadow:4px 0 24px rgba(20,30,10,.3);',
    'transform:translateX(-106%);transition:transform .3s ease;overflow-y:auto;overscroll-behavior:contain;',
    'padding:0 0 20px;font-size:15px;line-height:1.5}',
    '.side-tab-panel.open{transform:none}',
    '.side-tab-panel .st-head{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;',
    'background:var(--blue,#00693a);color:#fff;padding:12px 16px;font-weight:800;font-size:16px;z-index:1}',
    '.side-tab-panel .st-x{background:rgba(255,255,255,.16);border:none;color:#fff;width:34px;height:34px;',
    'border-radius:50%;font-size:17px;cursor:pointer;line-height:1}',
    '.side-tab-panel .st-utils{display:flex;gap:6px;flex-wrap:wrap;padding:12px 16px 2px}',
    '.side-tab-panel .st-utils a{border:1px solid var(--line,#d8dcd0);border-radius:999px;padding:5px 12px;',
    'color:var(--ink,#1d2417);text-decoration:none;font-weight:700;font-size:13px;background:var(--surface-2,#eff1ea)}',
    '.side-tab-panel .st-group{padding:10px 16px 0}',
    '.side-tab-panel .st-group h3{font-size:13px;margin:8px 0 6px;color:var(--blue,#00693a);',
    'border-bottom:2px solid var(--line,#d8dcd0);padding-bottom:4px;letter-spacing:.06em}',
    '.side-tab-panel .st-group ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}',
    '.side-tab-panel .st-group a{display:block;padding:7px 10px;border-radius:8px;color:var(--ink,#1d2417);text-decoration:none}',
    '.side-tab-panel .st-group a:hover{background:var(--surface-2,#eff1ea)}',
    '.side-tab-panel .st-group a.current{background:var(--surface-2,#eff1ea);font-weight:800;',
    'box-shadow:inset 3px 0 0 var(--blue,#00693a)}',
    '.side-tab-panel .st-note{padding:14px 16px 0;font-size:12px;color:var(--ink-soft,#46523c)}',
    '@media (prefers-reduced-motion: reduce){.side-tab-panel,.side-tab-backdrop{transition:none}}',
    '@media print{.side-tab-toggle,.side-tab-panel,.side-tab-backdrop{display:none}}'
  ].join('');

  function linkItem(f, t) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = hrefFor(f);
    a.textContent = t;
    if (f === page) { a.className = 'current'; a.setAttribute('aria-current', 'page'); }
    li.appendChild(a);
    return li;
  }

  function build() {
    if (document.querySelector('.side-tab-panel')) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'side-tab-toggle';
    toggle.textContent = '≡ ページ一覧';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'side-tab-panel');
    toggle.setAttribute('aria-label', 'サイドタブ（ページ一覧）を開く');

    var backdrop = document.createElement('div');
    backdrop.className = 'side-tab-backdrop';

    var panel = document.createElement('nav');
    panel.className = 'side-tab-panel';
    panel.id = 'side-tab-panel';
    panel.setAttribute('aria-label', 'サイドタブ（ページ一覧）');

    var head = document.createElement('div');
    head.className = 'st-head';
    var title = document.createElement('span');
    title.textContent = 'ページ一覧';
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'st-x';
    x.textContent = '×';
    x.setAttribute('aria-label', 'サイドタブを閉じる');
    head.appendChild(title);
    head.appendChild(x);
    panel.appendChild(head);

    var utils = document.createElement('div');
    utils.className = 'st-utils';
    UTILS.forEach(function (u) {
      var a = document.createElement('a');
      a.href = hrefFor(u[0]);
      a.textContent = u[1];
      if (u[0] === page) { a.className = 'current'; a.setAttribute('aria-current', 'page'); }
      utils.appendChild(a);
    });
    panel.appendChild(utils);

    GROUPS.forEach(function (g) {
      var box = document.createElement('div');
      box.className = 'st-group';
      var h = document.createElement('h3');
      h.textContent = g[0];
      box.appendChild(h);
      var ul = document.createElement('ul');
      g[1].forEach(function (lk) { ul.appendChild(linkItem(lk[0], lk[1])); });
      box.appendChild(ul);
      panel.appendChild(box);
    });

    var note = document.createElement('p');
    note.className = 'st-note';
    note.textContent = 'このサイトは非公式の応援サイトです。大阪維新の会の公式サイトではありません。';
    panel.appendChild(note);

    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    document.body.appendChild(toggle);

    var open = false;
    var prevOverflow = '';
    function setOpen(v) {
      open = v;
      panel.classList.toggle('open', v);
      backdrop.classList.toggle('open', v);
      toggle.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) {
        prevOverflow = document.body.style.overflow || '';
        document.body.style.overflow = 'hidden';
        x.focus();
      } else {
        document.body.style.overflow = prevOverflow;
        toggle.focus();
      }
    }
    toggle.addEventListener('click', function () { setOpen(!open); });
    x.addEventListener('click', function () { setOpen(false); });
    backdrop.addEventListener('click', function () { setOpen(false); });
    panel.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (open && e.key === 'Escape') setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();


/* ============ v21.80 拡張（上部ナビのタブ切り替え） ============
   上部ナビ（.topnav）のグループを、カテゴリのタブで切り替える形にする。
   先頭の「はじめての人へ」が既定の選択状態。タブバーは JS が生成し、
   JS が無効な環境では従来どおり全グループを表示する（.topnav-tabs を
   付けたときだけ CSS で非選択グループを隠す）。 */
(function () {
  'use strict';
  function init() {
    var nav = document.querySelector('nav.topnav');
    if (!nav) return;
    var wrap = nav.querySelector('.wrap');
    if (!wrap) return;
    var groups = Array.prototype.slice.call(wrap.querySelectorAll('.nav-group'));
    if (groups.length < 2) return;
    var bar = document.createElement('div');
    bar.className = 'navtab-bar';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'ナビのカテゴリ');
    var tabs = [];
    function activate(i) {
      groups.forEach(function (g, j) { g.classList.toggle('navtab-active', j === i); });
      tabs.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    }
    groups.forEach(function (g, i) {
      var labelEl = g.querySelector('.nav-group-label');
      var name = labelEl ? labelEl.textContent.trim() : ('カテゴリ' + (i + 1));
      var pid = 'navtab-panel-' + i;
      g.setAttribute('role', 'tabpanel');
      g.id = pid;
      g.setAttribute('aria-labelledby', 'navtab-btn-' + i);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'navtab-btn';
      b.id = 'navtab-btn-' + i;
      b.textContent = name;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', pid);
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.addEventListener('click', function () { activate(i); });
      bar.appendChild(b);
      tabs.push(b);
    });
    bar.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var cur = tabs.indexOf(document.activeElement);
      if (cur < 0) return;
      var n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[n].focus();
      activate(n);
      e.preventDefault();
    });
    wrap.insertBefore(bar, groups[0]);
    nav.classList.add('topnav-tabs');
    activate(0);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ---------------- 24) ダークモード切替（v26.60） ----------------
   ヘッダーに「ダークモード：オン／オフ」ボタンを差し込む。
   テーマの適用は <head> の早期スクリプトが html[data-theme] で行うため、
   ここではボタンの表示反映と、クリック時の切替＋localStorage
   （fukushuto.theme）への保存だけを行う（再読み込みなしで即時切替）。
   保存値が無い端末では、OS側の配色変更にも追随する。 */
(function () {
  'use strict';
  var KEY = 'fukushuto.theme';
  function current() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function stored() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function render(btn) {
    var dark = current() === 'dark';
    btn.textContent = dark ? 'ダークモード：オン' : 'ダークモード：オフ';
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  function init() {
    var hi = document.querySelector('.site-header-inner');
    if (!hi || document.getElementById('theme-toggle')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'theme-toggle';
    btn.className = 'theme-toggle';
    btn.setAttribute('title', '画面の明るさ（ダークモード）を切り替えます');
    render(btn);
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { window.localStorage.setItem(KEY, next); } catch (e) {}
      render(btn);
    });
    var snsEl = hi.querySelector('.site-sns');
    if (snsEl) hi.insertBefore(btn, snsEl);
    else hi.appendChild(btn);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (e) {
        var s = stored();
        if (s === 'dark' || s === 'light') return;
        document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
        render(btn);
      };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ---------------- 25) フッターの出典・更新履歴アコーディオン（v27.80） ----------------
   全ページ共通：フッターの「画像の出典・ライセンス」と「更新履歴」を、
   見出し＋小さな開閉ボタンだけが見える形に畳む（既定は閉じた状態）。
   ページ側のインラインスクリプトで既に畳まれている更新履歴は二重に処理しない。
   中身（ul）は削除せず、その場で .acc-panel に包むだけなので、id やリンクは壊れない。 */
(function () {
  'use strict';
  function fold(box, openLabel, closeLabel) {
    if (!box) return;
    if (box.querySelector('.history-toggle')) return;
    var ul = box.querySelector('ul');
    var h = box.querySelector('h3');
    if (!ul || !h) return;
    var panel = document.createElement('div');
    panel.className = 'acc-panel';
    ul.parentNode.insertBefore(panel, ul);
    panel.appendChild(ul);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-toggle footer-fold-toggle';
    btn.innerHTML = '<span class="history-toggle-label">' + openLabel + '</span><span class="acc-chevron" aria-hidden="true">▼</span>';
    h.insertAdjacentElement('afterend', btn);
    var label = btn.querySelector('.history-toggle-label');
    function setOpen(o) {
      panel.hidden = !o;
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      label.textContent = o ? closeLabel : openLabel;
      box.classList.toggle('is-open', o);
    }
    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    setOpen(false);
    if (location.hash) {
      try {
        var t = document.querySelector(location.hash);
        if (t && panel.contains(t)) setOpen(true);
      } catch (e) {}
    }
  }
  function init() {
    /* 第2次合併（v37.4）：更新履歴は畳まない（Ryo指示「開く・閉じるが多すぎる」）。
       履歴は新しい12件を表示したままにし、過去分はモジュール32の
       「過去の更新履歴をすべて見る」ボタン（1アクション）で読み込む形に一本化。
       出典・ライセンスだけは、長文のライセンス列挙のため従来どおり畳む。 */
    fold(document.querySelector('.image-credits'), '出典を開く', '出典を閉じる');
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ---------------- 27) PWA インストール案内（v30.10） ----------------
   サービスワーカーの登録はモジュール8が担当する。ここでは、インストール可能な
   端末で beforeinstallprompt が来たときに、トップページの案内セクション
   （#pwa-guide）のボタンを有効にするだけを行う。 */
(function () {
  'use strict';
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    var btn = document.getElementById('pwa-install-btn');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
      });
    }
  });
})();

/* ---------------- 26) 読みやすさ支援（v30.20） ----------------
ヘッダーに「ふりがな：オン／オフ」「文字を大きく：オン／オフ」ボタンを差し込む。
設定は localStorage（fukushuto.ruby / fukushuto.fontbig）に保存し、次回も維持する。
ふりがなは ruby-data.js（用語集の用語データ）がある範囲だけが対象で、
動的に描画される内容には適用されない（他のモジュールと同じ）。 */
(function () {
'use strict';
var RKEY = 'fukushuto.ruby', FKEY = 'fukushuto.fontbig';
var scriptEl = document.currentScript;
var base = scriptEl? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, ''): '';
var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
function get(k) { try { return window.localStorage.getItem(k);} catch (e) { return null;}}
function set(k, v) { try { window.localStorage.setItem(k, v);} catch (e) {}}
function loadScript(src) {
return new Promise(function (res, rej) {
var s = document.createElement('script');
s.src = src; s.onload = res; s.onerror = rej;
document.head.appendChild(s);
});
}
var SKIP = 'a, button, script, style, nav, header, footer, h1, h2, dt, select, textarea, form, ruby, rt, rp,.gloss-term, #glossary, [data-noruby]';
var rubyOn = false, rubyDone = false;
function applyRuby() {
if (rubyDone ||!window.RUBY_GLOSSARY) return;
var pairs = [];
window.RUBY_GLOSSARY.forEach(function (e) {
var tmp = document.createElement('div');
tmp.innerHTML = e.term;
tmp.querySelectorAll('rt, rp').forEach(function (n) { n.remove(); });
var plain = (tmp.textContent || '').replace(/\s+/g, '');
if (plain.length >= 2) pairs.push({ plain: plain, html: e.term});
});
pairs.sort(function (a, b) { return b.plain.length - a.plain.length;});
var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
acceptNode: function (node) {
if (!node.nodeValue || node.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
var p = node.parentElement;
if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
return NodeFilter.FILTER_ACCEPT;
}
});
var nodes = [];
while (walker.nextNode()) nodes.push(walker.currentNode);
var used = {};
nodes.forEach(function (node) {
var text = node.nodeValue;
for (var i = 0; i < pairs.length; i++) {
var pr = pairs[i];
if (used[pr.plain]) continue;
var idx = text.indexOf(pr.plain);
if (idx === -1) continue;
var frag = document.createDocumentFragment();
if (idx > 0) frag.appendChild(document.createTextNode(text.slice(0, idx)));
var span = document.createElement('span');
span.className = 'fuku-ruby';
span.innerHTML = pr.html;
frag.appendChild(span);
var rest = text.slice(idx + pr.plain.length);
if (rest) frag.appendChild(document.createTextNode(rest));
node.parentNode.replaceChild(frag, node);
used[pr.plain] = true;
break;
}
});
rubyDone = true;
}
function setRuby(on, btn) {
rubyOn = on;
document.documentElement.classList.toggle('fuku-ruby-on', on);
if (btn) {
btn.textContent = on? 'ふりがな：オン': 'ふりがな：オフ';
btn.setAttribute('aria-pressed', on? 'true': 'false');
}
if (on) {
if (window.RUBY_GLOSSARY) applyRuby();
else loadScript(base + 'ruby-data.js').then(applyRuby).catch(function () {});
}
set(RKEY, on? 'on': 'off');
}
function setFont(on, btn) {
document.documentElement.classList.toggle('fuku-fontbig', on);
if (btn) {
btn.textContent = on? '文字を大きく：オン': '文字を大きく：オフ';
btn.setAttribute('aria-pressed', on? 'true': 'false');
}
set(FKEY, on? 'on': 'off');
}
function init() {
if (page === 'flyer-print.html') return;
var hi = document.querySelector('.site-header-inner');
if (!hi || document.getElementById('ruby-toggle-btn')) return;
var rb = document.createElement('button');
rb.type = 'button'; rb.id = 'ruby-toggle-btn'; rb.className = 'theme-toggle read-toggle';
rb.setAttribute('title', '用語にふりがなを付けます（用語集にある用語だけ）');
var fb = document.createElement('button');
fb.type = 'button'; fb.id = 'fontbig-toggle-btn'; fb.className = 'theme-toggle read-toggle';
fb.setAttribute('title', '本文の文字を少し大きくします');
rb.addEventListener('click', function () { setRuby(!rubyOn, rb);});
fb.addEventListener('click', function () {
setFont(!document.documentElement.classList.contains('fuku-fontbig'), fb);
});
var anchor = document.getElementById('theme-toggle') || hi.querySelector('.site-sns');
if (anchor) { hi.insertBefore(rb, anchor); hi.insertBefore(fb, anchor);}
else { hi.appendChild(rb); hi.appendChild(fb);}
setRuby(get(RKEY) === 'on', rb);
setFont(get(FKEY) === 'on', fb);
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', init);
} else {
init();
}
})();

/* ---------------- 27) 軽いモーション（v32.9） ----------------
セクションやカードが画面に入るときの控えめなフェードイン（site.css の .motion-item と対）。
安全設計：IntersectionObserver が無い環境・動きを減らす設定の端末では何もしない
（html に motion-ready を付けない＝CSS の隠し状態が一切効かず、最初から通常表示）。
監視対象は .reveal と main 内の section／主要カードだけに絞り、カルーセルや季節演出など
独自に表示を制御する要素は除外する。万一 observer が発火しなくても、3秒後には全件表示する。
季節演出のオン／オフ（seasonal.js）とは独立で、モーション全般の設定は OS の
prefers-reduced-motion に連動させる（サイト独自トグルは作らない）。 */
(function () {
  'use strict';
  function init() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sel = '.reveal, main section, main .pe-card, main .fv-card, main .top-entry-card, main .hub-link, main .claim-index-card, main .gd-card, main .rm-card, main .ncard, main .ncard-big';
    var seen = [];
    document.querySelectorAll(sel).forEach(function (el) {
      if (seen.indexOf(el) !== -1) return;
      if (el.closest('header, footer, nav, .carousel, .record-wrap, .season-layer')) return;
      if (el.hidden || el.classList.contains('carousel-slide') || el.classList.contains('record-slide')) return;
      seen.push(el);
    });
    if (!seen.length) return;
    document.documentElement.classList.add('motion-ready');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-inview');
        io.unobserve(en.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    seen.forEach(function (el) { el.classList.add('motion-item'); io.observe(el); });
    setTimeout(function () {
      seen.forEach(function (el) { el.classList.add('is-inview'); });
      io.disconnect();
    }, 3000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


/* ---------------- 32) 更新履歴の過去分の遅延読み込み（v36.4・再設計） ----------------
   各ページの更新履歴は新しい12件だけをHTMLに残し、過去分（全件の正本）は
   共通ファイル history-data.js に分離した。ボタンが押されたときだけ読み込み、
   その場で全件表示に切り替える。履歴そのものは各ページ最下部に置く（Ryo決定）。
   ボタンは ul の直後に置く（v39.15以降、更新履歴は <details> で初期は畳んだ
   状態のため、ボタンは履歴を開いたときに見える。開閉自体はJSなしでも動く）。 */
(function () {
  'use strict';
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  function init() {
    var box = document.querySelector('.update-history[data-archive="full"]');
    if (!box) return;
    var ul = box.querySelector('ul');
    if (!ul || box.querySelector('.history-more-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-more-btn';
    btn.textContent = '過去の更新履歴をすべて見る';
    btn.addEventListener('click', function () {
      btn.disabled = true;
      btn.textContent = '読み込み中…';
      var s = document.createElement('script');
      s.src = base + 'history-data.js?v=3640';
      s.onload = function () {
        var items = window.__SITE_HISTORY__;
        if (items && items.length) {
          ul.innerHTML = items.map(function (h) { return '<li>' + h + '</li>'; }).join('');
        }
        btn.remove();
      };
      s.onerror = function () {
        btn.disabled = false;
        btn.textContent = '読み込めませんでした。もう一度押してください';
      };
      document.head.appendChild(s);
    });
    ul.insertAdjacentElement('afterend', btn);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ============ 読書進捗バー＋目次（2026-12-10 追加） ============
   長いページに、画面上部の読書進捗バーと、見出し（h2）から自動生成する
   目次を追加する。対象ページは下記リストのみ。JSが動かなくても本文は
   そのまま読める（プログレッシブ・エンハンスメント）。
   実装場所: enhance.js 本ブロック。クラス名は read-progress / read-toc 系。 */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var TOC_PAGES = ['numbers.html', 'mirai.html', 'concept.html', 'michinori.html',
                   'mayoi.html', 'shiryo.html', 'kaiken.html'];
  if (TOC_PAGES.indexOf(page) === -1) return;

  var CSS = [
    '.read-progress{position:fixed;top:0;left:0;right:0;height:4px;z-index:9998;background:rgba(0,105,58,.14);pointer-events:none}',
    '.read-progress-bar{height:100%;width:0;background:#00693a;transition:width .08s linear}',
    'html[data-theme="dark"] .read-progress{background:rgba(74,222,128,.18)}',
    'html[data-theme="dark"] .read-progress-bar{background:#4ade80}',
    '.read-toc{border:2px solid #00693a;border-radius:10px;padding:12px 16px 10px;margin:18px 0;background:rgba(0,105,58,.05)}',
    '.read-toc .read-toc-title{font-size:1.02rem;font-weight:700;margin:0 0 8px;color:#00693a}',
    'html[data-theme="dark"] .read-toc{border-color:#4ade80;background:rgba(74,222,128,.07)}',
    'html[data-theme="dark"] .read-toc .read-toc-title{color:#4ade80}',
    '.read-toc ol{margin:0;padding-left:1.4em}',
    '.read-toc li{margin:3px 0;line-height:1.45}',
    '.read-toc a{text-decoration:none}',
    '.read-toc a:hover{text-decoration:underline}',
    '.read-toc-target{scroll-margin-top:84px}'
  ].join('\n');

  function label(h2) {
    var c = h2.cloneNode(true);
    c.querySelectorAll('.sec-en, .new-badge, .anchorjs-link').forEach(function (n) { n.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  function init() {
    var main = document.querySelector('main');
    if (!main) return;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    /* ---- 進捗バー ---- */
    var wrap = document.createElement('div');
    wrap.className = 'read-progress';
    wrap.setAttribute('aria-hidden', 'true');
    var bar = document.createElement('div');
    bar.className = 'read-progress-bar';
    wrap.appendChild(bar);
    document.body.appendChild(wrap);
    var ticking = false;
    function update() {
      ticking = false;
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
      bar.style.width = Math.min(100, Math.max(0, p * 100)) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    /* ---- 目次（最上位の節の h2 だけを拾う） ---- */
    var heads = [];
    main.querySelectorAll('h2').forEach(function (h2) {
      if (h2.closest('.update-history, .next-links, footer, nav, [role="tabpanel"], .read-toc, .page-band, .vote-band')) return;
      // 最上位の節（親が main の section）の見出しだけを目次に入れる。
      // タブパネル内や場面ごとの小見出し（親が div 等）は入れない。
      var sec = h2.closest('section');
      if (sec) { if (sec.parentElement !== main) return; }
      else if (h2.parentElement !== main) return;
      var t = label(h2);
      if (t && t.replace(/[#＃\s]/g, '').length >= 2) heads.push(h2);
    });
    if (heads.length < 3) return;
    var nav = document.createElement('nav');
    nav.className = 'read-toc';
    nav.setAttribute('aria-label', 'このページの目次');
    var title = document.createElement('p');
    title.className = 'read-toc-title';
    title.textContent = '目次 ― このページで読めること';
    nav.appendChild(title);
    var ol = document.createElement('ol');
    heads.forEach(function (h2, i) {
      if (!h2.id) {
        var sec = h2.closest('section');
        h2.id = (sec && sec.id && sec.querySelector('h2') === h2) ? sec.id + '-h' : 'read-toc-' + (i + 1);
      }
      h2.classList.add('read-toc-target');
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h2.id;
      a.textContent = label(h2);
      li.appendChild(a);
      ol.appendChild(li);
    });
    nav.appendChild(ol);
    var first = heads[0];
    var anchor = first.closest('section') || first;
    anchor.parentNode.insertBefore(nav, anchor);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ============ ツール組み込みバッチ5 (v39.44) ============
   Choices.js / medium-zoom / tocbot(記事ページ拡張) / MiniSearch(入力候補)。
   いずれも静的表示が既定で、ライブラリ描画を確認できた場合だけ置き換える (RC-26)。
   読み込めない環境では従来表示・従来検索のまま。外部送信なし。 */
(function () {
  'use strict';
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === '') page = 'index.html';
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function loadCss(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    document.head.appendChild(l);
  }
  var style = document.createElement('style');
  style.textContent = [
    '.choices{max-width:100%;color:#1a1a1a}',
    '.choices__inner{background:#fff;border:2px solid #00693a;border-radius:8px;min-height:44px}',
    '.choices__list--dropdown,.choices__list[aria-expanded]{z-index:9990;word-break:break-word}',
    'html[data-theme="dark"] .choices{color:#e8f5ec}',
    'html[data-theme="dark"] .choices__inner,html[data-theme="dark"] .choices__list--dropdown,html[data-theme="dark"] .choices__list[aria-expanded]{background:#12241a;color:#e8f5ec}',
    'html[data-theme="dark"] .choices__input{background:#12241a;color:#e8f5ec}',
    '.medium-zoom-overlay{z-index:9995}.medium-zoom-image--opened{z-index:9996}',
    '.suggest-box{position:absolute;left:0;right:0;top:100%;z-index:9992;background:#fff;border:2px solid #00693a;border-radius:8px;margin:4px 0 0;padding:4px;list-style:none;box-shadow:0 8px 24px rgba(0,0,0,.18);max-height:60vh;overflow:auto}',
    '.suggest-box li{margin:0}.suggest-box a{display:block;padding:8px 10px;border-radius:6px;text-decoration:none;color:#1a1a1a;line-height:1.4}',
    '.suggest-box a:hover,.suggest-box a:focus{background:rgba(0,105,58,.1)}',
    '.suggest-box .suggest-label{display:block;font-size:.8rem;color:#00693a;font-weight:700;padding:6px 10px 2px}',
    'html[data-theme="dark"] .suggest-box{background:#12241a;border-color:#4ade80}',
    'html[data-theme="dark"] .suggest-box a{color:#e8f5ec}',
    'html[data-theme="dark"] .suggest-box .suggest-label{color:#4ade80}',
    '.toc-box .toc-list{margin:0;padding-left:1.2em}.toc-box .is-active-link{color:#00693a;font-weight:700}',
    'html[data-theme="dark"] .toc-box .is-active-link{color:#4ade80}'
  ].join('\n');
  document.head.appendChild(style);

  /* ---- 1) Choices.js: Q&Aカード選択 / 判定所チェッカー選択 ---- */
  function initChoices() {
    var targets = ['qacard-select', 'checker-select']
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);
    if (!targets.length) return;
    var tries = 0;
    (function waitOptions() {
      tries += 1;
      var ready = targets.every(function (el) { return el.options.length > 5; });
      if (!ready && tries < 40) { setTimeout(waitOptions, 250); return; }
      if (!ready) return; /* 静的セレクトのまま */
      loadCss(base + 'vendor/choices.min.css');
      loadScript(base + 'vendor/choices.min.js').then(function () {
        if (!window.Choices) return;
        targets.forEach(function (el) {
          try {
            var inst = new window.Choices(el, {
              searchEnabled: true, shouldSort: false, itemSelectText: '',
              searchPlaceholderValue: '言葉で絞り込む', noResultsText: '見つかりませんでした',
              noChoicesText: '選べる項目がありません'
            });
            var wrap = el.closest('.choices');
            if (!wrap || wrap.getBoundingClientRect().height < 10) inst.destroy();
          } catch (e) { /* 静的セレクトのまま */ }
        });
      }).catch(function () {});
    })();
  }

  /* ---- 2) medium-zoom: 新聞紙面・図解GIF・図版 ---- */
  function zoomTargets() {
    return Array.prototype.slice.call(document.querySelectorAll(
      '.shimbun-img, .shimbun-slide-img, .lib-item > img, main figure img'
    )).filter(function (img) {
      return !img.closest('a,button') && (img.getAttribute('src') || '').indexOf('gif-meisho') === -1;
    });
  }
  function initZoom() {
    if (!zoomTargets().length) return;
    loadScript(base + 'vendor/medium-zoom.min.js').then(function () {
      if (!window.mediumZoom) return;
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      var zoom = window.mediumZoom([], { margin: 16, background: dark ? 'rgba(10,20,14,.94)' : 'rgba(255,255,255,.96)' });
      var attach = function () {
        zoomTargets().forEach(function (img) {
          if (!img.dataset.zoomAttached) { img.dataset.zoomAttached = '1'; zoom.attach(img); }
        });
      };
      attach();
      /* 新聞の号切替などで差し替わる画像にも付ける */
      var mo = new MutationObserver(function () { attach(); });
      mo.observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 60000);
    }).catch(function () {});
  }

  /* ---- 3) tocbot: 記事ページの目次（静的目次が既定、描画確認後に置換） ---- */
  function initArticleToc() {
    if (['blog-article.html', 'qa-article.html', 'claim-article.html', 'podcast-article.html'].indexOf(page) === -1) return;
    var tries = 0;
    (function waitHeads() {
      tries += 1;
      var root = document.getElementById('article-root') || document.querySelector('main');
      var heads = root ? Array.prototype.slice.call(root.querySelectorAll('h2, h3')).filter(function (h) {
        return h.textContent.trim().length >= 2 && !h.closest('.next-links, footer, nav');
      }) : [];
      if (heads.length < 3) {
        if (tries < 40) setTimeout(waitHeads, 250);
        return;
      }
      heads.forEach(function (h, i) { if (!h.id) h.id = 'toc-sec-' + (i + 1); });
      var details = document.createElement('details');
      details.className = 'toc-box';
      details.open = true;
      var summary = document.createElement('summary');
      summary.textContent = 'この記事の目次';
      var staticNav = document.createElement('nav');
      staticNav.setAttribute('aria-label', 'この記事の目次');
      var ol = document.createElement('ol');
      heads.forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.replace(/\s+/g, ' ').trim();
        li.appendChild(a); ol.appendChild(li);
      });
      staticNav.appendChild(ol);
      var tocNav = document.createElement('nav');
      tocNav.className = 'js-article-toc toc-nav';
      tocNav.setAttribute('aria-label', 'この記事の目次');
      tocNav.style.display = 'none';
      details.appendChild(summary);
      details.appendChild(staticNav);
      details.appendChild(tocNav);
      heads[0].parentNode.insertBefore(details, heads[0]);
      loadCss(base + 'vendor/tocbot.css');
      loadScript(base + 'vendor/tocbot.min.js').then(function () {
        if (!window.tocbot) return;
        window.tocbot.init({
          tocSelector: '.js-article-toc',
          contentSelector: root.id ? '#' + root.id : 'main',
          headingSelector: 'h2, h3',
          hasInnerContainers: true, orderedList: false,
          scrollSmooth: false, collapseDepth: 6
        });
        tocNav.style.display = '';
        var links = tocNav.querySelectorAll('a');
        if (links.length >= 3 && tocNav.getBoundingClientRect().height > 10) {
          staticNav.remove();
        } else {
          tocNav.remove(); /* 静的目次を残す */
        }
      }).catch(function () { tocNav.remove(); });
    })();
  }

  /* ---- 4) MiniSearch: 検索窓の入力候補（Pagefind全文検索はそのまま） ---- */
  var suggestReady = null;
  function bigrams(text) {
    var t = String(text || '').replace(/[\s　]+/g, '');
    var out = [];
    for (var i = 0; i + 2 <= t.length; i += 1) out.push(t.slice(i, i + 2));
    if (t.length === 1) out.push(t);
    return out;
  }
  function loadSuggest() {
    if (suggestReady) return suggestReady;
    suggestReady = Promise.all([
      loadScript(base + 'vendor/minisearch.js'),
      loadScript(base + 'suggest-index.js')
    ]).then(function () {
      if (!window.MiniSearch || !window.SUGGEST_INDEX) return null;
      var ms = new window.MiniSearch({
        fields: ['t', 'k'], storeFields: ['t', 'h'],
        tokenize: function (text) { return bigrams(text); },
        searchOptions: { combineWith: 'AND' }
      });
      ms.addAll(window.SUGGEST_INDEX.map(function (d, i) {
        return { id: i, t: d.t, k: d.k || '', h: d.h };
      }));
      return ms;
    }).catch(function () { return null; });
    return suggestReady;
  }
  function attachSuggest(input) {
    if (!input || input.dataset.suggestAttached) return;
    input.dataset.suggestAttached = '1';
    var parent = input.parentElement;
    if (parent && getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    var box = document.createElement('ul');
    box.className = 'suggest-box';
    box.hidden = true;
    box.setAttribute('aria-label', '入力候補');
    input.insertAdjacentElement('afterend', box);
    var timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      var q = input.value.trim();
      if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
      timer = setTimeout(function () {
        loadSuggest().then(function (ms) {
          if (!ms || input.value.trim() !== q) return;
          var hits = [];
          try { hits = ms.search(q).slice(0, 6); } catch (e) { hits = []; }
          if (!hits.length) { box.hidden = true; box.innerHTML = ''; return; }
          box.innerHTML = '';
          var lab = document.createElement('li');
          lab.innerHTML = '<span class="suggest-label">候補（押すとそのページへ）</span>';
          box.appendChild(lab);
          hits.forEach(function (hit) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = hit.h === 'index.html' ? base + '../index.html' : base + hit.h;
            a.textContent = hit.t;
            li.appendChild(a); box.appendChild(li);
          });
          box.hidden = false;
        });
      }, 180);
    });
    input.addEventListener('blur', function () {
      setTimeout(function () { box.hidden = true; }, 200);
    });
  }
  function initSuggest() {
    attachSuggest(document.getElementById('site-search-input'));
    /* Pagefind検索オーバーレイの入力欄は開いたときに生成されるため見張る */
    var tries = 0;
    var iv = setInterval(function () {
      tries += 1;
      attachSuggest(document.querySelector('.pagefind-ui__search-input'));
      if (tries > 120) clearInterval(iv);
    }, 1000);
  }

  function start() { initChoices(); initZoom(); initArticleToc(); initSuggest(); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else { start(); }
})();

/* ============ v39.47 拡張（Dexie.js：既読・お気に入りの端末内保存） ============
   ブログ／Q&A／判定所／ポッドキャストの記事を開くと「既読」を、一覧では
   「★ お気に入り」「既読」の目印と、お気に入り一覧の節を表示する。
   保存先は端末内の IndexedDB（Dexie.js 4.4.7、Apache-2.0）だけ。
   Dexie Cloud は使わず、サーバーへは何も送らない。
   ライブラリが読めない・IndexedDB が使えない環境では何も表示しない
   （本文・一覧は静的HTMLのまま読める。RC-26）。 */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  var ARTICLE_PAGES = ['blog-article.html', 'qa-article.html', 'claim-article.html', 'podcast-article.html'];
  var LIST_PAGES = ['blog.html', 'qa.html', 'taian.html', 'podcast.html'];
  var isArticle = ARTICLE_PAGES.indexOf(page) !== -1;
  var isList = LIST_PAGES.indexOf(page) !== -1;
  if (!isArticle && !isList) return;
  /* qa-79（判定所 claim-79）は本文・GIFとも対象外のため目印も付けない */
  if (/[?&]id=(claim-79|qa-79)(&|$)/.test(location.search)) return;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  /* リンク先を「ファイル名?クエリ」の形に正規化してキーにする */
  function keyOf(url) {
    try {
      var u = new URL(url, location.href);
      var name = (u.pathname.split('/').pop() || '').toLowerCase();
      if (ARTICLE_PAGES.indexOf(name) === -1) return null;
      if (/[?&]id=(claim-79|qa-79)(&|$)/.test(u.search)) return null;
      return name + u.search;
    } catch (e) { return null; }
  }

  function kindOf(key) {
    if (key.indexOf('blog-') === 0) return 'ブログ';
    if (key.indexOf('qa-') === 0) return 'Q&A';
    if (key.indexOf('claim-') === 0) return '判定所';
    return 'ポッドキャスト';
  }

  function start() {
    if (!window.Dexie) return;
    var db;
    try {
      db = new window.Dexie('fukushuto-reader-marks');
      db.version(1).stores({ marks: 'key, fav, readAt' });
    } catch (e) { return; }

    if (isArticle) {
      var key = page + location.search;
      var h1 = document.querySelector('h1');
      var title = (h1 && h1.textContent.trim()) || document.title;
      db.marks.get(key).then(function (row) {
        var fav = !!(row && row.fav);
        return db.marks.put({ key: key, title: title, fav: fav ? 1 : 0, readAt: Date.now() })
          .then(function () { return fav; });
      }).then(function (fav) {
        if (!h1) return;
        var wrap = document.createElement('p');
        wrap.className = 'reader-marks-bar';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'reader-fav-btn';
        btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
        btn.textContent = fav ? '★ お気に入り済み（押すと外す）' : '☆ お気に入りに追加';
        btn.addEventListener('click', function () {
          db.marks.get(key).then(function (row) {
            var next = !(row && row.fav);
            return db.marks.put({ key: key, title: title, fav: next ? 1 : 0, readAt: (row && row.readAt) || Date.now() })
              .then(function () {
                btn.setAttribute('aria-pressed', next ? 'true' : 'false');
                btn.textContent = next ? '★ お気に入り済み（押すと外す）' : '☆ お気に入りに追加';
              });
          }).catch(function () {});
        });
        var note = document.createElement('span');
        note.className = 'reader-marks-note';
        note.textContent = '既読・お気に入りはこの端末の中だけに保存されます';
        wrap.appendChild(btn);
        wrap.appendChild(note);
        h1.insertAdjacentElement('afterend', wrap);
      }).catch(function () {});
      return;
    }

    /* 一覧ページ：目印とお気に入り一覧 */
    db.marks.toArray().then(function (rows) {
      if (!rows.length) return;
      var byKey = {};
      rows.forEach(function (r) { byKey[r.key] = r; });

      document.querySelectorAll('a[href]').forEach(function (a) {
        var k = keyOf(a.getAttribute('href'));
        if (!k || !byKey[k] || a.dataset.readerMarked) return;
        a.dataset.readerMarked = '1';
        var badge = document.createElement('span');
        badge.className = 'reader-badge' + (byKey[k].fav ? ' is-fav' : '');
        badge.textContent = byKey[k].fav ? '★ お気に入り' : '既読';
        a.insertAdjacentElement('afterend', badge);
      });

      var favs = rows.filter(function (r) { return r.fav; })
        .sort(function (x, y) { return (y.readAt || 0) - (x.readAt || 0); });
      if (!favs.length) return;
      var h1 = document.querySelector('h1');
      if (!h1 || document.querySelector('.reader-fav-list')) return;
      var sec = document.createElement('section');
      sec.className = 'reader-fav-list';
      var head = document.createElement('h2');
      head.textContent = '★ あなたのお気に入り（この端末に保存）';
      sec.appendChild(head);
      var ul = document.createElement('ul');
      favs.forEach(function (r) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = base + r.key;
        a.textContent = r.title || r.key;
        var tag = document.createElement('span');
        tag.className = 'reader-badge is-fav';
        tag.textContent = kindOf(r.key);
        li.appendChild(a);
        li.appendChild(tag);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      h1.insertAdjacentElement('afterend', sec);
    }).catch(function () {});
  }

  function init() {
    loadScript(base + 'vendor/dexie.min.js').then(start).catch(function () {});
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();


/* ============ v39.57 拡張（AutoAnimate 0.11.0：絞り込み並び替えアニメーション） ============
   ブログ（#blog-articles）・動画（#video-tabs）・ポッドキャスト
   （#podcast-list 内の日付グループ）の一覧を絞り込んだとき、項目の
   出入りと並び替えをなめらかに動かします。各一覧の出し分けは
   「項目を外す／戻す」方式に変更済みで、AutoAnimate はその
   子要素の出入りを観測してアニメーションします。
   対象一覧があるページでだけ遅延読込し、動きを減らす設定
   （prefers-reduced-motion）の端末では読み込み自体をしません。
   ライブラリが読めない環境では従来どおり一覧がそのまま表示されます
   （静的フォールバック、RC-26）。外部へデータは送りません。 */
(function () {
  'use strict';
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var blogList = document.getElementById('blog-articles');
  var videoTabs = document.getElementById('video-tabs');
  var podcastList = document.getElementById('podcast-list');
  if (!blogList && !videoTabs && !podcastList) return;

  function attach(autoAnimate, el) {
    if (!el || el.dataset.aaAttached) return;
    el.dataset.aaAttached = '1';
    try { autoAnimate(el, { duration: 250, easing: 'ease-in-out' }); } catch (e) {}
  }

  import(base + 'vendor/auto-animate.min.js').then(function (mod) {
    var autoAnimate = mod.autoAnimate || mod.default;
    if (typeof autoAnimate !== 'function') return;
    attach(autoAnimate, blogList);
    attach(autoAnimate, videoTabs);
    if (podcastList) {
      var attachGroups = function () {
        podcastList.querySelectorAll('.podcast-group').forEach(function (g) {
          attach(autoAnimate, g);
        });
      };
      attachGroups();
      /* ポッドキャスト一覧はデータ読込後に描画されるため、グループが
         現れるまで見張って付けます（付いたら見張りを止めます）。 */
      if (!podcastList.querySelector('.podcast-group') && window.MutationObserver) {
        var mo = new MutationObserver(function () {
          if (podcastList.querySelector('.podcast-group')) {
            attachGroups();
            mo.disconnect();
          }
        });
        mo.observe(podcastList, { childList: true });
        setTimeout(function () { mo.disconnect(); }, 30000);
      }
    }
  }).catch(function () { /* 読めなければ従来表示のまま */ });
})();
