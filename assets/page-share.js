/* 全ページ共通「このページを広める」シェアボタン（v5.57で追加）
   Xで共有／LINEで送る／URLコピー の3点セットを、全ページのフッター先頭に差し込む。
   文面とURLはそのページ自身のもの（Pages版URL）を使う。
   既存の .share-row / .share-btn の見た目にそろえた軽量実装（外部ライブラリなし）。 */
(function () {
  var BASE = 'https://ryonaidn.github.io/osaka-fukushuto-ouen/';
  var HASHTAGS = '#大阪副首都構想 #都構想 #大阪';
  var X_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2.1h3.1l-6.8 7.8 7.9 12h-6.3l-4.9-6.4-5.6 6.4H3.3l7.3-8.3L2.8 2.1h6.4l4.4 5.8 5.3-5.8zm-1.1 17.8h1.7L7.5 3.8H5.7l12.1 16.1z"/></svg>';
  var LINE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2c-5.2 0-9.4 3.5-9.4 7.9 0 3.9 3.6 7.2 8.5 7.7.3 0 .8.2.9.6l.3 1.2c.1.4.5.5.8.2 2.7-2.2 5.3-5.2 5.3-8.7 0-4.4-4.2-7.9-9.4-7.9z"/></svg>';
  var COPY_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5.9"/><path d="M14 10a5 5 0 0 0-7.1 0L4.5 12.4a5 5 0 0 0 7.1 7.1L13 18.1"/></svg>';

  function pageUrl() {
    var m = location.pathname.match(/([^\/]+\.html)$/);
    if (!m || m[1] === 'index.html') return BASE;
    return BASE + 'assets/' + m[1];
  }
  function pageLabel() {
    var t = (document.title || '').split('｜')[0].trim();
    if (!t || t === '大阪副首都構想 応援サイト') return 'トップページ';
    return t;
  }
  function init() {
    if (document.getElementById('page-share')) return;
    var footer = document.querySelector('footer');
    if (!footer) return;
    var url = pageUrl();
    var text = ['「' + pageLabel() + '」｜大阪副首都構想 応援サイト（非公式）', url, HASHTAGS].join('\n');

    var sec = document.createElement('div');
    sec.className = 'page-share-sec';
    sec.id = 'page-share';
    var title = document.createElement('p');
    title.className = 'page-share-title';
    title.textContent = 'このページを広める';
    sec.appendChild(title);

    var row = document.createElement('div');
    row.className = 'share-row';

    var ax = document.createElement('a');
    ax.className = 'share-btn x';
    ax.target = '_blank';
    ax.rel = 'noopener';
    ax.href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text);
    ax.innerHTML = X_SVG + '<span>Xで投稿する</span>';
    row.appendChild(ax);

    var al = document.createElement('a');
    al.className = 'share-btn line';
    al.target = '_blank';
    al.rel = 'noopener';
    al.href = 'https://line.me/R/msg/text/?' + encodeURIComponent(text);
    al.innerHTML = LINE_SVG + '<span>LINEで送る</span>';
    row.appendChild(al);

    var cp = document.createElement('button');
    cp.type = 'button';
    cp.className = 'share-btn copy page-share-copy';
    cp.innerHTML = COPY_SVG + '<span>URLをコピー</span>';
    cp.addEventListener('click', function () {
      var label = cp.querySelector('span');
      function done() {
        cp.classList.add('copied');
        if (label) label.textContent = 'コピーしました';
        setTimeout(function () {
          cp.classList.remove('copied');
          if (label) label.textContent = 'URLをコピー';
        }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
    row.appendChild(cp);
    sec.appendChild(row);

    var wrap = footer.querySelector('.wrap') || footer;
    wrap.insertBefore(sec, wrap.firstChild);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
