/* かくれぐるりん（隠れキャラ探し）v5.17／進捗表示の改善 v6.08／特典カード特別イラスト v6.18
   全13ページに1体ずつ隠れた公式マスコット「ぐるりん」を見つける共通スクリプト。
   進捗は localStorage（gururinHunt.v1）に「ページキー → 1」で保存し、ページをまたいで保持する。
   季節演出（seasonal.js）とは独立に動作する。
   v6.08：全ページのフッター手前に進捗チップ（n/13＋チェックリストへのリンク）を共通描画し、
   ぐるりんの部屋には13ページ分のチェックリストを描画する。 */
(function () {
  'use strict';
  var TOTAL = 13;
  var KEY = 'gururinHunt.v1';

  /* 探しの対象13ページ（キー・表示名・ファイル名）。kaiken.html は対象外。 */
  var PAGES = [
    { key: 'index', name: 'トップページ', file: 'index.html' },
    { key: 'concept', name: '構想の中身・ヒストリー', file: 'concept.html' },
    { key: 'jisseki', name: '実績と課題', file: 'jisseki.html' },
    { key: 'kawaranai', name: '変わらないこと・わたしの区', file: 'kawaranai.html' },
    { key: 'vision', name: 'ビジョン・未来・世代', file: 'vision.html' },
    { key: 'news', name: '大阪ニュース', file: 'news.html' },
    { key: 'qa', name: 'チャット・Q&A', file: 'qa.html' },
    { key: 'media', name: 'マンガ・動画・図解・家族', file: 'media.html' },
    { key: 'longmanga', name: '長編マンガ', file: 'longmanga.html' },
    { key: 'quiz', name: 'クイズ', file: 'quiz.html' },
    { key: 'breakroom', name: '休憩室', file: 'breakroom.html' },
    { key: 'tool', name: '応援ツール・シェア', file: 'tool.html' },
    { key: 'info', name: '公式情報・プロジェクト', file: 'info.html' }
  ];

  /* いま assets/ 配下のページにいるかどうか（リンクと画像の相対パス解決用） */
  function inAssets() {
    return /\/assets\/[^\/]+\.html$/.test(location.pathname);
  }
  function roomUrl() {
    if (/breakroom\.html$/.test(location.pathname)) return '#gururin-room';
    return inAssets() ? 'breakroom.html#gururin-room' : 'assets/breakroom.html#gururin-room';
  }
  function pageHref(file) {
    /* チェックリストは休憩室（assets/内）で描画される前提の相対リンク */
    return file === 'index.html' ? '../index.html' : file;
  }

  /* 全ページ共通：フッター手前の進捗チップ */
  function renderChip(state) {
    var footer = document.querySelector('footer');
    if (!footer || !footer.parentNode) return;
    var n = count(state);
    var chip = document.getElementById('gururin-hunt-chip');
    if (!chip) {
      chip = document.createElement('a');
      chip.id = 'gururin-hunt-chip';
      chip.className = 'gururin-hunt-chip';
      chip.href = roomUrl();
      var img = document.createElement('img');
      img.src = inAssets() ? 'gururin-mini.png' : 'assets/gururin-mini.png';
      img.alt = '';
      img.width = 22; img.height = 23;
      img.loading = 'lazy';
      chip.appendChild(img);
      var label = document.createElement('span');
      label.className = 'gururin-hunt-chip-label';
      chip.appendChild(label);
      footer.parentNode.insertBefore(chip, footer);
    }
    var labelEl = chip.querySelector('.gururin-hunt-chip-label');
    if (labelEl) {
      labelEl.textContent = (n >= TOTAL)
        ? 'ぐるりん探し 全13体コンプリート！（チェックリスト）'
        : 'ぐるりん探し ' + n + '／13 体（チェックリスト）';
    }
  }

  /* ぐるりんの部屋専用：13ページ分のチェックリスト */
  function renderChecklist(state) {
    var list = document.getElementById('gururin-hunt-checklist');
    if (!list) return;
    list.innerHTML = '';
    PAGES.forEach(function (p) {
      var found = !!state[p.key];
      var li = document.createElement('li');
      li.className = 'gururin-check-item' + (found ? ' is-found' : '');
      var mark = document.createElement('span');
      mark.className = 'gururin-check-mark';
      mark.textContent = found ? '✓' : '・';
      li.appendChild(mark);
      var a = document.createElement('a');
      a.href = pageHref(p.file);
      a.textContent = p.name;
      li.appendChild(a);
      var st = document.createElement('span');
      st.className = 'gururin-check-status';
      st.textContent = found ? '見つけた' : 'まだ';
      li.appendChild(st);
      list.appendChild(li);
    });
  }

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

  /* 特典カード専用の特別イラスト（v6.18：タキシードを着てトロフィーを持ったぐるりん） */
  function specialImgSrc() {
    var s = baseImgSrc();
    if (s.indexOf('gururin-base.webp') !== -1) return s.replace('gururin-base.webp', 'gururin-trophy.webp');
    return 'gururin-trophy.webp';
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
    ctx.font = '700 30px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#a8741a';
    ctx.fillText('★ コンプリート特典イラスト ★', 110, 480);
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
      try { ctx.drawImage(img, 752, 126, 352, 363); } catch (e) {}
      finish();
    };
    img.onerror = finish;
    img.src = specialImgSrc();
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
    img.src = specialImgSrc();
    img.alt = 'タキシードを着てトロフィーを持つぐるりん';
    img.width = 150; img.height = 155;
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
    renderChip(state);
    renderChecklist(state);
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
