/* サイト内検索（Pagefind、2026-12-11組み込み）
   トップの検索窓と横断検索ページ（search.html）で共用。
   索引は build_pagefind.py（デプロイ側）で生成する pagefind/ を読む。
   Pagefind が読めない環境では従来の search-index-full.js 検索へ自動で切り替える。 */
(function () {
  'use strict';
  var scriptEl = document.currentScript;
  var base = scriptEl ? scriptEl.src.replace(/[^/?#]*(\?.*)?$/, '') : '';
  var rootBase = base.replace(/assets\/$/, '');
  var input = document.getElementById('top-search-input') || document.getElementById('xs-input');
  var results = document.getElementById('top-search-results') || document.getElementById('xs-results');
  var count = document.getElementById('top-search-count') || document.getElementById('xs-count');
  if (!input || !results || !count) return;
  var isTop = input.id === 'top-search-input';
  var limit = isTop ? 8 : 60;
  var kind = 'all';
  var seq = 0;
  var pfPromise = null;
  var pfFailed = false;
  var KIND_CLASS = { 'Q&A': 'qa', '判定所': 'claim', 'ブログ': 'blog', '用語集': 'term',
                     'あなたの区': 'ward', 'ポッドキャスト': 'podcast', '副首都新聞': 'shimbun', 'ページ': 'page' };
  var KIND_LABEL = { qa: 'Q&A', claim: '判定所', blog: 'ブログ', term: '用語集',
                     ward: 'あなたの区', podcast: 'ポッドキャスト', shimbun: '副首都新聞', page: 'ページ' };

  function loadPagefind() {
    if (!pfPromise) {
      pfPromise = import(rootBase + 'pagefind/pagefind.js').then(function (pf) {
        return pf.options({ bundlePath: rootBase + 'pagefind/' }).then(function () { return pf; });
      });
    }
    return pfPromise;
  }

  function card(href, kindLabel, title, excerptHtml) {
    var a = document.createElement('a');
    a.className = 'xs-card' + (isTop ? ' top-search-card' : '');
    a.href = href;
    var b = document.createElement('span');
    b.className = 'xs-badge ' + (KIND_CLASS[kindLabel] || 'page');
    b.textContent = kindLabel || 'ページ';
    var st = document.createElement('strong');
    st.textContent = title || '';
    var sn = document.createElement('span');
    sn.className = 'xs-snip';
    sn.innerHTML = excerptHtml || '';
    a.appendChild(b); a.appendChild(st); a.appendChild(sn);
    return a;
  }

  function hrefFor(meta, url) {
    var h = (meta && meta.href) || (url || '').replace(/^\//, '');
    /* meta.href はサイトルート相対（assets/...）。現在ページからの相対へ直す */
    if (isTop) return h;
    return h.replace(/^assets\//, '');
  }

  function runPagefind(q, mySeq) {
    return loadPagefind().then(function (pf) {
      var opts = kind !== 'all' ? { filters: { kind: kind } } : {};
      /* 日本語の複合語（区役所・財政調整など）は引用符で囲むと
         分かち書きの区切りをまたいで当たる。0件なら素の言葉で再検索。 */
      var primary = (!/[\s　"]/.test(q)) ? '"' + q + '"' : q;
      return pf.search(primary, opts).then(function (res) {
        if (primary !== q && (!res || !res.results || !res.results.length)) {
          return pf.search(q, opts);
        }
        return res;
      });
    }).then(function (res) {
      if (mySeq !== seq) return;
      var hits = (res && res.results) || [];
      var shown = hits.slice(0, limit);
      return Promise.all(shown.map(function (r) { return r.data(); })).then(function (datas) {
        if (mySeq !== seq) return;
        results.innerHTML = '';
        count.textContent = '「' + q + '」の結果：' + hits.length + '件' +
          (hits.length > shown.length ? '（上位' + shown.length + '件を表示）' : '');
        if (!datas.length) { count.textContent += ' ― 別の言葉で探してみてください。'; return; }
        datas.forEach(function (d) {
          results.appendChild(card(hrefFor(d.meta, d.url), d.meta && d.meta.kind,
                                   d.meta && d.meta.title, d.excerpt));
        });
      });
    });
  }

  /* 従来検索（フォールバック） */
  var legacyData = null, legacyLoading = false;
  function norm(s) { return (s || '').toLowerCase().replace(/[\s　]/g, ''); }
  function runLegacy(q) {
    if (!legacyData) {
      if (legacyLoading) return;
      legacyLoading = true;
      count.textContent = '検索データを読み込んでいます…';
      var s = document.createElement('script');
      s.src = base + 'search-index-full.js';
      s.onload = function () { legacyData = window.SEARCH_INDEX_FULL || []; runLegacy(q); };
      s.onerror = function () { count.textContent = '検索データを読み込めませんでした。'; };
      document.head.appendChild(s);
      return;
    }
    var nq = norm(q), hits = [];
    legacyData.forEach(function (e) {
      if (kind !== 'all' && e.k !== kind) return;
      var score = -1;
      if (norm(e.t).indexOf(nq) >= 0) score = 2;
      else if (norm(e.s).indexOf(nq) >= 0) score = 1;
      else if (e.b && norm(e.b).indexOf(nq) >= 0) score = 0;
      if (score >= 0) hits.push({ e: e, score: score });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    var shown = hits.slice(0, limit);
    results.innerHTML = '';
    count.textContent = '「' + q + '」の結果：' + hits.length + '件' +
      (hits.length > shown.length ? '（上位' + shown.length + '件を表示）' : '');
    if (!shown.length) { count.textContent += ' ― 別の言葉で探してみてください。'; return; }
    shown.forEach(function (h) {
      var sn = document.createElement('span');
      sn.textContent = h.e.s;
      results.appendChild(card(isTop ? 'assets/' + h.e.h : h.e.h,
                               KIND_LABEL[h.e.k] || '', h.e.t, sn.innerHTML));
    });
  }

  function run() {
    var q = input.value.trim();
    var mySeq = ++seq;
    if (!q) {
      results.innerHTML = '';
      count.textContent = isTop ? '' : '言葉を入れると、ここに結果が出ます。';
      return;
    }
    if (pfFailed) { runLegacy(q); return; }
    count.textContent = '検索しています…';
    runPagefind(q, mySeq).catch(function () {
      pfFailed = true;
      if (mySeq === seq) runLegacy(q);
    });
  }

  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(run, 160);
  });
  input.addEventListener('focus', function () {
    if (!pfFailed) loadPagefind().catch(function () { pfFailed = true; });
  });
  document.querySelectorAll('.xs-chip').forEach(function (ch) {
    ch.addEventListener('click', function () {
      document.querySelectorAll('.xs-chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      ch.setAttribute('aria-pressed', 'true');
      kind = ch.getAttribute('data-kind');
      run();
    });
  });
})();
