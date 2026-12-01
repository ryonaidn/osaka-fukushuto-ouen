/* かくれぐるりん（隠れキャラ探し）v5.17
   全13ページに1体ずつ隠れた公式マスコット「ぐるりん」を見つける共通スクリプト。
   進捗は localStorage（gururinHunt.v1）に「ページキー → 1」で保存し、ページをまたいで保持する。
   季節演出（seasonal.js）とは独立に動作し、追加するDOMはトーストと特典カードのモーダルだけ。 */
(function () {
  'use strict';
  var TOTAL = 13;
  var KEY = 'gururinHunt.v1';

  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '{}');
      return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
    } catch (e) { return {}; }
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function count(state) {
    var n = 0;
    for (var k in state) {
      if (Object.prototype.hasOwnProperty.call(state, k) && state[k]) n++;
    }
    return n;
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('.gururin-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'gururin-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    /* いったん外してから付け直し、連続タップでもアニメーションを再生する */
    el.classList.remove('is-show');
    void el.offsetWidth;
    el.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2800);
  }

  function baseImgSrc() {
    var img = document.querySelector('.gururin-hidden img');
    if (img) {
      var s = img.getAttribute('src') || '';
      if (s.indexOf('gururin-mini.png') !== -1) return s.replace('gururin-mini.png', 'gururin-base.webp');
    }
    return 'gururin-base.webp';
  }

  /* 特典カードを 1200×675 のキャンバスに描いて PNG で返す（画像の読み込み完了を待つ） */
  function drawCard(callback) {
    var canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 675;
    var ctx = canvas.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 1200, 675);
    grad.addColorStop(0, '#fff6e8');
    grad.addColorStop(1, '#ffe3c2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 675);
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#b3541e';
    ctx.strokeRect(24, 24, 1152, 627);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#cf7433';
    ctx.strokeRect(58, 58, 1084, 559);
    ctx.fillStyle = '#8f4210';
    ctx.textAlign = 'left';
    ctx.font = '800 64px "M PLUS Rounded 1c", "Noto Sans JP", sans-serif';
    ctx.fillText('ぐるりん応援カード', 110, 190);
    ctx.font = '700 40px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#5b3a1e';
    ctx.fillText('隠れキャラ探し 全13体コンプリート！', 110, 285);
    ctx.font = '400 34px "Noto Sans JP", sans-serif';
    ctx.fillText('大阪の空から、いつも応援してるよ。', 110, 360);
    ctx.fillText('大阪副首都構想 応援サイト（非公式）', 110, 420);
    ctx.font = '400 28px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#8a6a4a';
    ctx.fillText('公式マスコット ぐるりん', 110, 560);
    var img = new Image();
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) { callback(blob); }, 'image/png');
      } else { callback(null); }
    }
    img.onload = function () {
      try { ctx.drawImage(img, 760, 120, 340, 354); } catch (e) {}
      finish();
    };
    img.onerror = finish;
    img.src = baseImgSrc();
    setTimeout(finish, 2500);
  }

  function showCard() {
    if (document.querySelector('.gururin-card-overlay')) return;
    var overlay = document.createElement('div');
    overlay.className = 'gururin-card-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'ぐるりん応援カード');
    var card = document.createElement('div');
    card.className = 'gururin-card';
    var inner = document.createElement('div');
    inner.className = 'gururin-card-inner';
    var img = document.createElement('img');
    img.src = baseImgSrc();
    img.alt = 'ぐるりん';
    img.width = 150; img.height = 156;
    var title = document.createElement('p');
    title.className = 'gururin-card-title';
    title.textContent = 'ぐるりん応援カード';
    var msg = document.createElement('p');
    msg.className = 'gururin-card-msg';
    msg.textContent = '隠れキャラ探し 全13体コンプリート！ 大阪の空から、いつも応援してるよ。';
    inner.appendChild(img);
    inner.appendChild(title);
    inner.appendChild(msg);
    var actions = document.createElement('div');
    actions.className = 'gururin-card-actions';
    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'gururin-btn';
    saveBtn.textContent = '画像として保存';
    saveBtn.addEventListener('click', function () {
      drawCard(function (blob) {
        if (!blob) { toast('ごめん、画像を作れなかったよ'); return; }
        var file = null;
        try { file = new File([blob], 'gururin-card.png', { type: 'image/png' }); } catch (e) {}
        if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'ぐるりん応援カード' }).catch(function () {});
          return;
        }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'gururin-card.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      });
    });
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'gururin-btn gururin-btn-sub';
    closeBtn.textContent = '閉じる';
    function close() { overlay.remove(); }
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    actions.appendChild(saveBtn);
    actions.appendChild(closeBtn);
    card.appendChild(inner);
    card.appendChild(actions);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    closeBtn.focus();
  }

  function updateProgress(state) {
    var n = count(state);
    var el = document.getElementById('gururin-hunt-progress');
    if (el) {
      el.textContent = (n >= TOTAL)
        ? '全13体コンプリート！ すごい！ 特典の応援カードをいつでも見られるよ。'
        : 'いま ' + n + '／13 体見つけたよ。あと ' + (TOTAL - n) + ' 体、どこかに隠れてるはず。';
    }
    var btn = document.getElementById('gururin-card-btn');
    if (btn) btn.hidden = n < TOTAL;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var state = load();
    updateProgress(state);
    var cardBtn = document.getElementById('gururin-card-btn');
    if (cardBtn) cardBtn.addEventListener('click', showCard);
    var btn = document.querySelector('.gururin-hidden');
    if (!btn) return;
    var page = btn.getAttribute('data-gururin-page');
    if (!page) return;
    if (state[page]) btn.classList.add('is-found');
    btn.addEventListener('click', function () {
      if (state[page]) {
        toast('このページのぐるりんは、もう見つけたよ（' + count(state) + '／' + TOTAL + '）');
        return;
      }
      state[page] = 1;
      save(state);
      btn.classList.add('is-found');
      var n = count(state);
      updateProgress(state);
      if (n >= TOTAL) {
        toast('すごい！ ぐるりんを全部見つけたよ！');
        showCard();
      } else {
        toast('見つけた！ ぐるりん ' + n + '／' + TOTAL + '（あと ' + (TOTAL - n) + ' 体）');
      }
    });
  });

  /* テスト用に純粋関数だけ公開（画面には影響しない） */
  window.__gururinHunt = { total: TOTAL, count: count };
})();
