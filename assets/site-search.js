/* ========= サイト内検索（v8.38で全ページ共通化） =========
   検索窓は全ページ共通ヘッダーの直下（SNSリンクのすぐ下＝上から3段目）にあります。
   索引データ（search-index.js）は、入力欄にフォーカス／入力が始まった時点で
   遅延読み込みし、初期表示を重くしないようにしています。
   結果のリンク先・絞り込みの挙動は、従来のトップページ実装と同じです。
   v8.68：サイト内検索を優先し、ヒットが0件のときにだけ、案内の中に
   「Googleでこのサイト内を検索する」ボタン（外部リンク）を出します。 */
(function () {
  var input = document.getElementById('site-search-input');
  var box = document.getElementById('search-results');
  if (!input || !box) return;

  /* このスクリプト自身の場所から、assetsフォルダへの相対パスを求めます
     （トップページからは "assets/"、サブページからは "" になります） */
  var base = '';
  var cur = document.currentScript;
  if (cur) {
    var src = (cur.getAttribute('src') || '').split('?')[0];
    if (src.slice(-14) === 'site-search.js') base = src.slice(0, -14);
  }

  var loadPromise = null;
  function loadIndex() {
    if (window.SITE_SEARCH_INDEX && window.SITE_SEARCH_PAGE_FILES) return Promise.resolve();
    if (loadPromise) return loadPromise;
    loadPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = base + 'search-index.js?v=868';
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
    return loadPromise;
  }

  function render() {
    var INDEX = window.SITE_SEARCH_INDEX;
    var FILES = window.SITE_SEARCH_PAGE_FILES || {};
    if (!INDEX) return;
    var q = input.value.trim();
    box.innerHTML = '';
    if (!q) { box.hidden = true; return; }
    var hits = INDEX.filter(function (e) {
      return e.label.indexOf(q) >= 0 || e.keys.indexOf(q) >= 0;
    }).slice(0, 8);
    if (!hits.length) {
      var none = document.createElement('span');
      none.className = 'sr-none';
      none.textContent = 'サイト内検索では見つかりませんでした。別の言葉で試すか、Googleでも探せます。';
      box.appendChild(none);
      /* ヒットが無いときにだけ出すGoogle導線：このサイト内に絞ったGoogle検索を新しいタブで開きます */
      var g = document.createElement('a');
      g.className = 'sr-google';
      g.href = 'https://www.google.com/search?q=' + encodeURIComponent('site:ryonaidn.github.io/osaka-fukushuto-ouen ' + q);
      g.target = '_blank';
      g.rel = 'noopener noreferrer';
      g.textContent = 'Googleでこのサイト内を検索する';
      box.appendChild(g);
    }
    hits.forEach(function (e) {
      var a = document.createElement('a');
      var file = FILES[e.target] || null;
      var fileBase = file ? file.split('/').pop() : null;
      a.href = fileBase ? (base + fileBase + '#' + e.target) : ('#' + e.target);
      a.textContent = e.label;
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (!fileBase) {
          if (typeof window.openSectionById === 'function') window.openSectionById(e.target);
          return;
        }
        var current = (window.location.pathname.split('/').pop() || 'index.html');
        if (fileBase === current) {
          /* 同じページ内の項目への着地処理（アコーディオンを開く・項目を選ぶ等）は
             ページ読み込み時に走る仕組みのため、ハッシュを付けて再読み込みします */
          if (window.location.hash !== '#' + e.target) window.location.hash = e.target;
          window.location.reload();
        } else {
          window.location.assign(base + fileBase + '#' + e.target);
        }
      });
      box.appendChild(a);
    });
    box.hidden = false;
  }

  input.addEventListener('focus', function () { loadIndex(); });
  input.addEventListener('input', function () {
    if (window.SITE_SEARCH_INDEX) { render(); return; }
    loadIndex().then(render);
  });
})();
