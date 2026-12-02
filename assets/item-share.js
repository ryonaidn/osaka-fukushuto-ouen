/* ============================================================
   小さい項目単位のシェア（v8.58）
   ページ単位・セクション単位のシェアに加えて、項目1つ1つを
   その項目へのリンク（ディープリンク）付きで広められるように
   する共通スクリプトです。対象は下の RULES でページごとに指定
   した、id を持つ項目要素だけです。
   すでに項目単位のシェアがあるもの（Q&Aカード、誤解バスターの
   各主張、4コマ・長編マンガ・図解GIFの画像シェア、ビジョン・
   実績・プロジェクトのカードなど）には付けません（二重防止）。
   投稿文の形式は全ページ共通フッターの「このページを広める」
   と同じ流儀（タイトル｜サイト名／URL／共通ハッシュタグ）です。
   ============================================================ */
(function () {
  'use strict';
  var BASE = 'https://ryonaidn.github.io/osaka-fukushuto-ouen/';
  var HASHTAGS = '#大阪副首都構想 #都構想 #大阪';
  var ICON_X = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.9 3H21l-6.8 7.8L22.2 21h-6.3l-4.9-6.4L5.4 21H2.2l7.3-8.3L2 3h6.4l4.4 5.9L17.9 3zm-1.1 16.1h1.7L7.4 4.8H5.6l11.2 14.3z"/></svg>';
  var ICON_LINK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';
  var LINE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2c-5.2 0-9.4 3.5-9.4 7.9 0 3.9 3.6 7.2 8.5 7.7.3 0 .8.2.9.6l.3 1.2c.1.4.5.5.8.2 2.7-2.2 5.3-5.2 5.3-8.7 0-4.4-4.2-7.9-9.4-7.9z"/></svg>';

  function textOf(el, sel) {
    var n = el.querySelector(sel);
    return n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
  }
  var RULES = {
    'kaiken.html': [
      { sel: 'article.news-item[id]', title: function (el) { return textOf(el, '.news-headline'); } },
      { sel: '.kaiken-clip[id]', title: function (el) {
          var t = textOf(el, '.kaiken-clip-label');
          return t.replace(/^発言部分を見る/, '').replace(/）：/, '）').trim();
        } }
    ],
    'kawaranai.html': [
      { sel: '.kawaranai-card[id]', title: function (el) { return textOf(el, 'h3'); } }
    ],
    'news.html': [
      { sel: 'article.news-item[id]', title: function (el) { return textOf(el, '.news-headline'); } }
    ],
    'concept.html': [
      { sel: '.sub-block[id]', title: function (el) { return textOf(el, '.sub-title'); } }
    ]
  };

  function pageFile() {
    var file = location.pathname.split('/').pop();
    return (!file || file === 'index.html') ? '' : 'assets/' + file;
  }
  function shareText(title, url) {
    var t = title.length > 70 ? title.slice(0, 70) + '…' : title;
    return t + '｜大阪副首都構想 応援サイト（非公式）\n' + url + '\n' + HASHTAGS;
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* noop */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(fallback);
    } else { fallback(); }
  }
  function addRow(el, title) {
    if (el.querySelector('.item-share-row')) return;
    var url = BASE + pageFile() + '#' + el.id;
    var text = shareText(title, url);
    var row = document.createElement('div');
    row.className = 'share-row small item-share-row';
    var xa = document.createElement('a');
    xa.className = 'share-btn x';
    xa.target = '_blank';
    xa.rel = 'noopener';
    xa.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text);
    xa.innerHTML = ICON_X + '<span>Xで投稿する</span>';
    row.appendChild(xa);
    var la = document.createElement('a');
    la.className = 'share-btn line';
    la.target = '_blank';
    la.rel = 'noopener';
    la.href = 'https://line.me/R/msg/text/?' + encodeURIComponent(text);
    la.innerHTML = LINE_SVG + '<span>LINEで送る</span>';
    row.appendChild(la);
    var cp = document.createElement('button');
    cp.type = 'button';
    cp.className = 'share-btn copy';
    cp.innerHTML = ICON_LINK + '<span>URLをコピー</span>';
    cp.addEventListener('click', function () {
      copyText(url);
      var label = cp.querySelector('span');
      cp.classList.add('copied');
      if (label) label.textContent = 'コピーしました';
      setTimeout(function () {
        cp.classList.remove('copied');
        if (label) label.textContent = 'URLをコピー';
      }, 2000);
    });
    row.appendChild(cp);
    el.appendChild(row);
  }
  function run() {
    var file = location.pathname.split('/').pop() || 'index.html';
    var rules = RULES[file];
    if (!rules) return;
    rules.forEach(function (rule) {
      Array.prototype.forEach.call(document.querySelectorAll(rule.sel), function (el) {
        var title = rule.title(el);
        if (title) addRow(el, title);
      });
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else { run(); }
})();
