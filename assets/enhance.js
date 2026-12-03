/* enhance.js — 読みやすさ拡張（2026-12-03 v12.70 で追加）
   1) BudouX: 本文の日本語を文節単位で改行しやすくする（vendor/budoux-ja.min.js）
   2) Tippy.js: 用語集（qa.html#glossary 全38語）と連動した用語ポップアップ
   どちらも自前ホストのライブラリだけを使い、外部へデータは送らない。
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
