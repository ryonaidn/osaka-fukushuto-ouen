/* ブックマークのお願い（v6.08で追加）
   全ページ共通の控えめな案内バー。フッターの手前に差し込む。
   閉じるボタンで消え、localStorage（bookmarkHint.v1）に記録して再表示しない。 */
(function () {
  'use strict';
  var KEY = 'bookmarkHint.v1';

  function isClosed() {
    try { return localStorage.getItem(KEY) === 'closed'; } catch (e) { return false; }
  }
  function markClosed() {
    try { localStorage.setItem(KEY, 'closed'); } catch (e) {}
  }

  function init() {
    if (isClosed()) return;
    if (document.getElementById('bookmark-hint')) return;
    var footer = document.querySelector('footer');
    if (!footer || !footer.parentNode) return;

    var bar = document.createElement('div');
    bar.className = 'bookmark-hint';
    bar.id = 'bookmark-hint';

    var body = document.createElement('div');
    body.className = 'bookmark-hint-body';
    var title = document.createElement('p');
    title.className = 'bookmark-hint-title';
    title.textContent = '気に入ったら、ブックマークしてね';
    var text = document.createElement('p');
    text.className = 'bookmark-hint-text';
    text.textContent = 'スマホ：ブラウザのメニュー（共有ボタン）から「ホーム画面に追加」すると、いつでもすぐ開けます。PC：Ctrl+D（Macは ⌘+D）でブックマークできます。';
    body.appendChild(title);
    body.appendChild(text);
    bar.appendChild(body);

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'bookmark-hint-close';
    close.setAttribute('aria-label', 'ブックマークの案内を閉じる');
    close.textContent = '×';
    close.addEventListener('click', function () {
      markClosed();
      bar.remove();
    });
    bar.appendChild(close);

    footer.parentNode.insertBefore(bar, footer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
