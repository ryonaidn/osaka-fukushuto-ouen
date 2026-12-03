/* enhance.js — 読みやすさ拡張（2026-12-03 v12.70 で追加、v13.00 で拡張）
   1) BudouX: 本文の日本語を文節単位で改行しやすくする（vendor/budoux-ja.min.js）
   2) Tippy.js: 用語集（qa.html#glossary 全38語）と連動した用語ポップアップ
   3) Pagefind: サイト内全文検索（v13.00、インデックスは自前ホスト）
   4) ics: 住民投票日のカレンダー登録ボタン（.ics-btn）の共通実装（v13.00）
   5) Rough Notation: 要点への手描き風アノテーション（v13.00、[data-annotate] のみ）
   6) Lenis: マンガページのスムーズスクロール（v13.00、対象ページ限定）
   7) sharer.js: フッターの共有ボタン（追跡なし、v13.00）
   8) Service Worker（Serwist製 sw.js）の登録（v13.00）
   どれも自前ホストのライブラリだけを使い、外部へデータは送らない。
   動的に描画される内容（ブログ記事など）には適用されない。 */
(function () {
  'use strict';

  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  var GLOSS_PAGES = [
    'index.html', 'concept.html', 'qa.html', 'numbers.html', 'vision.html',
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
      if (el.closest('header, nav, footer, script, style, form, .tool-block, #glossary, .update-history, .voices-cta')) return;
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
  function openSearch() {
    var overlay = document.getElementById('site-search-overlay');
    if (!overlay) return;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!searchUiLoaded && window.PagefindUI) {
      searchUiLoaded = true;
      new window.PagefindUI({
        element: '#site-search-ui',
        bundlePath: rootBase + 'pagefind/',
        showImages: false,
        showSubResults: true,
        resetStyles: false
      });
    }
    var input = overlay.querySelector('.pagefind-ui__search-input');
    if (input) setTimeout(function () { input.focus(); }, 60);
  }
  function closeSearch() {
    var overlay = document.getElementById('site-search-overlay');
    if (!overlay) return;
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
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg><span>検索</span>';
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
      '<button type="button" class="search-close-btn" aria-label="検索を閉じる">閉じる ✕</button></div>' +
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
            description: '住民投票は2027年4月11日（予定）です。正式な投票日は今後決まります。最新情報は大阪市の公式情報でご確認ください。（非公式の応援サイトからの登録です）',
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

  /* ---------------- 7) 共有ボタン（sharer.js、フッター） ---------------- */
  var SHARE_SKIP_PAGES = ['tool.html'];
  function initShare() {
    if (SHARE_SKIP_PAGES.indexOf(page) !== -1) return;
    var foot = document.querySelector('footer .wrap');
    if (!foot || foot.querySelector('.page-share-row')) return;
    var url = location.origin + location.pathname;
    var title = document.title;
    var row = document.createElement('div');
    row.className = 'page-share-row';
    row.innerHTML =
      '<span class="page-share-label">このページを広める</span>' +
      '<button type="button" class="page-share-chip" data-sharer="twitter" data-title="" data-url="">Xで共有</button>' +
      '<button type="button" class="page-share-chip" data-sharer="line" data-title="" data-url="">LINEで送る</button>' +
      '<button type="button" class="page-share-chip" data-sharer="facebook" data-url="">Facebookで共有</button>';
    var chips = row.querySelectorAll('.page-share-chip');
    chips.forEach(function (c) {
      c.setAttribute('data-url', url);
      if (c.hasAttribute('data-title')) c.setAttribute('data-title', title);
    });
    foot.insertBefore(row, foot.firstChild);
    loadScript(base + 'vendor/sharer.min.js').then(function () {
      if (window.Sharer) window.Sharer.init();
    }).catch(function () {});
  }

  /* ---------------- 8) Service Worker 登録 ---------------- */
  function initSw() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register(rootBase + 'sw.js').then(function (reg) {
      reg.update();
      setInterval(function () { reg.update(); }, 30 * 60 * 1000);
    }).catch(function () {});
  }

  function start2() {
    initSearch();
    initIcs();
    initAnnotate();
    initLenis();
    initShare();
    initSw();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start2);
  } else {
    start2();
  }
})();
