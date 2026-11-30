/* 季節演出（v3.83）：端末の日付で自動で切り替わる期間限定の演出。
   〜12/25 クリスマス（雪＋装飾＋約3分に1回、サイト名などヘッダーの文字より上の帯を横切って飛ぶサンタとトナカイ。ソリから小さなプレゼントも落とす）／12/26〜31 坊さんが走る師走／1/1〜15 正月（獅子舞）／
   1/16〜31 干支の羊が走る／2/1〜3 節分（豆から逃げる鬼）／2/4〜2月末 雪／3/1〜31 桜の花びら。
   雪の期間（クリスマスと2月の雪）は画面の隅に小さな雪だるまも置く。
   期間外は何も表示しない。演出は軽量に保ち、雪・花びら・サンタ・雪だるまはクリック透過、
   アニメーションはタブが非表示のとき止める。 */
(function () {
  "use strict";

  var now = new Date();
  var month = now.getMonth() + 1;
  var day = now.getDate();
  var season = null;
  if (month === 12 && day <= 25) season = "xmas";
  else if (month === 12) season = "shiwasu";
  else if (month === 1 && day <= 15) season = "newyear";
  else if (month === 1) season = "sheep";
  else if (month === 2 && day <= 3) season = "setsubun";
  else if (month === 2) season = "snow";
  else if (month === 3) season = "sakura";
  if (!season || !document.body) return;

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("season-active", "season-" + season);
  document.body.classList.add("season-active", "season-" + season);

  /* ---------- ヘッダーの小さな季節バッジ ---------- */
  var PILLS = {
    xmas: "❄ クリスマス仕様（12/25まで）",
    shiwasu: "師走モード（12/31まで）",
    newyear: "お正月仕様（1/15まで）",
    sheep: "ひつじの季節（1/31まで）",
    setsubun: "節分仕様（2/3まで）",
    snow: "❄ 冬の雪仕様（2月末まで）",
    sakura: "桜の季節（3/31まで）"
  };
  var headerInner = document.querySelector(".site-header-inner");
  if (headerInner) {
    var pill = document.createElement("span");
    pill.className = "season-pill";
    pill.textContent = PILLS[season];
    var sns = headerInner.querySelector(".site-sns");
    if (sns) headerInner.insertBefore(pill, sns);
    else headerInner.appendChild(pill);
  }

  /* ---------- 雪・桜のキャンバス ---------- */
  var canvasType = season === "xmas" || season === "snow" ? "snow" : season === "sakura" ? "sakura" : null;
  var rafId = null;
  var startCanvas = null;
  var stopCanvas = null;
  if (canvasType) {
    var canvas = document.createElement("canvas");
    canvas.className = "season-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, parts = [];

    function makeParts() {
      parts = [];
      var i, n;
      if (canvasType === "snow") {
        n = Math.min(80, Math.max(34, Math.floor(W / 18)));
        for (i = 0; i < n; i++) {
          parts.push({
            x: Math.random() * W, y: Math.random() * H,
            r: 1 + Math.random() * 2.3,
            vy: 0.35 + Math.random() * 0.75,
            sway: 10 + Math.random() * 22,
            phase: Math.random() * Math.PI * 2,
            speed: 0.004 + Math.random() * 0.008,
            o: 0.35 + Math.random() * 0.55
          });
        }
      } else {
        n = Math.min(36, Math.max(18, Math.floor(W / 40)));
        for (i = 0; i < n; i++) {
          parts.push({
            x: Math.random() * W, y: Math.random() * H,
            r: 5 + Math.random() * 6,
            vy: 0.5 + Math.random() * 0.65,
            sway: 16 + Math.random() * 30,
            phase: Math.random() * Math.PI * 2,
            speed: 0.005 + Math.random() * 0.009,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.02,
            o: 0.55 + Math.random() * 0.35
          });
        }
      }
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParts();
    }

    function drawSnow(p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + p.o + ")";
      ctx.fill();
      ctx.strokeStyle = "rgba(130,160,190,0.45)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      var s = p.r;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.35, s * 0.7, s * 0.85, 0, s);
      ctx.bezierCurveTo(-s * 0.7, s * 0.85, -s * 0.95, -s * 0.35, 0, -s);
      ctx.fillStyle = "rgba(248,169,190," + p.o + ")";
      ctx.fill();
      ctx.strokeStyle = "rgba(219,120,150,0.35)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.restore();
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.phase += p.speed * 16;
        p.y += p.vy;
        var x = p.x + Math.sin(p.phase) * p.sway * 0.35;
        if (canvasType === "sakura") {
          p.rot += p.vr;
          var keep = p.x; p.x = x; drawPetal(p); p.x = keep;
        } else {
          var keep2 = p.x; p.x = x; drawSnow(p); p.x = keep2;
        }
        if (p.y > H + 14) {
          p.y = -14;
          p.x = Math.random() * W;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    }

    startCanvas = function () {
      if (reduced || rafId !== null || document.hidden) return;
      rafId = window.requestAnimationFrame(tick);
    };
    stopCanvas = function () {
      if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
    };

    resize();
    if (reduced) {
      /* 動きを減らす設定のときは、静止した雪・花びらを1回だけ描く */
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        if (canvasType === "sakura") drawPetal(parts[i]); else drawSnow(parts[i]);
      }
    } else {
      startCanvas();
    }
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    });
  }

  /* ---------- 走るキャラ ---------- */
  var MONK_SVG =
    '<svg viewBox="0 0 64 58" role="img" aria-label="走る坊さん">' +
    '<g class="char-bob">' +
    '<path d="M4 24h9M2 32h10" stroke="#9db8c4" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
    '<path d="M28 45 L19 54 M39 45 L47 52" stroke="#4a3826" stroke-width="3.6" stroke-linecap="round" fill="none"/>' +
    '<path d="M32 16 L46 48 Q32 53 18 48 Z" fill="#7c4a21"/>' +
    '<path d="M23 29 L43 40" stroke="#d9a441" stroke-width="4" fill="none"/>' +
    '<path d="M41 27 L51 35" stroke="#7c4a21" stroke-width="5" stroke-linecap="round" fill="none"/>' +
    '<circle cx="32" cy="11" r="8.5" fill="#f3c69c"/>' +
    '<path d="M23.5 11a8.5 8.5 0 0 1 17 0Z" fill="#b9c4c9"/>' +
    '<circle cx="29" cy="12.5" r="1.1" fill="#333"/><circle cx="35" cy="12.5" r="1.1" fill="#333"/>' +
    '<path d="M29.5 16.5 Q32 18.5 34.5 16.5" stroke="#333" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
    "</g></svg>";

  var SHEEP_SVG =
    '<svg viewBox="0 0 76 58" role="img" aria-label="ひつじ">' +
    '<g class="char-bob">' +
    '<rect x="21" y="41" width="4.4" height="11" rx="2" fill="#4a4038"/>' +
    '<rect x="31" y="41" width="4.4" height="11" rx="2" fill="#4a4038"/>' +
    '<rect x="45" y="41" width="4.4" height="11" rx="2" fill="#4a4038"/>' +
    '<rect x="54" y="41" width="4.4" height="11" rx="2" fill="#4a4038"/>' +
    '<circle cx="11" cy="27" r="6" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.4"/>' +
    '<circle cx="24" cy="25" r="10" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.4"/>' +
    '<circle cx="37" cy="19" r="12" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.4"/>' +
    '<circle cx="50" cy="20" r="11" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.4"/>' +
    '<circle cx="59" cy="28" r="9" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.4"/>' +
    '<circle cx="37" cy="30" r="12" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.4"/>' +
    '<g class="sheep-head">' +
    '<ellipse cx="60" cy="24" rx="5.4" ry="3" fill="#57493c" transform="rotate(-28 60 24)"/>' +
    '<ellipse cx="66" cy="31" rx="7.4" ry="9" fill="#57493c"/>' +
    '<circle cx="62" cy="21" r="5" fill="#ffffff" stroke="#ddd5c2" stroke-width="1.2"/>' +
    '<circle cx="68.5" cy="29.5" r="1.5" fill="#ffffff"/>' +
    "</g></g></svg>";

  var ONI_SVG =
    '<svg viewBox="0 0 64 58" role="img" aria-label="走る鬼">' +
    '<g class="char-bob">' +
    '<path d="M27 45 L19 53 M40 45 L48 52" stroke="#7a241c" stroke-width="3.6" stroke-linecap="round" fill="none"/>' +
    '<path d="M21 28 L47 28 L51 50 Q34 54 17 50 Z" fill="#d8402f"/>' +
    '<rect x="24" y="41" width="20" height="8" fill="#f2d06b"/>' +
    '<path d="M29 41v8M35 41v8M41 41v8" stroke="#333" stroke-width="1.6"/>' +
    '<path d="M20 32 L9 39 M48 32 L58 26" stroke="#d8402f" stroke-width="5" stroke-linecap="round" fill="none"/>' +
    '<path d="M21 11 L25 1 L30 10 Z" fill="#f2d06b" stroke="#c9a227" stroke-width="1"/>' +
    '<path d="M38 11 L43 1 L47 10 Z" fill="#f2d06b" stroke="#c9a227" stroke-width="1"/>' +
    '<circle cx="34" cy="17" r="13" fill="#d8402f"/>' +
    '<path d="M21.5 14a13 13 0 0 1 25 0Z" fill="#2b2b2b"/>' +
    '<path d="M25 16 L31 18 M43 16 L37 18" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="29" cy="19.5" r="1.4" fill="#1d1d1b"/><circle cx="39" cy="19.5" r="1.4" fill="#1d1d1b"/>' +
    '<path d="M28 26 Q34 29 40 26 L38.6 29.6 L35.8 27.4 L32.8 29.8 L30.4 27.2 L28.8 29.4 Z" fill="#ffffff"/>' +
    "</g></svg>";

  var SHISHI_SVG =
    '<svg viewBox="0 0 88 58" role="img" aria-label="獅子舞">' +
    '<g class="char-bob">' +
    '<path d="M8 20 Q4 12 10 9" stroke="#2e7d46" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M8 22 Q38 11 58 21 L58 45 Q47 39 38 46 Q29 40 20 46 Q11 40 6 45 Z" fill="#2e7d46"/>' +
    '<circle cx="20" cy="28" r="2.4" fill="#f5efe0"/><circle cx="33" cy="24" r="2.4" fill="#f5efe0"/><circle cx="45" cy="29" r="2.4" fill="#f5efe0"/><circle cx="26" cy="36" r="2.4" fill="#f5efe0"/><circle cx="42" cy="37" r="2.4" fill="#f5efe0"/>' +
    '<circle cx="68" cy="23" r="14.5" fill="#f5efe0" stroke="#d8c9a3" stroke-width="1.4"/>' +
    '<path d="M64 4 L68 10 L72 4 L70 12 L66 12 Z" fill="#c9a227"/>' +
    '<circle cx="68" cy="24" r="10.5" fill="#c1272d"/>' +
    '<circle cx="64" cy="21" r="2.6" fill="#ffffff"/><circle cx="72" cy="21" r="2.6" fill="#ffffff"/>' +
    '<circle cx="64" cy="21.4" r="1.3" fill="#1d1d1b"/><circle cx="72" cy="21.4" r="1.3" fill="#1d1d1b"/>' +
    '<circle cx="66" cy="26.5" r="1.2" fill="#f2d06b"/><circle cx="70.5" cy="26.5" r="1.2" fill="#f2d06b"/>' +
    '<g class="shishi-jaw"><path d="M59.5 31 Q68 38 76.5 31 L76.5 36.5 Q68 41 59.5 36.5 Z" fill="#ffffff" stroke="#d8c9a3" stroke-width="1"/></g>' +
    "</g></svg>";

  var RUNNERS = {
    shiwasu: {
      svg: MONK_SVG, label: "走る坊さん",
      phrases: ["師走や〜！", "年賀状まだや…", "買い忘れあるわ！", "走らな間に合わん！"],
      tap: "わっ、急ぐわ！", duration: 7600, followerChance: 0.35, followerPhrase: "待って〜！"
    },
    sheep: {
      svg: SHEEP_SVG, label: "ひつじ",
      phrases: ["メェ〜", "メェ〜♪"],
      tap: "メェッ！？", duration: 11500, followerChance: 0.4, grazeChance: 0.55
    },
    setsubun: {
      svg: ONI_SVG, label: "豆から逃げる鬼",
      phrases: ["豆はやめて〜！", "いたた、豆や！"],
      tap: "わわわっ！", duration: 7200, beans: true
    },
    newyear: {
      svg: SHISHI_SVG, label: "獅子舞",
      phrases: ["ことしもよろしく〜", "パクパク…"],
      tap: "パクッ！", duration: 10200
    }
  };

  var runnerCfg = RUNNERS[season] || null;
  var spawnTimer = null;
  var currentAnim = null;
  var currentLayer = null;

  function setBubble(btn, text, show) {
    var b = btn.querySelector(".season-bubble");
    if (!b) return;
    if (text) b.textContent = text;
    if (show) b.classList.add("show"); else b.classList.remove("show");
  }

  function makeRunner(cfg, isFollower, phrase) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "season-runner" + (isFollower ? " is-follower" : "");
    btn.setAttribute("aria-label", cfg.label + "（タップで反応します）");
    btn.innerHTML = '<span class="season-bubble" aria-hidden="true"></span><span class="runner-art">' + cfg.svg + "</span>";
    if (phrase) setBubble(btn, phrase, true);
    btn.addEventListener("click", function () {
      btn.classList.remove("is-hopping");
      void btn.offsetWidth;
      btn.classList.add("is-hopping");
      setBubble(btn, cfg.tap, true);
      if (currentAnim) {
        var rate = (currentAnim.playbackRate || 1) + 0.8;
        currentAnim.playbackRate = Math.min(rate, 2.4);
      }
    });
    return btn;
  }

  function spawnRun() {
    spawnTimer = null;
    if (!runnerCfg || document.hidden || currentLayer) { scheduleNext(6000); return; }
    var cfg = runnerCfg;
    var layer = document.createElement("div");
    layer.className = "season-run-layer";
    layer.setAttribute("aria-hidden", "false");
    var group = document.createElement("div");
    group.className = "season-run-group";

    if (cfg.beans) {
      for (var bi = 0; bi < 3; bi++) {
        var bean = document.createElement("span");
        bean.className = "season-bean";
        bean.style.animationDelay = (bi * 0.09) + "s";
        bean.setAttribute("aria-hidden", "true");
        group.appendChild(bean);
      }
    }
    var hasFollower = Math.random() < (cfg.followerChance || 0);
    if (hasFollower) {
      var fol = makeRunner(cfg, true, cfg.followerPhrase && Math.random() < 0.7 ? cfg.followerPhrase : null);
      group.appendChild(fol);
      if (season === "sheep" && Math.random() < 0.6) {
        group.appendChild(makeRunner(cfg, true, null));
      }
    }
    var phrase = Math.random() < 0.85 ? cfg.phrases[Math.floor(Math.random() * cfg.phrases.length)] : null;
    var main = makeRunner(cfg, false, phrase);
    group.appendChild(main);
    layer.appendChild(group);
    document.body.appendChild(layer);
    currentLayer = layer;

    var endX = window.innerWidth + 60;
    var graze = season === "sheep" && Math.random() < (cfg.grazeChance || 0);
    var frames;
    if (graze) {
      var mid = Math.round(window.innerWidth * 0.45);
      frames = [
        { transform: "translateX(-190px)", offset: 0 },
        { transform: "translateX(" + mid + "px)", offset: 0.42 },
        { transform: "translateX(" + mid + "px)", offset: 0.6 },
        { transform: "translateX(" + endX + "px)", offset: 1 }
      ];
      window.setTimeout(function () {
        main.classList.add("is-grazing");
        setBubble(main, "モグモグ…メェ〜", true);
      }, cfg.duration * 0.42);
      window.setTimeout(function () {
        main.classList.remove("is-grazing");
      }, cfg.duration * 0.6);
    } else {
      frames = [
        { transform: "translateX(-190px)" },
        { transform: "translateX(" + endX + "px)" }
      ];
    }
    var anim = group.animate(frames, { duration: cfg.duration, easing: "linear", fill: "forwards" });
    currentAnim = anim;
    var done = function () {
      if (currentLayer === layer) { currentLayer = null; currentAnim = null; }
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      scheduleNext(0);
    };
    if (anim.finished && anim.finished.then) anim.finished.then(done, done);
    else anim.onfinish = done;
  }

  function scheduleNext(firstDelay) {
    if (!runnerCfg || reduced) return;
    if (spawnTimer !== null) return;
    var delay = firstDelay ? 4500 + Math.random() * 3500 : 18000 + Math.random() * 16000;
    spawnTimer = window.setTimeout(spawnRun, delay);
  }

  if (runnerCfg && !reduced) scheduleNext(true);

  /* ---------- サンタとトナカイの飛行（クリスマス期間のみ） ---------- */
  var SANTA_SVG =
    '<svg viewBox="0 0 170 64" role="img" aria-label="空を飛ぶサンタとトナカイ">' +
    '<g class="fly-bob">' +
    '<path class="fly-star" d="M14 8 l1.8 3.8 3.8 1.8 -3.8 1.8 -1.8 3.8 -1.8 -3.8 -3.8 -1.8 3.8 -1.8 Z" fill="#f2d06b"/>' +
    '<path class="fly-star" d="M96 4 l1.4 2.9 2.9 1.4 -2.9 1.4 -1.4 2.9 -1.4 -2.9 -2.9 -1.4 2.9 -1.4 Z" fill="#f2d06b"/>' +
    /* そりとサンタ（後方） */
    '<ellipse cx="22" cy="26" rx="8" ry="10" fill="#7a5a2e"/>' +
    '<path d="M14 17 Q22 12 30 17" stroke="#5d7a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M6 55 Q32 62 64 54" stroke="#c9a227" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M12 50 L16 58 M56 50 L54 58" stroke="#c9a227" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M10 33 L60 33 L53 51 Q32 56 17 49 Z" fill="#c1272d"/>' +
    '<path d="M10 33 L60 33" stroke="#f2d06b" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M40 32 L40 20 Q40 15 45 15 L47 15 Q52 15 52 20 L52 32 Z" fill="#c1272d"/>' +
    '<path d="M40 27 L52 27" stroke="#ffffff" stroke-width="3.4"/>' +
    '<path d="M50 17 L58 8" stroke="#c1272d" stroke-width="4.4" stroke-linecap="round" fill="none"/>' +
    '<circle cx="59" cy="7" r="2.4" fill="#f3c69c"/>' +
    '<circle cx="42" cy="10" r="7" fill="#f3c69c"/>' +
    '<path d="M35.5 12.5 Q42 21 48.5 12.5 Q48 20.5 42 21.5 Q36 20.5 35.5 12.5 Z" fill="#ffffff"/>' +
    '<path d="M35 8.5 Q42 1.5 50 6.5 L51 9.5 Q42 5.5 36 10.5 Z" fill="#c1272d"/>' +
    '<rect x="34.5" y="8.6" width="15" height="3.4" rx="1.7" fill="#ffffff"/>' +
    '<circle cx="51.5" cy="5.5" r="2.6" fill="#ffffff"/>' +
    '<circle cx="39.8" cy="9.6" r="1" fill="#333"/><circle cx="44.6" cy="9.6" r="1" fill="#333"/>' +
    /* ハーネス */
    '<path d="M58 35 Q92 31 116 27" stroke="#6b4423" stroke-width="1.8" fill="none"/>' +
    /* トナカイ（前方） */
    '<path d="M138 36 L152 45 M145 34 L159 39" stroke="#8a5a33" stroke-width="3.4" stroke-linecap="round" fill="none"/>' +
    '<path d="M112 37 L101 47 M118 39 L110 50" stroke="#8a5a33" stroke-width="3.4" stroke-linecap="round" fill="none"/>' +
    '<path d="M108 26 Q104 20 109 17" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="128" cy="29" rx="17" ry="10" fill="#8a5a33"/>' +
    '<path d="M138 22 L146 14" stroke="#8a5a33" stroke-width="6.5" stroke-linecap="round"/>' +
    '<path d="M141 21 L152 24 L149 30 L140 27 Z" fill="#c1272d"/>' +
    '<circle cx="146" cy="28.5" r="2.2" fill="#f2d06b"/>' +
    '<path d="M147 12 Q143 3 137 2 M147 12 Q149 2 155 0.5 M149 13 Q154 6 159 6" stroke="#6b4423" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="153" cy="17" rx="8" ry="5.6" fill="#8a5a33" transform="rotate(-18 153 17)"/>' +
    '<ellipse cx="147" cy="12.5" rx="3.4" ry="2" fill="#8a5a33" transform="rotate(-30 147 12.5)"/>' +
    '<circle cx="151" cy="15.5" r="1.3" fill="#1d1d1b"/>' +
    '<circle cx="160.5" cy="19.5" r="2.7" fill="#e0342f"/>' +
    "</g></svg>";

  /* クリスマス期間中、約3分に1回だけ画面の上の方を左から右へ横切って飛ぶ。
     ページを開いてすぐ（数秒以内）に1回飛び、以降は約3分間隔。
     飛行経路は、サイト名などヘッダーの文字に被って読めなくならないよう、文字より上の帯に置く
     （飛行のたびにヘッダーの位置を測り、レイヤーをその上側へ合わせる）。
     飛んでいる間、ソリから小さなプレゼントを数個だけ落とす（下の方でフェードして消える）。
     レイヤー全体がクリック透過。動きを減らす設定のときは飛ばさない。 */
  var flyAnim = null;
  if (season === "xmas" && !reduced) {
    var flyLayer = document.createElement("div");
    flyLayer.className = "season-fly-layer";
    flyLayer.setAttribute("aria-hidden", "true");
    var flyGroup = document.createElement("div");
    flyGroup.className = "season-fly-group";
    flyGroup.style.opacity = "0";
    flyGroup.innerHTML = SANTA_SVG;
    flyLayer.appendChild(flyGroup);
    document.body.appendChild(flyLayer);

    var PRESENT_COLORS = ["#c1272d", "#2e7d46", "#2456a6", "#b8860b"];
    var presentCount = 0;
    var presentTimer = null;
    var flightTimer = null;

    function dropPresent() {
      if (!flyAnim || document.hidden || presentCount >= 4) return;
      var lr = flyLayer.getBoundingClientRect();
      var gr = flyGroup.getBoundingClientRect();
      if (gr.width === 0 || gr.right < 30 || gr.left > window.innerWidth - 30) return;
      presentCount++;
      var c = PRESENT_COLORS[presentCount % PRESENT_COLORS.length];
      var p = document.createElement("span");
      p.className = "season-present";
      p.innerHTML =
        '<svg viewBox="0 0 20 20" aria-hidden="true">' +
        '<rect x="2.5" y="8" width="15" height="10" rx="1.4" fill="' + c + '"/>' +
        '<rect x="1.5" y="4.6" width="17" height="4" rx="1.4" fill="' + c + '"/>' +
        '<rect x="8.6" y="4.6" width="2.8" height="13.4" fill="#f2d06b"/>' +
        '<path d="M10 4.6 C6.5 1 3.4 2.6 4.6 4.6 C5.4 5.9 8.4 5.4 10 4.6 C11.6 5.4 14.6 5.9 15.4 4.6 C16.6 2.6 13.5 1 10 4.6 Z" fill="#f2d06b"/>' +
        "</svg>";
      /* ソリ（SVGの左寄り）の真下あたりから落とす */
      p.style.left = (gr.left - lr.left + gr.width * 0.16) + "px";
      p.style.top = (gr.bottom - lr.top - 4) + "px";
      flyLayer.appendChild(p);
      var fall = Math.round(window.innerHeight * 0.52);
      var drift = Math.round((Math.random() - 0.5) * 26);
      var spin = (Math.random() < 0.5 ? -1 : 1) * Math.round(24 + Math.random() * 30);
      var anim = p.animate([
        { transform: "translate(0px, 0px) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + Math.round(drift * 0.6) + "px, " + Math.round(fall * 0.7) + "px) rotate(" + Math.round(spin * 0.7) + "deg)", opacity: 1, offset: 0.72 },
        { transform: "translate(" + drift + "px, " + fall + "px) rotate(" + spin + "deg)", opacity: 0 }
      ], { duration: 2300 + Math.random() * 500, easing: "cubic-bezier(.45,.05,.75,.6)", fill: "forwards" });
      var cleanup = function () { if (p.parentNode) p.parentNode.removeChild(p); };
      if (anim.finished && anim.finished.then) anim.finished.then(cleanup, cleanup);
      else anim.onfinish = cleanup;
    }

    function scheduleFlight(delay) {
      if (flightTimer !== null) return;
      flightTimer = window.setTimeout(function () {
        flightTimer = null;
        flySanta();
      }, delay);
    }

    function flySanta() {
      if (flyAnim) return;
      if (document.hidden) { scheduleFlight(15000); return; }
      presentCount = 0;
      flyGroup.style.opacity = "1";
      /* サイト名などヘッダーの文字に被らないよう、飛行前にレイヤーを文字より上の帯へ置く。
         ヘッダーが画面内にあるときは、その上端より上（サンタの高さ＋余白ぶん上）に合わせ、
         ヘッダーが画面外のときは画面最上部の帯を飛ぶ。横切る一瞬の重なりも最小限にする。 */
      var flyH = flyGroup.offsetHeight || 64;
      var flyTop = 4;
      var hdr = document.querySelector(".site-header");
      if (hdr) {
        var hr = hdr.getBoundingClientRect();
        if (hr.bottom > 0 && hr.top < window.innerHeight) {
          flyTop = Math.max(2, Math.round(hr.top - flyH - 6));
        }
      }
      flyLayer.style.top = flyTop + "px";
      var endX = window.innerWidth + 80;
      var frames = [
        { transform: "translate(-230px, 0px)" },
        { transform: "translate(" + Math.round(endX * 0.25) + "px, -7px)", offset: 0.25 },
        { transform: "translate(" + Math.round(endX * 0.5) + "px, 2px)", offset: 0.5 },
        { transform: "translate(" + Math.round(endX * 0.75) + "px, -6px)", offset: 0.75 },
        { transform: "translate(" + endX + "px, 0px)" }
      ];
      var anim = flyGroup.animate(frames, { duration: 9500, easing: "linear", fill: "forwards" });
      flyAnim = anim;
      presentTimer = window.setInterval(dropPresent, 1700);
      var done = function () {
        if (presentTimer !== null) { window.clearInterval(presentTimer); presentTimer = null; }
        if (flyAnim === anim) flyAnim = null;
        flyGroup.style.opacity = "0";
        scheduleFlight(168000 + Math.random() * 24000);
      };
      if (anim.finished && anim.finished.then) anim.finished.then(done, done);
      else anim.onfinish = done;
    }

    /* 開いてすぐ1回目（1〜2.5秒後） */
    scheduleFlight(1000 + Math.random() * 1500);
  }

  /* ---------- 雪だるま（雪の期間：クリスマス＋2月の雪） ---------- */
  if (season === "xmas" || season === "snow") {
    var SNOWMAN_SVG =
      '<svg viewBox="0 0 60 74" aria-hidden="true">' +
      '<ellipse cx="30" cy="69" rx="16" ry="3.4" fill="rgba(90,120,150,0.25)"/>' +
      '<path d="M19 37 L7 30" stroke="#7a4a21" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<g class="snowman-arm"><path d="M41 35 L52 23 M52 23 L49 18 M52 23 L57 20" stroke="#7a4a21" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>' +
      '<ellipse cx="30" cy="59" rx="16.5" ry="11.5" fill="#ffffff" stroke="#cfdde8" stroke-width="1.2"/>' +
      '<circle cx="30" cy="39" r="11.5" fill="#ffffff" stroke="#cfdde8" stroke-width="1.2"/>' +
      '<circle cx="30" cy="35" r="1.4" fill="#333"/><circle cx="30" cy="42" r="1.4" fill="#333"/>' +
      '<path d="M19.5 27.5 Q30 32.5 40.5 27.5 L40.5 31.5 Q30 36 19.5 31.5 Z" fill="#c1272d"/>' +
      '<path d="M38 30.5 L43 42 L36.5 43.5 L35 31.5 Z" fill="#c1272d"/>' +
      '<circle cx="30" cy="19" r="9.5" fill="#ffffff" stroke="#cfdde8" stroke-width="1.2"/>' +
      '<circle cx="26.6" cy="17.6" r="1.3" fill="#333"/><circle cx="33.4" cy="17.6" r="1.3" fill="#333"/>' +
      '<path d="M29.6 20.4 L40 22.8 L29.6 23.8 Z" fill="#e07b28"/>' +
      '<circle cx="26.8" cy="23.6" r="0.9" fill="#333"/><circle cx="30" cy="24.6" r="0.9" fill="#333"/><circle cx="33.2" cy="23.6" r="0.9" fill="#333"/>' +
      '<ellipse cx="30" cy="11.6" rx="9.5" ry="2.4" fill="#333333"/>' +
      '<rect x="24" y="2.5" width="12" height="9.5" rx="1.6" fill="#333333"/>' +
      '<rect x="24" y="9" width="12" height="3" fill="#c1272d"/>' +
      "</svg>";
    var snowman = document.createElement("div");
    snowman.className = "season-snowman";
    snowman.setAttribute("aria-hidden", "true");
    snowman.innerHTML = SNOWMAN_SVG;
    document.body.appendChild(snowman);
  }

  /* ---------- タブの表示・非表示で止める／再開する ---------- */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (stopCanvas) stopCanvas();
      if (currentAnim) currentAnim.pause();
      if (flyAnim) flyAnim.pause();
    } else {
      if (startCanvas) startCanvas();
      if (currentAnim) currentAnim.play();
      if (flyAnim) flyAnim.play();
    }
  });
})();
