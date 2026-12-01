/* ぐるりんの部屋：応援おみくじ＆ミニゲーム「たこ焼きキャッチ」（v5.17）
   休憩室（breakroom.html）だけで読み込む。どちらも操作するまで動かない。
   おみくじ：日付をシードにした決定的な結果（同じ日は再アクセスしても同じ）。1日1回まで。
   ゲーム：開始ボタンを押したときだけ requestAnimationFrame を回す。 */
(function () {
  'use strict';

  /* ================= 応援おみくじ ================= */
  var FORTUNES = [
    { name: '大吉', messages: [
      '今日は絶好の応援日和！ ぐるりんも太鼓判を押す一日。',
      '追い風が吹いてるよ。気になっていた場所へ出かけてみよう。'
    ] },
    { name: '中吉', messages: [
      'いい流れが来てるで。その調子で、まちのことを少し話してみよう。',
      '誰かと大阪の話をすると、いいことがありそう。'
    ] },
    { name: '小吉', messages: [
      '小さな一歩が、まちの大きな力になるよ。',
      '近所をぐるっと散歩すると、新しい発見があるかも。'
    ] },
    { name: '吉', messages: [
      'のんびり構えて大丈夫。できる応援から少しずつ。',
      'いつもの道も、今日はちょっと違って見えるはず。'
    ] },
    { name: '末吉', messages: [
      '今日は休憩室でひと息つく日。明日からまた応援や。',
      '焦らんでええよ。お茶でも飲んで、ゆるっといこう。'
    ] }
  ];
  var WARDS = ['淀川区', '北区', '中央区', '天王寺区'];
  var OMK_KEY = 'gururinOmikuji.v1';

  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function dateKey(d) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  /* 日付文字列から結果を決定的に導く：大吉1／中吉2／小吉3／吉3／末吉1 の割合 */
  function fortuneFor(ds) {
    var h = hashStr('gururin-omikuji:' + ds);
    var r = h % 10;
    var fi = (r === 0) ? 0 : (r <= 2) ? 1 : (r <= 5) ? 2 : (r <= 8) ? 3 : 4;
    var f = FORTUNES[fi];
    return {
      fortune: f.name,
      message: f.messages[Math.floor(h / 10) % f.messages.length],
      ward: WARDS[Math.floor(h / 100) % WARDS.length]
    };
  }
  window.__gururinOmikuji = { fortuneFor: fortuneFor, dateKey: dateKey };

  function initOmikuji() {
    var btn = document.getElementById('omikuji-btn');
    var box = document.getElementById('omikuji-result');
    if (!btn || !box) return;
    var fEl = document.getElementById('omikuji-fortune');
    var mEl = document.getElementById('omikuji-message');
    var wEl = document.getElementById('omikuji-ward');
    var today = dateKey(new Date());
    var drawn = null;
    try { drawn = JSON.parse(localStorage.getItem(OMK_KEY) || 'null'); } catch (e) {}
    function render(result) {
      fEl.textContent = result.fortune;
      mEl.textContent = result.message;
      wEl.textContent = result.ward;
      /* 今日のおすすめスポット＋即席モデルコース（shrine-guide.js が提供。読み込みは遅延） */
      var sEl = document.getElementById('omikuji-spot');
      var cEl = document.getElementById('omikuji-course');
      if (window.__omikujiExtras && sEl && cEl) {
        try { window.__omikujiExtras(today, { spot: sEl, course: cEl }); } catch (e) {}
      }
      box.hidden = false;
      box.classList.remove('is-pop');
      void box.offsetWidth;
      box.classList.add('is-pop');
    }
    if (drawn && drawn.date === today) {
      render(fortuneFor(today));
      btn.disabled = true;
      btn.textContent = '今日はもう引いたよ（明日また来てね）';
      return;
    }
    btn.addEventListener('click', function () {
      var result = fortuneFor(today);
      render(result);
      try { localStorage.setItem(OMK_KEY, JSON.stringify({ date: today })); } catch (e) {}
      btn.disabled = true;
      btn.textContent = '今日はもう引いたよ（明日また来てね）';
    });
  }

  /* ================= たこ焼きキャッチ ================= */
  var BEST_KEY = 'takoyakiCatchBest.v1';
  var GAME_MS = 30000;

  function initGame() {
    var canvas = document.getElementById('tako-canvas');
    var startBtn = document.getElementById('tako-start');
    var scoreEl = document.getElementById('tako-score');
    var timeEl = document.getElementById('tako-time');
    var bestEl = document.getElementById('tako-best');
    var msgEl = document.getElementById('tako-message');
    if (!canvas || !startBtn || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var PLAYER_W = 78, PLAYER_H = 82, PLAYER_Y = H - 96;
    var img = new Image();
    img.src = 'gururin-mini.png';

    var best = 0;
    try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) {}
    function showBest() { if (bestEl) bestEl.textContent = 'ベストスコア：' + best; }
    showBest();
    if (scoreEl) scoreEl.textContent = 'スコア：0';
    if (timeEl) timeEl.textContent = 'のこり 30 秒';

    var playing = false, raf = 0, startAt = 0, lastTs = 0, spawnIn = 0;
    var score = 0, playerX = W / 2, items = [], flash = 0;

    function drawTakoyaki(x, y, r) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#a05a24'; ctx.fill();
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = '#6e3410'; ctx.fill();
      ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.55, y - r * 0.05);
      ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.45, x + r * 0.15, y - r * 0.05);
      ctx.quadraticCurveTo(x + r * 0.45, y + r * 0.3, x + r * 0.62, y - r * 0.05);
      ctx.stroke();
      ctx.fillStyle = '#3f7a2e';
      var dots = [[-0.3, 0.35], [0.3, 0.4], [0.05, 0.15], [-0.5, -0.35], [0.5, -0.4]];
      for (var i = 0; i < dots.length; i++) {
        ctx.beginPath(); ctx.arc(x + dots[i][0] * r, y + dots[i][1] * r, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    function drawPlate(x, y, w, h) {
      ctx.fillStyle = '#3c3f45';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, 7); else ctx.rect(x - w / 2, y - h / 2, w, h);
      ctx.fill();
      ctx.strokeStyle = '#191b1e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f2f2f2';
      ctx.font = '700 15px "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('鉄板', x, y + 1);
    }
    function drawScene() {
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#fff8ec');
      grad.addColorStop(1, '#ffe7c7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      /* 屋台のカウンター */
      ctx.fillStyle = '#b3541e';
      ctx.fillRect(0, H - 26, W, 26);
      ctx.fillStyle = '#cf7433';
      ctx.fillRect(0, H - 26, W, 6);
      var i, it;
      for (i = 0; i < items.length; i++) {
        it = items[i];
        if (it.type === 'plate') drawPlate(it.x, it.y, 52, 30);
        else drawTakoyaki(it.x, it.y, 17);
      }
      var px = playerX - PLAYER_W / 2, py = PLAYER_Y;
      if (img.complete && img.naturalWidth) {
        ctx.drawImage(img, px, py, PLAYER_W, PLAYER_H);
      } else {
        ctx.beginPath(); ctx.arc(playerX, py + PLAYER_H / 2, PLAYER_W / 2, 0, Math.PI * 2);
        ctx.fillStyle = '#f7b731'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#333'; ctx.stroke();
      }
      if (flash > 0) {
        ctx.fillStyle = 'rgba(200, 40, 40, ' + Math.min(0.3, flash / 600) + ')';
        ctx.fillRect(0, 0, W, H);
      }
      if (!playing) {
        ctx.fillStyle = 'rgba(70, 42, 18, 0.78)';
        ctx.font = '700 21px "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('たこ焼きをキャッチしよう！', W / 2, H / 2 - 14);
        ctx.font = '400 15px "Noto Sans JP", sans-serif';
        ctx.fillText('鉄板を取ると減点だよ', W / 2, H / 2 + 18);
      }
    }
    function spawn(elapsed) {
      var isPlate = Math.random() < 0.22;
      items.push({
        type: isPlate ? 'plate' : 'tako',
        x: 30 + Math.random() * (W - 60),
        y: -24,
        vy: 150 + Math.random() * 90 + elapsed / 1000 * 3.2
      });
    }
    function endGame() {
      playing = false;
      cancelAnimationFrame(raf);
      if (score > best) {
        best = score;
        try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
      }
      showBest();
      if (timeEl) timeEl.textContent = 'おしまい！';
      if (msgEl) msgEl.textContent = 'おつかれさま！ スコアは ' + score + ' 点でした。';
      startBtn.disabled = false;
      startBtn.textContent = 'もう一回あそぶ';
      drawScene();
    }
    function loop(ts) {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(50, ts - lastTs);
      lastTs = ts;
      var elapsed = ts - startAt;
      var remain = Math.max(0, GAME_MS - elapsed);
      if (timeEl) timeEl.textContent = 'のこり ' + Math.ceil(remain / 1000) + ' 秒';
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawn(elapsed);
        spawnIn = Math.max(300, 640 - elapsed * 0.011);
      }
      if (flash > 0) flash -= dt;
      var keep = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it.y += it.vy * dt / 1000;
        var caught = (it.y > PLAYER_Y - 6 && it.y < PLAYER_Y + PLAYER_H * 0.72 &&
                      Math.abs(it.x - playerX) < PLAYER_W * 0.52);
        if (caught) {
          if (it.type === 'plate') { score = Math.max(0, score - 20); flash = 260; }
          else score += 10;
          if (scoreEl) scoreEl.textContent = 'スコア：' + score;
          continue;
        }
        if (it.y < H - 30) keep.push(it);
      }
      items = keep;
      drawScene();
      if (remain <= 0) { endGame(); return; }
      raf = requestAnimationFrame(loop);
    }
    function moveTo(clientX) {
      var rect = canvas.getBoundingClientRect();
      var x = (clientX - rect.left) * (W / rect.width);
      playerX = Math.max(PLAYER_W / 2, Math.min(W - PLAYER_W / 2, x));
      if (!playing) drawScene();
    }
    canvas.addEventListener('pointerdown', function (e) {
      moveTo(e.clientX);
      if (canvas.setPointerCapture) { try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (e.buttons || e.pointerType === 'touch') moveTo(e.clientX);
    });
    startBtn.addEventListener('click', function () {
      score = 0; items = []; playerX = W / 2; spawnIn = 0; lastTs = 0; flash = 0;
      if (scoreEl) scoreEl.textContent = 'スコア：0';
      if (msgEl) msgEl.textContent = 'ぐるりんを左右に動かして、たこ焼きをキャッチ！';
      playing = true;
      startAt = performance.now();
      startBtn.disabled = true;
      startBtn.textContent = 'あそび中…';
      raf = requestAnimationFrame(loop);
    });
    drawScene();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initOmikuji();
    initGame();
  });
})();
