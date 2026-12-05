/* 季節演出：端末の日付で自動で切り替わる期間限定の演出。
   〜12/9 紅葉（赤・橙・黄のモミジの葉が舞う。雪と一緒に）／12/10〜25 クリスマス（雪＋装飾＋約3分に1回、サイト名などヘッダーの文字より上の帯を横切って飛ぶサンタとトナカイ。ソリから小さなプレゼントも落とす。ヘッダーに小さなクリスマスツリー、ヘッダー下にイルミネーション）／
   12/26〜31 坊さんが走る師走／12/31 トップページに年越しカウントダウン（サーバー時刻で補正）／1/1〜7 正月仕様（門松・しめ縄・鏡餅＋獅子舞。坊さんと雪は出さない）／
   1/1〜3 トップページに「あけましておめでとうございます」＋紙吹雪／1/8〜15 通常表示／1/16〜31 干支の羊が走る／2/1〜3 節分（豆から逃げる鬼）／2/4〜2月末 雪／3/1〜31 桜の花びら。
   紅葉は12/9までで終了し、12/10以降は舞わない（師走も含む）。
   雪の期間（クリスマスと2月の雪）は画面の隅に小さな雪だるまも置く。
   期間外は何も表示しない。演出は軽量に保ち、雪・花びら・紅葉・サンタ・雪だるまはクリック透過、
   アニメーションはタブが非表示のとき止める。 */
(function () {
  "use strict";

  var now = new Date();
  var month = now.getMonth() + 1;
  var day = now.getDate();
  var season = null;
  if (month === 12 && day <= 25) season = "xmas";
  else if (month === 12) season = "shiwasu";
  else if (month === 1 && day <= 7) season = "newyear";
  else if (month === 1 && day >= 16) season = "sheep";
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
    newyear: "🎍 お正月仕様（1/7まで）",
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
    if (season === "xmas" && day >= 10) pill.textContent = "🎄 クリスマス仕様（12/25まで）";
    var sns = headerInner.querySelector(".site-sns");
    if (sns) headerInner.insertBefore(pill, sns);
    else headerInner.appendChild(pill);
  }

  /* ---------- 雪・桜・紅葉のキャンバス ---------- */
  /* 12月中は紅葉も舞う：クリスマス期間は雪と一緒に、師走は紅葉だけ。
     雪と紅葉が同時に出るときは、どちらも量を控えめにして画面がうるさくならないようにする。 */
  var momijiSeason = month === 12 && day <= 9;
  var canvasType = season === "xmas" || season === "snow" ? "snow" : season === "sakura" ? "sakura" : season === "shiwasu" && momijiSeason ? "momiji" : null;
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

    var MOMIJI_COLORS = [
      { fill: "rgba(214,69,38,", stroke: "rgba(160,44,22,0.40)" },
      { fill: "rgba(226,116,32,", stroke: "rgba(172,82,18,0.40)" },
      { fill: "rgba(228,166,34,", stroke: "rgba(178,128,20,0.40)" }
    ];

    function makeMomiji() {
      var c = MOMIJI_COLORS[Math.floor(Math.random() * MOMIJI_COLORS.length)];
      return {
        kind: "momiji",
        x: Math.random() * W, y: Math.random() * H,
        r: 6 + Math.random() * 6,
        vy: 0.45 + Math.random() * 0.6,
        sway: 18 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
        speed: 0.005 + Math.random() * 0.009,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.03,
        o: 0.6 + Math.random() * 0.35,
        fill: c.fill, stroke: c.stroke
      };
    }

    function makeParts() {
      parts = [];
      var i, n;
      if (canvasType === "snow") {
        if (momijiSeason) {
          /* 紅葉と併用のときは雪を控えめに */
          n = Math.min(52, Math.max(26, Math.floor(W / 26)));
        } else {
          n = Math.min(80, Math.max(34, Math.floor(W / 18)));
        }
        for (i = 0; i < n; i++) {
          parts.push({
            kind: "snow",
            x: Math.random() * W, y: Math.random() * H,
            r: 1 + Math.random() * 2.3,
            vy: 0.35 + Math.random() * 0.75,
            sway: 10 + Math.random() * 22,
            phase: Math.random() * Math.PI * 2,
            speed: 0.004 + Math.random() * 0.008,
            o: 0.35 + Math.random() * 0.55
          });
        }
        if (momijiSeason) {
          n = Math.min(15, Math.max(9, Math.floor(W / 115)));
          for (i = 0; i < n; i++) parts.push(makeMomiji());
        }
      } else if (canvasType === "momiji") {
        n = Math.min(18, Math.max(10, Math.floor(W / 95)));
        for (i = 0; i < n; i++) parts.push(makeMomiji());
      } else {
        n = Math.min(36, Math.max(18, Math.floor(W / 40)));
        for (i = 0; i < n; i++) {
          parts.push({
            kind: "sakura",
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

    /* モミジの葉：中心から7方向に裂けた星型の輪郭＋葉柄で、それらしく見せる */
    var MOMIJI_TIPS = [-172, -152, -124, -90, -56, -28, -8];
    function drawMomiji(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      var s = p.r, i, a;
      ctx.beginPath();
      for (i = 0; i < MOMIJI_TIPS.length; i++) {
        a = MOMIJI_TIPS[i] * Math.PI / 180;
        if (i === 0) ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s);
        else ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
        if (i < MOMIJI_TIPS.length - 1) {
          var ma = (MOMIJI_TIPS[i] + MOMIJI_TIPS[i + 1]) / 2 * Math.PI / 180;
          ctx.lineTo(Math.cos(ma) * s * 0.42, Math.sin(ma) * s * 0.42);
        }
      }
      ctx.closePath();
      ctx.fillStyle = p.fill + p.o + ")";
      ctx.fill();
      ctx.strokeStyle = p.stroke;
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, s * 0.2);
      ctx.lineTo(0, s * 1.2);
      ctx.strokeStyle = "rgba(140,90,40,0.55)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    function drawPart(p) {
      if (p.kind === "sakura") drawPetal(p);
      else if (p.kind === "momiji") drawMomiji(p);
      else drawSnow(p);
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.phase += p.speed * 16;
        p.y += p.vy;
        var x = p.x + Math.sin(p.phase) * p.sway * 0.35;
        if (p.kind === "sakura" || p.kind === "momiji") p.rot += p.vr;
        var keep = p.x; p.x = x; drawPart(p); p.x = keep;
        if (p.y > H + 16) {
          p.y = -16;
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
      /* 動きを減らす設定のときは、静止した雪・花びら・紅葉を1回だけ描く */
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) drawPart(parts[i]);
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
    xmas: {
      /* クリスマス期間も、師走の坊さんが時々だけ横切る（サンタが主役なので間隔は長め＝rare） */
      svg: MONK_SVG, label: "走る坊さん",
      phrases: ["師走や〜！", "年賀状まだや…", "買い忘れあるわ！", "走らな間に合わん！"],
      tap: "わっ、急ぐわ！", duration: 7600, followerChance: 0.3, followerPhrase: "待って〜！",
      rare: true
    },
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
    var delay;
    if (runnerCfg.rare) {
      /* たまにしか出ないキャラ（クリスマス期間の坊さん）は間隔を長めに取る */
      delay = firstDelay ? 16000 + Math.random() * 14000 : 42000 + Math.random() * 33000;
    } else {
      delay = firstDelay ? 4500 + Math.random() * 3500 : 18000 + Math.random() * 16000;
    }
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

  /* ---------- クリスマスツリー＋イルミネーション（12/10〜12/25） ---------- */
  if (season === "xmas" && day >= 10) {
    var TREE_SVG =
      '<svg viewBox="0 0 40 48" aria-hidden="true">' +
      '<path d="M20 1l1.8 3.8 4.2.5-3.1 2.9.8 4.1L20 10.2l-3.7 2.1.8-4.1-3.1-2.9 4.2-.5z" fill="#f2c230"/>' +
      '<path d="M20 8 L29 20 H11 Z" fill="#2e7d46"/>' +
      '<path d="M20 16 L32 30 H8 Z" fill="#27803f"/>' +
      '<path d="M20 25 L34 40 H6 Z" fill="#1e7d46"/>' +
      '<circle cx="16" cy="24" r="1.7" fill="#e2574c"/><circle cx="24" cy="27" r="1.7" fill="#f2c230"/>' +
      '<circle cx="20" cy="33" r="1.7" fill="#4a86c5"/><circle cx="14" cy="35" r="1.7" fill="#e88bb0"/><circle cx="27" cy="36" r="1.7" fill="#e2574c"/>' +
      '<rect x="17.5" y="40" width="5" height="5" fill="#7a4a21"/>' +
      "</svg>";
    if (headerInner) {
      var tree = document.createElement("span");
      tree.className = "season-tree";
      tree.setAttribute("aria-hidden", "true");
      tree.innerHTML = TREE_SVG;
      headerInner.appendChild(tree);
    }
    var headerEl = document.querySelector(".site-header");
    if (headerEl && headerEl.parentNode) {
      var lights = document.createElement("div");
      lights.className = "season-lights";
      lights.setAttribute("aria-hidden", "true");
      var LCOLORS = ["#e2574c", "#f2c230", "#3fae5a", "#4a86c5", "#e88bb0"];
      var lhtml = "";
      for (var li = 0; li < 36; li++) {
        lhtml += '<span class="season-light" style="background:' + LCOLORS[li % LCOLORS.length] + (li % 2 ? ";margin-top:7px" : "") + '"></span>';
      }
      lights.innerHTML = lhtml;
      headerEl.parentNode.insertBefore(lights, headerEl.nextSibling);
    }
  }

  /* ---------- 正月仕様の装飾（1/1〜1/7：門松・しめ縄・鏡餅。坊さん・雪は出さない） ---------- */
  if (season === "newyear") {
    var KADOMATSU_SVG =
      '<svg viewBox="0 0 44 52" aria-hidden="true">' +
      '<path d="M20.5 15 L10 5 M20.5 15 L20.5 3 M20.5 15 L31 5" stroke="#1e7d46" stroke-width="2.2" stroke-linecap="round" fill="none"/>' +
      '<path d="M8 24 L13 21 V47 H8 Z" fill="#43a047"/>' +
      '<path d="M18 18 L23 15 V47 H18 Z" fill="#2e7d32"/>' +
      '<path d="M28 24 L33 21 V47 H28 Z" fill="#43a047"/>' +
      '<path d="M8 34 H13 M18 32 H23 M28 34 H33" stroke="#1b5e20" stroke-width="1.6"/>' +
      '<circle cx="6" cy="12" r="2.6" fill="#e88bb0"/><circle cx="38" cy="10" r="2.6" fill="#e88bb0"/><circle cx="35" cy="17" r="2" fill="#f2a7bc"/>' +
      '<rect x="5" y="44" width="31" height="4" rx="2" fill="#c1272d"/>' +
      "</svg>";
    if (headerInner) {
      var kado = document.createElement("span");
      kado.className = "season-kadomatsu";
      kado.setAttribute("aria-hidden", "true");
      kado.innerHTML = KADOMATSU_SVG;
      headerInner.appendChild(kado);
    }
    var headerEl2 = document.querySelector(".site-header");
    if (headerEl2 && headerEl2.parentNode) {
      var nawa = document.createElement("div");
      nawa.className = "season-shimenawa";
      nawa.setAttribute("aria-hidden", "true");
      nawa.innerHTML =
        '<svg viewBox="0 0 340 36" aria-hidden="true">' +
        '<path d="M6 10 Q170 26 334 10" stroke="#c9a86a" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M6 10 Q170 26 334 10" stroke="#a8823f" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="5 7"/>' +
        '<path d="M96 15 l5 6 -4 3 5 6" stroke="#ffffff" stroke-width="3" fill="none" stroke-linejoin="round"/>' +
        '<path d="M236 15 l5 6 -4 3 5 6" stroke="#ffffff" stroke-width="3" fill="none" stroke-linejoin="round"/>' +
        '<circle cx="170" cy="8" r="7" fill="#f28c28"/>' +
        '<path d="M170 2 Q174 -3 179 -2 Q175 3 170 2" fill="#2e7d46"/>' +
        "</svg>";
      headerEl2.parentNode.insertBefore(nawa, headerEl2.nextSibling);
    }
    var KAGAMI_SVG =
      '<svg viewBox="0 0 60 56" aria-hidden="true">' +
      '<ellipse cx="30" cy="50" rx="20" ry="4" fill="#8a4a2b"/>' +
      '<ellipse cx="30" cy="42" rx="17" ry="9" fill="#ffffff" stroke="#e3d9c8" stroke-width="1.2"/>' +
      '<ellipse cx="30" cy="30" rx="12" ry="7.5" fill="#ffffff" stroke="#e3d9c8" stroke-width="1.2"/>' +
      '<circle cx="30" cy="19" r="6" fill="#f28c28"/>' +
      '<path d="M30 13 Q33 8 38 9 Q34 13 30 13" fill="#2e7d46"/>' +
      "</svg>";
    var kagami = document.createElement("div");
    kagami.className = "season-kagami";
    kagami.setAttribute("aria-hidden", "true");
    kagami.innerHTML = KAGAMI_SVG;
    document.body.appendChild(kagami);
  }

  /* ---------- 年越しカウントダウン（12/31）＋あけおめ（1/1〜1/3）：トップページのみ ---------- */
  var isTopPage = !!document.querySelector(".hub-strip");
  var nyMode = (month === 12 && day === 31) ? "countdown" : (month === 1 && day <= 3) ? "akeome" : null;
  if (isTopPage && nyMode) {
    var mainEl = document.querySelector("main");
    if (mainEl) {
      var ny = document.createElement("section");
      ny.className = "ny-banner";
      ny.setAttribute("aria-label", "年越しカウントダウン");
      ny.innerHTML =
        '<img class="ny-guru" src="assets/gururin-base.webp" alt="" width="84" height="87" />' +
        '<div class="ny-body">' +
        '<p class="ny-title" id="ny-title"></p>' +
        '<p class="ny-time" id="ny-time"></p>' +
        '<p class="ny-sub" id="ny-sub"></p>' +
        "</div>";
      mainEl.insertBefore(ny, mainEl.firstChild);
      var nyTitle = document.getElementById("ny-title");
      var nyTime = document.getElementById("ny-time");
      var nySub = document.getElementById("ny-sub");
      var nyTarget = new Date(2027, 0, 1, 0, 0, 0).getTime();
      var nyOffset = 0;
      var confettiDone = false;
      function pad2(n) { return (n < 10 ? "0" : "") + n; }
      function fireConfetti() {
        if (reduced || confettiDone) return;
        confettiDone = true;
        var cv = document.createElement("canvas");
        cv.className = "ny-confetti";
        cv.setAttribute("aria-hidden", "true");
        document.body.appendChild(cv);
        var cx2 = cv.getContext("2d");
        cv.width = window.innerWidth;
        cv.height = window.innerHeight;
        var CCOLORS = ["#c1272d", "#f2c230", "#2e7d46", "#ffffff", "#e88bb0"];
        var ps = [];
        for (var ci = 0; ci < 140; ci++) {
          ps.push({
            x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.4,
            w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
            vy: 1.6 + Math.random() * 2.4, vx: (Math.random() - 0.5) * 1.2,
            rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2,
            c: CCOLORS[ci % CCOLORS.length]
          });
        }
        var cStart = null;
        function cFrame(ts) {
          if (!cStart) cStart = ts;
          var el = ts - cStart;
          cx2.clearRect(0, 0, cv.width, cv.height);
          for (var i = 0; i < ps.length; i++) {
            var pp = ps[i];
            pp.y += pp.vy;
            pp.x += pp.vx + Math.sin(el / 300 + i) * 0.6;
            pp.rot += pp.vr;
            cx2.save();
            cx2.translate(pp.x, pp.y);
            cx2.rotate(pp.rot);
            cx2.fillStyle = pp.c;
            cx2.fillRect(-pp.w / 2, -pp.h / 2, pp.w, pp.h);
            cx2.restore();
          }
          if (el < 5200) requestAnimationFrame(cFrame);
          else { cx2.clearRect(0, 0, cv.width, cv.height); if (cv.parentNode) cv.parentNode.removeChild(cv); }
        }
        requestAnimationFrame(cFrame);
      }
      function nyRender() {
        var remain = nyTarget - (Date.now() + nyOffset);
        if (remain > 0) {
          nyTitle.textContent = "2027年まで、あと";
          var s = Math.floor(remain / 1000);
          nyTime.textContent = Math.floor(s / 3600) + ":" + pad2(Math.floor((s % 3600) / 60)) + ":" + pad2(s % 60);
          nySub.textContent = "ぐるりんと一緒に、2027年の始まりを待ちましょう。";
        } else {
          nyTitle.textContent = "あけましておめでとうございます";
          nyTime.textContent = "2027年";
          nySub.textContent = "2027年が始まりました。今年は、大阪の未来を決める住民投票の年です。";
          fireConfetti();
        }
      }
      nyRender();
      window.setInterval(nyRender, 250);
      /* サーバー（GitHub Pages）の応答時刻（Dateヘッダ）と照合して端末時計のズレを補正する。
         補正できない環境では端末時計のまま動く。 */
      try {
        var t0 = Date.now();
        fetch(location.href, { method: "HEAD", cache: "no-store" }).then(function (res) {
          var dh = res.headers.get("date");
          if (dh) {
            var t1 = Date.now();
            var serverMs = new Date(dh).getTime();
            if (!isNaN(serverMs)) { nyOffset = serverMs - (t0 + t1) / 2; nyRender(); }
          }
        }).catch(function () { /* 端末時計のまま */ });
      } catch (e) { /* 端末時計のまま */ }
    }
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
;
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
    if (document.querySelector('.page-share-sec')) return;
    var footer = document.querySelector('footer');
    if (!footer) return;
    var url = pageUrl();
    var text = ['📣「' + pageLabel() + '」｜大阪副首都構想 応援サイト（非公式）', url, HASHTAGS].join('\n');

    var sec = document.createElement('div');
    sec.className = 'page-share-sec';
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
;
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
    return '📣「' + t + '」｜大阪副首都構想 応援サイト（非公式）\n' + url + '\n' + HASHTAGS;
  }
  function copyText(text) {
    text = String(text == null ? '' : text).replace(/^\uFEFF/, '').replace(/^\s+/, '');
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
;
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
;
/* かくれぐるりん（隠れキャラ探し）v5.17／進捗表示の改善 v6.08／特典カード特別イラスト v6.18
   全16ページに1体ずつ隠れた当サイトのマスコット「ぐるりん」を見つける共通スクリプト。
   進捗は localStorage（gururinHunt.v1）に「ページキー → 1」で保存し、ページをまたいで保持する。
   季節演出（seasonal.js）とは独立に動作する。
   v6.08：全ページのフッター手前に進捗チップ（n/16＋チェックリストへのリンク）を共通描画し、
   ぐるりんの部屋には16ページ分のチェックリストを描画する。 */
(function () {
  'use strict';
  var TOTAL = 16;
  var KEY = 'gururinHunt.v1';

  /* 探しの対象16ページ（キー・表示名・ファイル名）。kaiken.html は対象外。 */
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
    { key: 'info', name: '公式情報・プロジェクト', file: 'info.html' },
    { key: 'numbers', name: '数字で見る大阪', file: 'numbers.html' },
    { key: 'kyotei', name: '協定書案の読み解き', file: 'kyotei.html' },
    { key: 'blog', name: 'ブログ', file: 'blog.html' }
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
        ? 'ぐるりん探し 全16体コンプリート！（チェックリスト）'
        : 'ぐるりん探し ' + n + '／16 体（チェックリスト）';
    }
  }

  /* ぐるりんの部屋専用：16ページ分のチェックリスト */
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
    ctx.fillText('隠れキャラ探し 全16体コンプリート！', 110, 285);
    ctx.font = '400 34px "Noto Sans JP", sans-serif';
    ctx.fillText('大阪の空から、いつも応援してるよ。', 110, 360);
    ctx.fillText('大阪副首都構想 応援サイト（非公式）', 110, 420);
    ctx.font = '700 30px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#a8741a';
    ctx.fillText('★ コンプリート特典イラスト ★', 110, 480);
    ctx.font = '400 28px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#8a6a4a';
    ctx.fillText('当サイトのマスコット ぐるりん', 110, 560);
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
    msg.textContent = '隠れキャラ探し 全16体コンプリート！ 大阪の空から、いつも応援してるよ。';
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
        ? '全16体コンプリート！ すごい！ 特典の応援カードをいつでも見られるよ。'
        : 'いま ' + n + '／16 体見つけたよ。あと ' + (TOTAL - n) + ' 体、どこかに隠れてるはず。';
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
        if (window.__fukushutoConfetti) window.__fukushutoConfetti();
        showCard();
      } else {
        toast('見つけた！ ぐるりん ' + n + '／' + TOTAL + '（あと ' + (TOTAL - n) + ' 体）');
      }
    });
  });

  /* テスト用に純粋関数だけ公開（画面には影響しない） */
  window.__gururinHunt = { total: TOTAL, count: count };
})();
;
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
    base = src.slice(0, src.lastIndexOf('/') + 1);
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
      /* トップページ（index.html）だけは assets フォルダの外にあるため、サブページからは ../ で戻ります */
      var filePath = !fileBase ? null : (fileBase === 'index.html' ? (base ? '' : '../') + 'index.html' : base + fileBase);
      a.href = filePath ? (filePath + '#' + e.target) : ('#' + e.target);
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
          window.location.assign(filePath + '#' + e.target);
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
;
/* サイト内検索の索引データ（v8.38で index.html のインライン実装から分離）。
   全ページ共通ヘッダーの検索窓（site-search.js）が、入力開始時に遅延読み込みします。 */
window.SITE_SEARCH_PAGE_FILES = {"concept": "assets/concept.html", "media": "assets/media.html", "info": "assets/info.html", "change": "assets/concept.html", "jisseki": "assets/jisseki.html", "qa": "assets/qa.html", "qachat": "assets/qa.html", "kawaranai": "assets/kawaranai.html", "staff": "assets/qa.html", "glossary": "assets/qa.html", "vision": "assets/vision.html", "merits": "assets/vision.html", "generations": "assets/vision.html", "roadmap": "assets/concept.html", "renkei-mondai": "assets/taian.html", "chiiki-mondai": "assets/taian.html", "doshusei-mondai": "assets/taian.html", "koiki-mondai": "assets/taian.html", "taian": "assets/taian.html", "renkei-youten": "index.html", "history": "assets/concept.html", "news": "assets/info.html", "gov": "assets/info.html", "projects": "assets/info.html", "gif": "assets/gif.html", "manga": "assets/manga.html", "movie": "assets/video.html", "tool-videoring": "assets/tool.html", "myward": "assets/kawaranai.html", "tool": "assets/tool.html", "family": "assets/family.html", "official": "assets/info.html", "share": "assets/tool.html", "library": "assets/library.html", "myward-page": "assets/myward.html", "breakroom": "assets/breakroom.html", "tool-myth": "assets/taian.html", "tool-myth-other": "assets/taian.html", "other-claim-0": "assets/taian.html", "other-claim-1": "assets/taian.html", "other-claim-2": "assets/taian.html", "other-claim-3": "assets/taian.html", "numbers": "assets/numbers.html", "numbers-suido": "assets/numbers.html", "numbers-okane": "assets/numbers.html", "numbers-jumin": "assets/numbers.html", "numbers-expo": "assets/numbers.html", "numbers-yonku": "assets/numbers.html", "kyotei": "assets/kyotei.html", "kyotei-items": "assets/kyotei.html", "kyotei-flow": "assets/kyotei.html", "kyotei-links": "assets/kyotei.html", "blog": "assets/blog.html", "blog-1": "assets/blog.html", "blog-2": "assets/blog.html", "blog-3": "assets/blog.html", "blog-4": "assets/blog.html", "blog-5": "assets/blog.html", "blog-6": "assets/blog.html", "blog-7": "assets/blog.html", "blog-8": "assets/blog.html", "blog-9": "assets/blog.html", "blog-10": "assets/blog.html", "blog-11": "assets/blog.html", "blog-12": "assets/blog.html", "blog-13": "assets/blog.html", "blog-14": "assets/blog.html", "blog-15": "assets/blog.html", "blog-16": "assets/blog.html", "blog-17": "assets/blog.html", "blog-18": "assets/blog.html", "blog-19": "assets/blog.html", "blog-20": "assets/blog.html", "blog-21": "assets/blog.html", "blog-22": "assets/blog.html", "blog-23": "assets/blog.html", "blog-24": "assets/blog.html", "blog-25": "assets/blog.html", "blog-26": "assets/blog.html", "blog-27": "assets/blog.html", "blog-28": "assets/blog.html", "blog-29": "assets/blog.html", "blog-30": "assets/blog.html", "blog-31": "assets/blog.html", "blog-32": "assets/blog.html", "blog-33": "assets/blog.html"};
window.SITE_SEARCH_INDEX = [
{ label: '構想の中身（副首都構想とは・区割り・ロードマップ）', keys: '構想 中身 全体像 仕組み 流れ まとめて', target: 'concept'},
{ label: 'マンガ・動画・図解', keys: 'マンガ 動画 図解 作品 まとめて', target: 'media'},
{ label: '公式情報とリンク', keys: '公式情報 リンク 報道 公式発表 一次資料 まとめて', target: 'info'},
{ label: '何が変わる？（特別区・区割り・区役所）', keys: '特別区 区割り 区役所 変わる 淀川区 北区 中央区 天王寺区 窓口', target: 'change'},
{ label: '大阪の実績と課題（給食・万博・財政）', keys: '実績 課題 給食 無償化 万博 財政 地下鉄 民営化', target: 'jisseki'},
{ label: 'よくある質問と答え', keys: '質問 疑問 批判 反対 心配 デメリット', target: 'qa'},
{ label: 'チャットで質問（その場で自動回答）', keys: 'チャット 質問窓口 自動回答 聞く 尋ねる その場', target: 'qachat'},
{ label: '変わらないこと（窓口・住所・税金・サービス）', keys: '変わらない 安心 窓口 住所 引っ越し 税金 ごみ 図書館 学校 保育 消防 救急 投票所 サービス', target: 'kawaranai'},
{ label: '職員はどうなる？（行き先・給与）', keys: '職員 給与 クビ 解雇 リストラ 配置 行き先 人事 手当 経過措置', target: 'staff'},
{ label: '言葉の解説（用語集）', keys: '用語 意味 わからない 言葉 解説', target: 'glossary'},
{ label: '用語：住民投票', keys: '住民投票 投票 決める 一票', target: 'glossary'},
{ label: '用語：二重行政', keys: '二重行政 無駄 重なり 競い合い', target: 'glossary'},
{ label: '用語：協定書・法定協議会', keys: '協定書 法定協議会 協議会 設計図', target: 'glossary'},
{ label: '用語：地域自治区', keys: '地域自治区 区役所 残る 窓口', target: 'glossary'},
{ label: '用語：副首都', keys: '副首都 東京 バックアップ 首都機能', target: 'glossary'},
{ label: '用語：議員定数・公選区長', keys: '議員定数 定数 区長 選挙 公選', target: 'glossary'},
{ label: '用語：還元・一元化・設置日', keys: '還元 一元化 まとめる 設置日 スタート', target: 'glossary'},
{ label: '副首都のメリット、まるごと図解', keys: 'メリット いいこと 利点 国全体 大阪 関西 暮らし 将来 世代 図解 動画 ぐるりん 副首都になると どんないいこと', target: 'merits'},
{ label: '3つのビジョン', keys: 'ビジョン 将来 未来 姿', target: 'vision'},
{ label: '世代で見る恩恵', keys: '世代 子育て 高齢 若者 恩恵 見守り', target: 'generations'},
{ label: '実現への歩み（ロードマップ）', keys: '流れ スケジュール いつ ロードマップ 設置 議会', target: 'roadmap'},
{ label: '連携協約という『対案』について', keys: '連携協約 対案 十分 大阪市 残す 協約 首長 合意 指定 取り消し 取消し 二重行政 調整会議 弱いところ 問題点', target: 'renkei-mondai'},
{ label: '地域未来戦略という『対案』について', keys: '地域未来戦略 対案 経済成長 経済 発展 産業振興 国費 別枠予算 提言 どっち 上 基本的考え方 両立', target: 'chiiki-mondai'},
{ label: 'うそ？ほんと？判定所（対案の穴）', keys: '対案 穴 本当に大丈夫 連携協約 地域未来戦略 道州制 広域連合 まとめ 判定所 うそ ほんと 誤解バスター', target: 'taian'},
{ label: 'うそ？ほんと？判定所（主張から探す）', keys: 'うそ ほんと 判定所 誤解バスター 主張 反論 デマ 事実 確かめる', target: 'tool-myth'},
{ label: '道州制という『対案』について', keys: '道州制 州 本筋 関西州 分権 地方制度調査会 都道府県 廃止', target: 'doshusei-mondai'},
{ label: '広域連合・一部事務組合という『対案』について', keys: '広域連合 一部事務組合 共同処理 関西広域連合 組合 介護保険', target: 'koiki-mondai'},
{ label: '連携協約という『対案』について ― 要点', keys: '連携協約 対案 要点 まとめ 問題点 首長 合意 指定取消し 二重行政', target: 'renkei-youten'},
{ label: 'ヒストリー（都構想の歩み・過去2回の住民投票）', keys: 'ヒストリー 歴史 年表 歩み 過去 住民投票 2015 2020 否決 橋下 吉村 松井 なぜ 提唱 背景', target: 'history'},
{ label: '報道で見る大阪副首都構想', keys: '報道 ニュース 新聞 記事 日経 産経 時事', target: 'news'},
{ label: '公式情報（大阪府・大阪市）・協定書', keys: '公式 協定書 議事録 一次資料 府 市', target: 'gov'},
{ label: '大阪市内で進むプロジェクト', keys: 'プロジェクト なにわ筋線 森之宮 リニア 空飛ぶクルマ 御堂筋 うめきた', target: 'projects'},
{ label: '図解GIF', keys: '図解 GIF アニメーション 動く', target: 'gif'},
{ label: 'マンガ庫', keys: 'マンガ まんが あかり しおり 家族', target: 'manga'},
{ label: '動画でわかる', keys: '動画 ムービー ナレーション', target: 'movie'},
{ label: '動画輪っかメーカー', keys: '動画 輪っか わっか 回転 渦巻き 書き出し フレーム', target: 'tool-videoring'},
{ label: 'わたしの区はどうなる？', keys: 'わたしの区 区 特別区 どこ 本庁舎 区役所 わたし', target: 'myward'},
{ label: '応援ツール（クイズ・フレーム・壁紙・カード・チラシ）', keys: 'ツール クイズ フレーム 壁紙 カード カウントダウン チェッカー チラシ 印刷', target: 'tool'},
{ label: '家族で話すネタ集', keys: '家族 話す 祖父母 親 世代 会話', target: 'family'},
{ label: '公式リンク・公式アンケート', keys: '公式リンク サイト アンケート 意見', target: 'official'},
{ label: 'テーマ別シェア', keys: 'シェア 投稿 広める X LINE 文案', target: 'share'},
{ label: '保管庫（素材の一覧・ダウンロード）', keys: '保管庫 資料庫 素材 ダウンロード 保存 GIF 動画 画像 地図 写真 まとめて', target: 'library'},
{ label: 'あなたの区（24区ごとのまとめ）', keys: 'あなたの区 行政区 特別区 本庁舎 窓口 住所表記 観光スポット 区役所', target: 'myward-page'},
{ label: '休憩室（雑談・小ネタ・写真・今日のひとこと）', keys: '休憩室 雑談 つぶやき ひと息 写真 ひとこと あかり しおり ゆるい 小ネタ 豆知識', target: 'breakroom'},
{ label: '大阪副首都構想以外の誤解（周辺テーマのデマに答える）', keys: '以外の誤解 周辺 デマ 誤解バスター うそ？ほんと？判定所 カジノ 万博 夢洲 IR 税金', target: 'tool-myth-other'},
{ label: '構想以外の誤解：カジノ業者に100億円払った？', keys: 'カジノ IR 100億 税金 夢洲 土地 液状化 業者 支払い ウソ', target: 'other-claim-0'},
{ label: '構想以外の誤解：万博は大赤字だった？', keys: '万博 赤字 黒字 運営費 収支 EXPO 博覧会協会 建設費', target: 'other-claim-1'},
{ label: '構想以外の誤解：IRで治安悪化・依存症が増える？', keys: 'IR カジノ 治安 依存症 ギャンブル 入場料 入場回数 マイナンバー 警察 懸念', target: 'other-claim-2'},
{ label: '構想以外の誤解：夢洲のインフラ費は全部税金？', keys: '夢洲 インフラ 整備費 税金 地下鉄 中央線 延伸 事業者 負担', target: 'other-claim-3'},
{ label: 'Q&A：IR（カジノ）の収入が前提で大丈夫？', keys: 'IR カジノ 収入 前提 納付金 財政試算', target: 'qa'},
{ label: '数字で見る大阪（数字と出典のまとめ）', keys: '数字 データ 出典 統計 グラフ 数字で見る まとめ', target: 'numbers'},
{ label: '水道管の数字（老朽化率52.3%・事故0.9件）', keys: '水道 水道管 老朽化 経年化 事故 漏水 料金 古い', target: 'numbers-suido'},
{ label: 'お金の数字（財政調整75.1%・財産・初期コスト624億円）', keys: '財政調整 75.1 財産 承継 市債 借金 初期コスト 624億 1340億 税源 配分 お金', target: 'numbers-okane'},
{ label: '過去2回の住民投票の数字（賛否と投票率）', keys: '住民投票 結果 票数 賛成 反対 投票率 2015 2020 差 僅差', target: 'numbers-jumin'},
{ label: '大阪・関西万博2025の数字（来場者・経済波及効果）', keys: '万博 来場者 経済波及効果 黒字 収支 2902万 EXPO', target: 'numbers-expo'},
{ label: '4つの特別区の数字（人口・議員定数・職員）', keys: '特別区 人口 定数 議員 職員 区割り 淀川区 北区 中央区 天王寺区 何人', target: 'numbers-yonku'},
{ label: '協定書案の読み解き（全35ページをやさしく解説）', keys: '協定書案 読み解き 解説 法定協議会 35ページ 協定書 中身', target: 'kyotei'},
{ label: '協定書案の8つの項目（区割り・設置の日・定数・本庁舎・事務分担・財政調整・財産）', keys: '協定書 項目 名称 区域 設置日 設置の日 定数 本庁舎 事務所 事務分担 税源 財産 債務 その他 副首都の姿', target: 'kyotei-items'},
{ label: '協定書案の一次資料（大阪市公式・原文PDF）', keys: '協定書 一次資料 原文 PDF 大阪市公式 法定協議会 資料', target: 'kyotei-links'},
{ label: 'ブログ（副首都構想の解説記事33本）', keys: 'ブログ 記事 読み物 解説 コラム ノート', target: 'blog'},
{ label: 'ブログ：副首都って何？ いちばんやさしい基礎編', keys: '大阪副首都構想 大阪都構想 副首都 大阪 大阪市 特別区 住民投票 政治 社会 まちづくり ブログ 記事', target: 'blog-1'},
{ label: 'ブログ：二重行政って何が無駄なの？ 具体例で見る', keys: '大阪副首都構想 大阪都構想 二重行政 副首都 大阪 大阪市 特別区 WTC なにわ筋線 まちづくり ブログ 記事', target: 'blog-2'},
{ label: 'ブログ：大阪市は4つの特別区に。区割りと各区の姿', keys: '大阪副首都構想 大阪都構想 特別区 区割り 大阪 大阪市 淀川区 北区 中央区 天王寺区 ブログ 記事', target: 'blog-3'},
{ label: 'ブログ：副首都のメリット、4つの視点でまるごと図解', keys: '大阪副首都構想 大阪都構想 副首都 メリット 大阪 大阪市 特別区 住民投票 防災 まちづくり ブログ 記事', target: 'blog-4'},
{ label: 'ブログ：特別区になると何が変わる？ 今との違い総まとめ', keys: '大阪副首都構想 大阪都構想 特別区 大阪 大阪市 政令市 住民投票 二重行政 政治 まちづくり ブログ 記事', target: 'blog-5'},
{ label: 'ブログ：変わらないこと11項目、暮らしは今のまま', keys: '大阪副首都構想 大阪都構想 特別区 大阪 大阪市 暮らし 区役所 住民票 子育て まちづくり ブログ 記事', target: 'blog-6'},
{ label: 'ブログ：ロードマップ：住民投票から2031年までの道のり', keys: '大阪副首都構想 大阪都構想 住民投票 副首都 大阪 大阪市 特別区 ロードマップ 政治 社会 ブログ 記事', target: 'blog-7'},
{ label: 'ブログ：協定書案の中身と、まず押さえる6つの言葉', keys: '大阪副首都構想 大阪都構想 協定書案 特別区 副首都 大阪 大阪市 住民投票 用語解説 政治 ブログ 記事', target: 'blog-8'},
{ label: 'ブログ：成長の果実はどう返ってくる？ 還元の仕組み', keys: '大阪副首都構想 都構想 大阪 成長の果実 住民投票 特別区 大阪市 大阪府 副首都 政治 ブログ 記事', target: 'blog-9'},
{ label: 'ブログ：職員はどうなる？ 行き先・配置・給与のルール', keys: '大阪副首都構想 都構想 大阪 職員 公務員 給与 特別区 区役所 大阪市 副首都 ブログ 記事', target: 'blog-10'},
{ label: 'ブログ：ヒストリー前編：都構想が生まれ、最初の住民投票へ', keys: '大阪副首都構想 都構想 大阪 住民投票 2015年 橋下徹 特別区 大阪市 大阪の歴史 副首都 ブログ 記事', target: 'blog-11'},
{ label: 'ブログ：ヒストリー後編：2度の否決から3度目の挑戦へ', keys: '大阪副首都構想 都構想 大阪 住民投票 2020年 タウンミーティング 一元化条例 特別区 大阪市 副首都 ブログ 記事', target: 'blog-12'},
{ label: 'ブログ：「都構想」から「副首都構想」へ、名前の移り変わり', keys: '大阪副首都構想 都構想 大阪 名称 住民投票 特別区 大阪市 副首都 タウンミーティング 政治 ブログ 記事', target: 'blog-13'},
{ label: 'ブログ：実績編：ムダを削って暮らしへ回した改革の歩み', keys: '大阪副首都構想 都構想 大阪 行財政改革 身を切る改革 教育無償化 大阪メトロ 二重行政 大阪市 副首都 ブログ 記事', target: 'blog-14'},
{ label: 'ブログ：万博2025の実績：2,902万人が来た大阪の力', keys: '大阪副首都構想 都構想 大阪 大阪関西万博 万博 夢洲 二重行政 特別区 大阪市 副首都 ブログ 記事', target: 'blog-15'},
{ label: 'ブログ：2回の否決は「大善戦」だった？ 専門家の敗因分析', keys: '大阪副首都構想 都構想 大阪 住民投票 敗因分析 喜多見富太郎 特別区 大阪市 大都市法 副首都 ブログ 記事', target: 'blog-16'},
{ label: 'ブログ：副首都が描く3つのビジョン：成長・教育・安心', keys: '大阪副首都構想 都構想 大阪 ビジョン 森之宮 うめきた 子育て支援 防災 特別区 副首都 ブログ 記事', target: 'blog-17'},
{ label: 'ブログ：世代で見る副首都：子ども・現役・高齢世代に何が届く', keys: '大阪副首都構想 都構想 大阪 子育て支援 雇用 高齢者福祉 世代 特別区 大阪市 副首都 ブログ 記事', target: 'blog-18'},
{ label: 'ブログ：お金の仕組み：試算の前提と75.1％の配分ルール', keys: '大阪副首都構想 都構想 大阪 財政 財政調整 特別区 大阪メトロ 税金 大阪市 副首都 ブログ 記事', target: 'blog-19'},
{ label: 'ブログ：施設はなくなる？ プール・水道・財産の行き先', keys: '大阪副首都構想 都構想 大阪 市民プール 水道料金 公共施設 財産 特別区 大阪市 副首都 ブログ 記事', target: 'blog-20'},
{ label: 'ブログ：子育て・学校・福祉はどうなる？ 特別区の設計', keys: '大阪副首都構想 都構想 大阪 子育て支援 学校 福祉 給食費無償化 保健所 特別区 副首都 ブログ 記事', target: 'blog-21'},
{ label: 'ブログ：保険料は区でバラバラ？ 介護保険と国保の仕組み', keys: '大阪副首都構想 都構想 大阪 介護保険 国民健康保険 保険料 保健所 特別区 大阪市 副首都 ブログ 記事', target: 'blog-22'},
{ label: 'ブログ：市営住宅と交通はどうなる？ 家賃と運賃の仕組み', keys: '大阪副首都構想 都構想 大阪 市営住宅 家賃 大阪メトロ 交通 特別区 大阪市 副首都 ブログ 記事', target: 'blog-23'},
{ label: 'ブログ：選挙と定数：区長も議員も自分たちで選ぶ仕組み', keys: '大阪副首都構想 都構想 大阪 選挙 議員定数 公選区長 特別区議会 特別区 大阪市 副首都 ブログ 記事', target: 'blog-24'},
{ label: 'ブログ：投票の公正さは？ 同日実施と投票権の論点整理', keys: '大阪副首都構想 都構想 大阪 住民投票 投票の公正 同日実施 投票権 総務省 特別区 副首都 ブログ 記事', target: 'blog-25'},
{ label: 'ブログ：堺市や周辺の市はどうなる？ 対象は大阪市だけ', keys: '大阪副首都構想 都構想 大阪 堺市 東大阪市 周辺市 住民投票 大都市法 特別区 副首都 ブログ 記事', target: 'blog-26'},
{ label: 'ブログ：後戻りできる？ 知事の「3度目はない」と今', keys: '大阪副首都構想 都構想 大阪 住民投票 吉村洋文 副首都法 特別区 大阪市 政令市 副首都 ブログ 記事', target: 'blog-27'},
{ label: 'ブログ：副首都法への3つの疑問：大阪だけの法律？', keys: '大阪副首都構想 都構想 大阪 副首都法 連携協約 東京一極集中 特別区 大阪市 費用対効果 副首都 ブログ 記事', target: 'blog-28'},
{ label: 'ブログ：二重行政はもう解消した？ 人に頼る連携の限界', keys: '大阪副首都構想 都構想 大阪 二重行政 府市一元化条例 特別区 大阪市 大阪府 副首都 政治 ブログ 記事', target: 'blog-29'},
{ label: 'ブログ：「急ぎすぎ？」進め方への6つの批判に答える', keys: '大阪副首都構想 都構想 大阪 進め方 法定協議会 住民投票 特別区 大阪市 二重行政 副首都 ブログ 記事', target: 'blog-30'},
{ label: 'ブログ：地域未来戦略があれば副首都は要らない？', keys: '大阪副首都構想 都構想 大阪 地域未来戦略 対案 副首都法 特別区 大阪市 経済成長 副首都 ブログ 記事', target: 'blog-31'},
{ label: 'ブログ：道州制があれば都構想は要らない？ 段階の違い', keys: '大阪副首都構想 都構想 大阪 道州制 対案 地方分権 特別区 大阪市 住民投票 副首都 ブログ 記事', target: 'blog-32'},
{ label: 'ブログ：広域連合や一部事務組合で足りる？ 道具の限界', keys: '大阪副首都構想 都構想 大阪 広域連合 一部事務組合 対案 関西広域連合 特別区 地方自治法 副首都 ブログ 記事', target: 'blog-33'}
];
;
/* チャット窓口（チャットで質問）の知識ベース
   v3.34 で index.html のインラインスクリプトから分離しました。
   ページの初期表示では読み込まず、利用者がチャット窓口を初めて
   使うときに、index.html 側がこのファイルを動的に読み込みます。
   内容は分離前と完全に同一です。
   q＝代表の質問文、keys＝利用者が使いそうな言い回し、
   a＝サイト掲載内容に基づく要点、link＝詳しい掲載場所 */
window.QACHAT_KB = [
          { q: '同じ政党の人が知事・市長なら、問題ないのでは？', keys: ['同じ政党', '政党が同じ', '知事と市長', '仲が良い', '人間関係', '属人的'], a: '人同士の仲の良さに頼る解決は、長続きしません。今うまくいっているのは知事と市長が協力できているからで、意見がぶつかれば二重行政が表に出てしまいます。広域は府、身近なことは特別区と、仕組みで分けることが恒久的な解決になります。', link: '#qa-1', label: 'Q&A「同じ政党なら問題ないのでは？」' },
          { q: '住民サービスが低下するのでは？', keys: ['サービス', '低下', '遠くなる', '不便'], a: '窓口は今の区役所のまま残ります。今の24行政区は「地域自治区」として残り、住民票・戸籍・保育所の入所などの手続きはこれまで通り続けられます。子育てや福祉など身近なサービスは特別区が担うので、サービスが遠くなる設計ではありません。', link: '#qa-2', label: 'Q&A「住民サービスが低下するのでは？」' },
          { q: '過去2回、住民投票で否決されたのに？', keys: ['否決されたのに', '過去2回', '二回否決', '2回否決', 'またやる', '三度目', '3度目'], a: '2015年と2020年の住民投票は、いずれも僅差で否決になりました。今回は、大阪副首都構想の成長ビジョンと「成長の果実を住民サービスへ還元する」仕組みを組み込んだ新しい設計で、2026年11月に協定書案が法定協議会で決まっています。', link: '#qa-3', label: 'Q&A「過去2回、否決されたのに？」' },
          { q: '移行にコストがかかるのでは？', keys: ['コスト', '移行費用', '費用', 'お金がかかる', '経費'], a: '庁舎の移転やシステムの変更など、一定のコストがかかるのは事実です。ただし、二重行政を制度としてなくせば、将来にわたって重複した事業や投資を防げます。「今の無駄を払い続けるか、一度きりの移行費用で仕組みを直すか」という考え方です。具体的な金額は、このサイトでは断定せず、協定書や公式資料で確認してください。', link: '#qa-4', label: 'Q&A「移行にコストがかかるのでは？」' },
          { q: '議員や職員が増えて、無駄になるのでは？', keys: ['議員が増える', '議員数', '定数', '庁舎が増える', '役所が増える'], a: '特別区議会の議員定数は、4区あわせて70人です（協定書案）。特別区の本庁舎は新しく建てるのではなく、今ある庁舎を活用する計画です。広域の仕事は府へ一元化して重複をなくすので、「役所が増えて仕事が二重になる」方向ではありません。', link: '#qa-5', label: 'Q&A「議員や職員が増えて、無駄になるのでは？」' },
          { q: '職員がクビになったり、給与が下がったりするのでは？', keys: ['クビ', '解雇', '失業', '給与', '給料', '職員はどうなる', 'リストラ'], a: '仕事と窓口は残り、職員は業務に沿って特別区や大阪府へ移ります（協定書案では、4つの特別区あわせて約12,800人の職員配置が示されています）。給与は条例と人事委員会勧告に基づいて決まるもので、再編を理由に一方的に切り下げる仕組みではありません。', link: '#qa-6', label: 'Q&A「職員がクビになったり、給与が下がったりするのでは？」' },
          { q: '大阪市がなくなってしまうのでは？', keys: ['大阪市がなくなる', '大阪市はどうなる', 'なくなる', '消える', '市が廃止'], a: '変わるのは行政の仕組みです。「大阪市」という自治体の形は特別区へ移行しますが、今の24区は地域自治区として残り、地域のまとまりも続きます。まちや、暮らしの場所が消えるわけではありません。', link: '#qa-7', label: 'Q&A「大阪市がなくなってしまうのでは？」' },
          { q: '住所が変わってしまうのでは？ 引っ越しが必要になるの？', keys: ['住所', '引っ越し', '引越し', '引っ越す', '住所変更', '表記'], a: '引っ越しは不要です。家も今の場所のまま。変わるのは住所の「表記」だけで、特別区の名前の後に今の行政区の名前を続けるのが原則です。たとえば「大阪市浪速区日本橋」は「中央区浪速日本橋」となり、今の区名が住所の中に残ります。', link: '#qa-8', label: 'Q&A「住所が変わってしまうのでは？」' },
          { q: '東京の真似では？', keys: ['東京の真似', '真似', '二番煎じ', '東京みたい'], a: '目的は、東京一極集中をやわらげることです。真似ではありません。副首都には、首都直下地震のような非常時に、首都機能の代替・バックアップを担う役割があり、協定書案にも明記されています。', link: '#qa-9', label: 'Q&A「東京の真似では？」' },
          { q: '消防や広域のインフラはどうなるの？', keys: ['消防', 'インフラ', '水道', '警察', '広域'], a: '消防のような広域の仕事は、大阪府が1つにまとめて担います。協定書案には、「大阪消防庁」「大阪警視庁」（いずれも仮称）の整備を国に提起することも書かれています。市域を越える仕事ほど、1つの司令塔で進める形になります。', link: '#qa-10', label: 'Q&A「消防や広域のインフラはどうなるの？」' },
          { q: '都構想と副首都は別の制度なのに、一緒に問うのは混乱では？', keys: ['別の制度', '一緒にする', '混乱', '都構想と副首都', '分けて'], a: '住民投票で問われるのは、特別区を設置するかどうか、そのものです。副首都の将来像は、その先に目指す姿として一体で示されているものです。なお、副首都指定の要件には、特別区の設置のほかに「連携協約」という方法もあり、特別区の設置が必須というわけではありません。', link: '#qa-11', label: 'Q&A「都構想と副首都は別の制度なのに？」' },
          { q: '副首都になるのに都構想は必要ないのでは？', keys: ['必要ない', '都構想なし', '連携協約', '特別区なしで'], a: '副首都の指定そのものに、特別区が法的に必須なわけではありません。ただ、副首都の役目は、首都に何かあったときに機能を引き受けることです。そのためには、広域の仕事を一つの司令塔で決められる体制が要ります。府と市の約束事である「連携協約」では、首長が替われば揺らいでしまいます。', link: '#qa-12', label: 'Q&A「副首都になるのに都構想は必要ないのでは？」' },
          { q: '特別区の権限は「村以下」になるのでは？', keys: ['村以下', '権限が弱い', '権限', '小さい自治体'], a: 'まず、今の大阪市の行政区と比べてください。今の区長は市長が任命する職員で、区の議会も、独自の予算もありません。特別区になれば、区長は選挙で選ばれ、区議会ができ、条例も予算も自分たちで決められます。人口53万〜89万人の自治体で、今より権限ははるかに大きくなります。', link: '#qa-13', label: 'Q&A「特別区の権限は『村以下』になるのでは？」' },
          { q: '大阪市が廃止になったら、市民税も廃止ですか？', keys: ['市民税', '税金がなくなる', '税金'], a: 'いいえ、税金がなくなるわけではありません。大阪市という自治体はなくなりますが、個人の市民税は特別区の税として残り、住んでいる特別区に納めます。法人市民税や固定資産税は大阪府の税になりますが、その収入の約75％は「財政調整交付金」として各特別区に配られ、区のサービスに使われます。変わるのは「納める相手と配られ方」です。', link: '#qa-14', label: 'Q&A「市民税も廃止ですか？」' },
          { q: '住民投票と選挙はどう違うの？', keys: ['選挙と住民投票', '選挙との違い', '住民投票とは', '住民投票って', '違い'], a: '選挙は「誰がやるか」を選ぶもの、住民投票は「やるかどうか」を決めるものです。選挙では知事や市長、議員といった「人」を選びますが、今回の住民投票で問われるのは、特別区を設置するかどうかという「制度の是非」そのものです。', link: '#qa-15', label: 'Q&A「住民投票と選挙はどう違うの？」' },
          { q: '住民投票では誰が投票できるの？', keys: ['誰が投票', '投票できる人', '投票の対象', '18歳', '大阪市以外', '有権者'], a: '大阪市の選挙人名簿に登録されている人が対象です。選挙人名簿には、日本国民で18歳以上、引き続き3か月以上大阪市に住所がある人などが登録されます。大阪市以外に住んでいる人は、この住民投票には投票できません。', link: '#qa-16', label: 'Q&A「住民投票では誰が投票できるの？」' },
          { q: '決まるまでの手続きはどうなっているの？', keys: ['手続き', '決まるまで', '流れ', '順番', '協定書'], a: '流れは法律で決まっています。①法定協議会が協定書を作る（協定書案は2026年11月26日に決定）→②総務大臣への報告・協議→③大阪府議会と大阪市議会の両方で可決（2027年2月の予定）→④大阪市民による住民投票（2027年4月11日（予定））→⑤賛成が多数なら総務大臣へ設置を申請し、2031年1月1日に特別区がスタートする予定です。', link: '#qa-17', label: 'Q&A「決まるまでの手続きは？」' },
          { q: '可決・否決はどう決まるの？', keys: ['過半数', '決まり方', '成立', '投票率の条件', '何票'], a: '住民投票で、賛成が有効投票の過半数を超えれば設置へ進み、超えなければ特別区は設置されません。投票率が何％以上ないと成立しないという、下限の決まりはありません。2015年・2020年の住民投票も、この仕組みで行われました。', link: '#qa-18', label: 'Q&A「可決・否決はどう決まるの？」' },
          { q: '特別区の区長はどうやって決まるの？', keys: ['区長', '公選', '区長選挙'], a: '特別区の区長は、住民の選挙で選ばれる「公選」になります。今の大阪市の行政区の区長は、市長が任命する職員で、選挙はありません。あわせて、特別区議会の議員も住民の選挙で選ばれます（議員定数は4区あわせて70人・協定書案）。', link: '#qa-19', label: 'Q&A「特別区の区長はどうやって決まるの？」' },
          { q: '税金はどこに納めて、何に使われるの？', keys: ['どこに納める', '納める相手', '何に使われる', '財政調整', '固定資産税', '法人市民税'], a: '個人市民税などは特別区の税となり、子育て・福祉・ごみ収集といった身近なサービスの財源になります。法人市民税や固定資産税などは大阪府の税となり広域の仕事に使われますが、その収入の約75％は「財政調整交付金」として各特別区に配られます。「どこに納めるか」は変わっても、税金が住民の暮らしのために使われる仕組みは続きます。', link: '#qa-20', label: 'Q&A「税金はどこに納めて、何に使われるの？」' },
          { q: '特別区ごとに独自の施策はできるの？', keys: ['独自', '施策', '区ごと', '条例'], a: 'できます。特別区は基礎自治体として、区議会があり、条例の制定や予算の決定ができます。そのため、地域の実情に合わせた独自の施策も可能です。東京の特別区では、渋谷区が2015年にパートナーシップ証明の条例を、全国の自治体で初めて制定した例があります。', link: '#qa-21', label: 'Q&A「特別区ごとに独自の施策はできるの？」' },
          { q: '今の行政区と比べて、特別区になると何が強みになるの？', keys: ['強み', 'メリット', '良くなる', '何がいい', '利点'], a: '「自分たちで選んで、自分たちで決められる」ことが強みです。①区長と区議会議員を選挙で選べる、②条例を作れる、③自分たちで予算を組める、④住民に近い場所で物事を決められる。今の行政区にはない自治の仕組みがそろい、「決められる範囲」が広がります。', link: '#qa-22', label: 'Q&A「特別区になると何が強みになるの？」' },
          { q: '住民投票が否決されたら、副首都構想はどうなるの？', keys: ['否決されたら', '否決', 'ダメだったら', '落ちたら', '反対が多かったら'], a: 'この住民投票で問われるのは「副首都に賛成か」そのものではなく、副首都を動かす体制――府と特別区の役割分担の設計図（特別区設置協定書）への賛否です。否決されれば、その設計図どおりの再編は成立せず、大阪市は存続し、役割分担は今の府・市が並立する形のままになります。国の副首都指定は住民投票の対象ではないため、法律の上では指定を目指すこと自体は止まりませんが、構想は大きく後退します。過去2回の否決後は、いずれも都構想は取り下げられました。', link: '#qa-23', label: 'Q&A「否決されたら、副首都構想はどうなるの？」' },
          { q: '今の区役所（地域自治区の事務所）で全部の手続きはできないなら、結局は特別区の本庁舎まで行くことになるのでは？ 逆に全部できるなら、今と変わらないのでは？', keys: ['本庁舎', '本庁', '分庁舎', '全部の手続き', '全部できる', '全業務', '集約', '本庁に行く', '今と変わらない', '都構想不要', '専門的な手続き'], a: '日常の手続き（住民票・戸籍・印鑑登録、福祉、子育て、国民健康保険など）は、今の区役所の場所にある地域自治区の事務所で、これまで通り受けられます（協定書案）。特別区の本庁舎も、淀川区は十三東（今の淀川区役所）、天王寺区は真法院町（今の天王寺区役所）など、今ある庁舎を使います。本庁でしか扱わない専門的な手続きがあるのは、今の市役所本庁や市税事務所でも同じです。変わるのは窓口の場所ではなく、決める人です。今の行政区の区長は選挙で選ばれませんが、特別区になれば区長と区議会を選挙で選び、地域の予算や施策を自分たちで決められます。', link: '#qa-24', label: 'Q&A「本庁舎まで行くことになるのでは？」' },
          { q: '特別区の税金が大阪府に吸い上げられて、他の市町村に使われるのでは？', keys: ['吸い上げ', '他の市町村に使われる', '他市に使われる', '陳情しないと', '財源が府に'], a: '固定資産税など偏りの大きい税は、いったん大阪府が受け取り、「特別区財政調整交付金」として特別区に配分されます。この交付金は法律上、特別区にしか配れません。府に移った税が堺市や東大阪市など他の市町村の予算に回る仕組みではありません。2026年協定書案では、2023〜2025年度の平均試算で、府に移った税の75.1％が交付金として特別区に戻る設計です。', link: '#qa-25', label: 'Q&A「税金が府に吸い上げられるのでは？」' },
          { q: '住民税（個人市民税）の金額自体は変わるの？', keys: ['住民税', '個人市民税', '税率', '税金が高くなる', '税金の金額'], a: '個人市民税は特別区になっても残り、納める先が「大阪市」から「特別区」に変わるだけです。税率そのものは法律と条例で決まるため、制度変更の当日に自動で上がる仕組みではありません。将来の税率の変更は、どの自治体でも議会の議決が必要で、特別区議会でも同じです。', link: '#qa-26', label: 'Q&A「住民税の金額自体は変わるの？」' },
          { q: '免許証や銀行口座の住所変更手続きは、自分でやらないといけないの？', keys: ['免許証', '銀行口座', '手続きが必要か', '自分で手続き', '住所変更の手続き'], a: '引っ越しは不要で、変わるのは住所の表記だけです。免許証・銀行口座・マイナンバーカードなど個別の手続きが必要かどうかは、制度が確定したあとに行政から案内される事項で、現時点では確定情報がありません。「全部自分で手続きが必要」とも「全部不要」とも、現段階では断定できません。決まり次第、このサイトでもお知らせします。', link: '#qa-27', label: 'Q&A「免許証や銀行口座の手続きは自分でやるの？」' },
          { q: '町名は誰がどうやって決めるの？ 住民の意見は聞いてもらえる？', keys: ['町名', '町名の決め方', '意見を聞いて', '住居表示', '新しい住所'], a: '原則は「特別区名＋今の行政区名＋今の町名」で、たとえば「中央区浪速日本橋」のようになります。町名の正式決定は、特別区の設置前に住民の意見を聞いたうえで市長が定める手続きが協定書案に盛り込まれています。勝手に決まるのではなく、意見を聞く場が設けられる設計です。', link: '#qa-28', label: 'Q&A「町名は誰がどうやって決めるの？」' },
          { q: '特別区の名前「北区」「中央区」は、東京と紛らわしくない？', keys: ['東京と同名', '紛らわしい', '名前が同じ', '混同', '区の名称'], a: '実際に、東京都北区の区長から「災害時の避難情報などで混同の恐れがある」と再考を求める要請が法定協議会に出されました。中央区についても同様の要望があったと報じられています。それでも2026年の協定書案では「北区」の名称が維持されました。郵便や住所表記は「大阪府」から始まるため、実務上の区別はつきます。', link: '#qa-29', label: 'Q&A「北区・中央区は東京と紛らわしくない？」' },
          { q: '図書館は、他の特別区の本も借りられる？', keys: ['本を借りる', '貸し借り', '他の区の図書館', '図書館の本'], a: '協定書案では、区をまたぐサービスは特別区同士の連携で続ける方針が示されています。ただし、図書館の貸し借りの細かいルールまで確定した一次情報は、現時点では確認できていません。「今と同じ」と断定はできません。決まり次第、正確にお伝えします。', link: '#qa-30', label: 'Q&A「図書館は他の特別区の本も借りられる？」' },
          { q: '市立小中学校はどうなるの？ 名前は変わる？', keys: ['小中学校', '学校の名前', '市立学校', '通う学校', '高校は'], a: '小中学校は住民に近い仕事として特別区が受け持ちます。学校そのものがなくなるわけではなく、通う学校も変わりません。変わるのは設置・運営の主体が大阪市から特別区に移ることで、学校名の表記もそれに合わせて変わる見込みです。高校については、広域的な仕事として大阪府に移るものがあります。', link: '#qa-31', label: 'Q&A「市立小中学校はどうなるの？」' },
          { q: '給食費の無償化はどうなる？', keys: ['給食', '給食費', '無償化', '学校給食'], a: '大阪市が条例や制度で決めてきた住民サービスは、施行令などの手続きで特別区に引き継ぐことができるとされています。給食費の無償化も、引き継ぎの対象として扱われてきた制度の一つです。ただし最終的には各特別区の議会・予算で決まるため、「永遠に続く」とまでは言えません。引き継ぎの仕組み自体は用意されている、というのが正確な答えです。', link: '#qa-32', label: 'Q&A「給食費の無償化はどうなる？」' },
          { q: '保健所はどうなるの？', keys: ['保健所', '健康相談', '感染症対策'], a: '保健所は各特別区に置かれる設計です。今の大阪市は市に1か所の保健所体制ですが、特別区になれば4つの特別区それぞれに保健所が置かれ、住民に近い場所で感染症対策や健康相談に対応する形になります。窓口が遠くなるのではなく、むしろ身近な単位に分かれるのが制度の狙いです。', link: '#qa-33', label: 'Q&A「保健所はどうなるの？」' },
          { q: 'そもそも大阪都構想とは何ですか？', keys: ['都構想とは何', '都構想の意味', '都構想って何', '何をする制度'], a: 'ひと言でいうと、大阪府と大阪市の役割分担を作り直す制度改革です。大阪市をなくして4つの特別区に再編し、広域の仕事（成長戦略・インフラ・都市計画）は府に一本化、住民に近い仕事（福祉・子育て・窓口）は特別区が担います。あわせて国の副首都指定をめざすのが「大阪副首都構想」です。なお、大阪府の名前自体は変わりません。', link: '#qa-34', label: 'Q&A「そもそも大阪都構想とは何ですか？」' },
          { q: '可決しても「大阪都」にはならないって本当？', keys: ['大阪都', '都にならない', '府のまま', '都に変わる'], a: 'そのとおりで、可決しても大阪は「大阪都」にはならず、大阪府のままです。府の名称を「都」に変えるには別途、法律の改正が必要だからです。「都構想」という呼び名は、東京の特別区制度を参考に、大都市の制度を作り直す構想として広く使われてきた通称です。', link: '#qa-35', label: 'Q&A「可決しても大阪都にはならないの？」' },
          { q: '特別区と府で、新たな二重行政が生まれるのでは？', keys: ['新たな二重行政', '三重行政', '二重行政が生まれる', 'また重なる'], a: '心配の声があるのは事実です。だからこそ協定書案では、仕事の線引きを先に決めています。広域の仕事は府、住民に近い仕事は特別区、と担当を分け、区をまたぐ事務は財政調整交付金や連携の仕組みで処理します。「完全にゼロになる」とは言いませんが、新制度は役割を分けたうえで重なる部分を減らす設計で、今の二重行政とは性質が異なります。', link: '#qa-36', label: 'Q&A「新たな二重行政が生まれるのでは？」' },
          { q: '特別区議会の選挙区・定数はどう決まる？ 最初の選挙は？', keys: ['区議会', '定数は何人', '選挙区', '区議会議員', '市議会の定数'], a: '2026年の協定書案では、特別区議会の定数は淀川区13人・北区17人・中央区18人・天王寺区22人、合計70人と示されています。今の大阪市議会（定数81人）と比べても、際立って増える数字ではありません。議員は住民の直接選挙で選ばれ、区長も公選です。', link: '#qa-37', label: 'Q&A「特別区議会の定数はどう決まる？」' },
          { q: '警察はどうなるの？「大阪警視庁」って何？', keys: ['大阪警視庁', '警視庁', '警察はどうなる', '大阪消防庁'], a: '2026年の協定書案には、非常時に首都機能を代替できる体制として「大阪警視庁」「大阪消防庁」（いずれも仮称）の設置を国に求める提起が盛り込まれました。あくまで国への提案段階で、決まった話ではありません。日々の警察・消防の体制が急に変わるものではなく、消防は今も広域で対応しています。', link: '#qa-38', label: 'Q&A「大阪警視庁って何？」' },
          { q: '堺市や他の府内市町村にも影響はある？', keys: ['堺市', '他の市町村', '周辺市', '府内市町村', '東大阪'], a: '今回の住民投票の対象は大阪市民で、堺市など他の市町村が特別区になる話ではありません。堺市長も都構想に参加しない考えを示しています。一方で、副首都の枠組みでは大阪府全体が指定の対象で、府と周辺市町村の連携は論点になります。他市の住民サービスや税金が、この構想で直接変わることはありません。', link: '#qa-39', label: 'Q&A「堺市や他の市町村にも影響はある？」' },
          { q: '府市一体条例（広域一元化条例）でもう対策できているのでは？', keys: ['府市一体条例', '広域一元化条例', '一元化条例', '条例で十分', 'もう対策できている'], a: '2021年の府市一体条例で、成長戦略などの広域行政を府に一元化する仕組みはできました。ただ、これは条例レベルの取り決めで、知事と市長の方針が対立すれば元に戻り得る不安定さが残ります。制度として役割分担を固定し、担当と責任を明確にするのが特別区制度の狙いです。', link: '#qa-40', label: 'Q&A「広域一元化条例でもう対策できているのでは？」' },
          { q: '区によって税収に差があるのに、サービスに格差が出ない？ 財政調整って何？', keys: ['税収の差', '格差が出ない', '豊かな区', '配り直す', '財政調整って'], a: '特別区同士では、人口1人当たりの税収に調整前で最大約2.3倍の差があると試算されています。偏りの大きい税収の一部を府に集め、人口などに応じて配り直すことで、差を最大約1.1倍まで縮める制度案が法定協議会で了承されました。区同士が直接お金を渡し合うのではなく、府が間に入って調整します。', link: '#qa-41', label: 'Q&A「財政調整って何？」' },
          { q: '財政試算の数字は信じられる？', keys: ['財政試算', '試算は本当', '黒字試算', '成長率の前提', '試算の根拠'], a: '正直にお伝えすると、試算の前提には疑問の報道があります。府市の試算は、特別区を設置した場合の成長率を市存続の場合より約1％高く置いており、副首都推進局自身が「根拠を持ち合わせていない」と説明したことが報じられました。試算は「この前提ならこうなる」という条件付きの計算で、将来の保証ではありません。', link: '#qa-42', label: 'Q&A「財政試算の数字は信じられる？」' },
          { q: 'IR（カジノ）の収入が前提になっていて大丈夫？', keys: ['カジノ', 'IRの収入', '納付金', 'IR頼み', 'ギャンブル'], a: '財政試算では、IRからの納付金（年約650億円規模とされる試算）が特別区の場合・市存続の場合の両方に計上されています。つまり試算の差はIRの有無ではなく、成長率などの前提から生じています。「IRがなければ特別区は成り立たない」という組み立てではありません。', link: '#qa-43', label: 'Q&A「IRの収入が前提で大丈夫？」' },
          { q: '住民投票はいつ行われるの？ 統一地方選と同日なの？', keys: ['いつ行われる', '同日実施', '統一地方選', '投票日はいつ', '住民投票の日程'], a: '住民投票は2027年4月11日（予定）で、統一地方選挙との同日実施が想定されています。流れは、2027年2月に府議会と市議会で協定書が承認されれば、その日が基準になって60日以内に住民投票が行われます。ただし日程はまだ正式には決まっておらず、正式な日程は両議会の承認と総務大臣への申請手続きを経て決まります。', link: '#qa-44', label: 'Q&A「住民投票はいつ行われるの？」' },
          { q: '同日に選挙と住民投票をやるのは問題ない？ 投票が何回にもならない？', keys: ['投票が5回', '投票の回数', '期日を重ねる', '総務省の通知', '同日は問題'], a: '法律（大都市法）では、住民投票と選挙を同じ日に行うことが認められています。一方で総務省は2026年10月、国会の附帯決議を受けて「期日を重ねないよう」求める技術的助言の通知を出しました。吉村知事は法律の規定を根拠に同日実施を目指す考えを示しています。同日だと投票の回数が増えて分かりにくいという声もあり、論点として残っています。', link: '#qa-45', label: 'Q&A「同日に選挙と住民投票をやるのは問題ない？」' },
          { q: '外国籍住民（特別永住者）に投票権がないのはおかしくない？', keys: ['外国籍', '外国人', '特別永住者', '投票権がない', '提訴'], a: '住民投票の投票権は公職選挙法の枠組みに準じており、外国籍住民には投票権がありません。過去2回の住民投票でも同様でした。これに対し、2026年11月には大阪市在住の特別永住者らが、投票権がないことの違法確認と損害賠償を求めて大阪地裁に提訴したと報じられています。長く住み、税金を納めている住民の声をどう扱うかは重い論点です。', link: '#qa-46', label: 'Q&A「外国籍住民に投票権がないのは？」' },
          { q: '大阪府民全体が投票すべきでは？ なぜ大阪市民だけ？', keys: ['府民全体', '府民投票', 'なぜ市民だけ', '市民だけが投票', '府民も投票'], a: '住民投票の対象が大阪市民なのは、法律が「市を廃止して特別区を置くかどうか」を、その市の住民に問う仕組みだからです。府全体の制度ではなく、大阪市の存廃そのものが争点です。一方で、副首都は府全体に関わるという観点から、府民投票の実施を検討する考えが示されたことも報じられています。', link: '#qa-47', label: 'Q&A「なぜ大阪市民だけが投票するの？」' },
          { q: '投票用紙には何と書かれるの？「大阪市廃止」と明記される？', keys: ['投票用紙', '用紙の文言', '用紙には何と', '廃止と明記', '文言は'], a: '住民投票では、協定書への賛成・反対を問う形になります。2020年の投票では「大阪市を廃止し特別区を設置することについて」の賛否を問う文言でした。反対側からは「用紙に『大阪市廃止』と明記すべき」という主張が以前からあります。今回の正式な文言は手続きの中で決まります。', link: '#qa-48', label: 'Q&A「投票用紙には何と書かれるの？」' },
          { q: 'そもそも「副首都」って何？', keys: ['副首都って何', '副首都の意味', '副首都の定義', '副首都とは何'], a: '首都機能のバックアップと、日本の成長エンジンの二つを担う都市のことです。2026年に成立した副首都関連法では、副首都を「首都の有する機能の代替及び我が国の経済の発展に資する機能を有する地域」と定めています。東京に何かあったとき、国会や政府機能を一時的に引き受けられる体制と、東京に次ぐ経済の柱を育てることです。', link: '#qa-49', label: 'Q&A「そもそも副首都って何？」' },
          { q: '法律が成立したなら、もう大阪が副首都に決まったの？', keys: ['もう決まった', '副首都に決まった', '指定された', '法律ができた', '決定済み'], a: '決まっていません。2026年に成立したのは、指定の手続きや要件を定めた法律の枠組みです。政府は2027年6月以降に都道府県からの申し出を受け付け、10〜11月に指定、2028年4月ごろの運用開始を想定していると報じられています。指定の候補には大阪のほか北海道・愛知・福岡も挙がっており、複数指定もあり得ます。', link: '#qa-50', label: 'Q&A「もう大阪が副首都に決まったの？」' },
          { q: '大阪が「日本の首都」になるわけではないの？', keys: ['首都になる', '首都移転', '首都が移る', '国会が移転', '官庁が移る'], a: 'そのとおりです。副首都は首都の移転ではありません。国会や中央官庁が丸ごと大阪へ移る話でもありません。役割は、災害などで東京の機能が止まったときに一時的に肩代わりできる体制を整えることと、経済の第二のエンジンとして日本全体を引っ張ることです。', link: '#qa-51', label: 'Q&A「大阪が日本の首都になるの？」' },
          { q: 'なぜ大阪でなければならないの？', keys: ['なぜ大阪', '大阪でなければならない', '他の候補地', '候補地は', '福岡や愛知'], a: '政府が定めた指定要件は、大きな人口と経済規模、国の出先機関が集まっていること、首都直下地震などの想定区域の外にあることなどです。大阪は、政令市を抱え、関西の交通・経済の中心で、国の機関も集積しているため、要件に合う候補とされています。候補は大阪だけではなく、北海道・愛知・福岡も挙がっています。', link: '#qa-52', label: 'Q&A「なぜ大阪でなければならないの？」' },
          { q: '連携協約ルートと特別区ルートは何が違う？「半人前の副首都」ってどういうこと？', keys: ['連携協約ルート', '特別区ルート', '半人前', 'ルートの違い', '協約との違い'], a: '副首都の指定要件では、行政体制として「特別区の設置」か「政令市との連携協約」のどちらかが必要です。連携協約は、今の大阪市を残したまま府市で役割を取り決める方法で、他の候補地はこちらを選ぶ意向と報じられています。違いは、条例や協約レベルの取り決めか、法律に基づく制度として固定するかです。', link: '#qa-53', label: 'Q&A「連携協約ルートと特別区ルートの違いは？」' },
          { q: '一度可決したら元に戻せないのでは？', keys: ['元に戻せない', '戻せない', 'やり直せない', '後戻り', '不可逆'], a: '率直に言うと、特別区を元の政令市に戻すための法律は、現時点ではありません。2015年には総務大臣も国会で「元に戻す法律はない」趣旨の答弁をしています。だからこそ住民投票は重い判断です。一方で、制度は法律で定める以上、将来、国会が新しい法律を作れば変更自体は不可能ではありません。', link: '#qa-54', label: 'Q&A「一度可決したら元に戻せないのでは？」' },
          { q: '住民投票は「副首都」への賛否を問うものではないのでは？ 実際は大阪市の廃止と特別区設置への投票で、副首都の指定は国の別の制度では？', keys: ['副首都への賛否ではない', '副首都構想の住民投票', '副首都の住民投票', '国の別の制度', '別々の制度', '指定は国の制度', '指定の要件ではない', '協定書への投票', '大阪市の廃止と特別区設置', '混同させる', '混同している', '協定書の全体', '協定書まるごと', '記載事項は8つ', '協定書の記載事項', '法的効力', '全てが法的効力', '副首都像', '果実の還元', '政治家は拘束される', '総務大臣へ設置を申請', '告示で効力'], a: '投票の対象は「特別区設置協定書」の全体です。大都市法で協定書の記載事項は8つ（設置の日／名称と区域／財産処分／議員の定数／事務の分担／税源の配分と財政の調整／職員の移管／その他必要な事項）と定められています。今回の協定書案には、8番目の「その他」に「大阪がめざす副首都像」と「成長の果実を特別区の住民に還元する」ことも書き込まれています。ですから投票は、市の廃止と特別区設置だけでなく、協定書に書かれた内容まるごとへの賛否を問うものです。ただし、可決によって法的な効力が生じるのは、特別区の設置と制度設計（事務分担・税源配分・財政調整など）の部分です。過半数の賛成で総務大臣へ設置を申請でき、告示によって設置の効力が生じます。副首都の指定は国の別の制度で、住民投票の可決＝国の指定ではありません。副首都像や果実の還元は、協定書に明記された大阪側の方針であり、実現にはその後の条例・予算や国の指定手続きが必要です。知事も「賛成多数になれば政治家は拘束される」と述べており、政治的な約束としての重みはありますが、指定そのものが投票で決まるわけではありません。まとめると、「副首都構想の住民投票」とは、副首都をめざす大阪側の設計図（協定書）全体への賛否を問う投票、というのが正確な位置づけです。最終的には、両議会の議決と住民投票での市民の判断で決まります。', link: '#qa-55', label: 'Q&A「住民投票は副首都への賛否を問うものではないのでは？」' },
          { q: '窓口は今の区役所のまま使えるの？', keys: ['区役所', '窓口', '手続きの場所'], a: '窓口は、今の区役所の場所のままです。協定書案では、今の24行政区は「地域自治区」として残り、事務所は今の区役所のままです。手続きの窓口が急に遠くなることはありません。', link: '#kawaranai-1', label: '「変わらないこと」窓口は今の区役所のまま' },
          { q: '住民票や証明書の手続きはどうなるの？', keys: ['住民票', '戸籍', '証明書', 'マイナンバー'], a: '住民票・戸籍などの窓口手続きは、今の区役所（地域自治区の事務所）で、これまで通り続けられます（協定書案）。', link: '#kawaranai-3', label: '「変わらないこと」住民票や証明書の手続き' },
          { q: 'ごみ収集はどうなるの？', keys: ['ごみ', 'ゴミ', '収集'], a: 'ごみの収集のような毎日の身近なサービスは、特別区が担う仕事です。暮らしに近いサービスは、身近な自治体が続けます（協定書案の事務分担）。', link: '#kawaranai-5', label: '「変わらないこと」ごみ収集' },
          { q: '保育所・子育て支援はどうなるの？', keys: ['保育所', '保育園', '子育て', '幼稚園'], a: '保育所の入所手続きの窓口は、今の区役所のままです。子育て支援など身近なサービスは、特別区が担います（協定書案）。', link: '#kawaranai-6', label: '「変わらないこと」保育所・子育て支援' },
          { q: '学校はどうなるの？', keys: ['学校', '小学校', '中学校', '通学', '教育'], a: '通っている小・中学校がなくなるわけではありません。学校は、特別区が担う身近な教育として続きます（協定書案の設計）。', link: '#kawaranai-7', label: '「変わらないこと」学校' },
          { q: '高齢者福祉・見守りはどうなるの？', keys: ['高齢者', '見守り', '介護', '福祉'], a: '高齢者の見守りなど、地域に密着した福祉サービスは、身近な特別区が担います（協定書案）。', link: '#kawaranai-8', label: '「変わらないこと」高齢者福祉・見守り' },
          { q: '救急や119番はどうなるの？', keys: ['救急', '119', '救急車'], a: '119番への通報や救急の体制がなくなるわけではありません。消防は広域の仕事として大阪府が1つにまとめて担う設計で、サービスそのものは続きます。担当は府に移りますが、助けが必要なときに来てくれる仕組みは変わりません。', link: '#kawaranai-9', label: '「変わらないこと」消防・救急' },
          { q: '公園・図書館などの施設はどうなるの？', keys: ['公園', '図書館', '施設', 'プール'], a: '公園や図書館などの地域の施設は、身近な特別区が担い、今ある施設がそのまま使えます（協定書案の設計）。', link: '#kawaranai-10', label: '「変わらないこと」公園・図書館などの施設' },
          { q: '投票所はどうなるの？', keys: ['投票所', 'どこで投票', '投票する場所'], a: '住民投票は選挙と同じ仕組みで行われ、投票所はこれまでの選挙と同じように地域の施設に設けられます。過去2回の住民投票でも、選挙と同じ投票所が使われました。', link: '#kawaranai-11', label: '「変わらないこと」選挙の投票所' },
          { q: '住民投票はいつあるの？', keys: ['住民投票はいつ', 'いつ投票', '投票日', '4月11日', '投票の時期'], a: '住民投票は2027年4月11日（予定）で、統一地方選挙と同日の実施が想定されています。その前に、2027年2月に大阪府議会・大阪市議会での協定書の承認が必要です。日程は現時点の予定・想定です。', link: '#roadmap', label: 'ロードマップ「実現への歩み」' },
          { q: '特別区はいくつできるの？', keys: ['特別区はいくつ', 'いくつできる', '特別区の数', '何区', '区の名前', '4つの特別区'], a: '特別区は4つです。淀川区・北区・中央区・天王寺区で、今の24行政区がこの4つに再編されます。今の24区は地域自治区として残り、窓口は今の区役所のまま使えます。', link: '#change', label: '構想の中身「何が変わる？」' },
          { q: '自分の区は、どの特別区に入るの？', keys: ['自分の区', 'わたしの区', '何区になる', '区割り', 'どの特別区'], a: '今の24行政区が、どの特別区に入るかは区割りで決まっています。たとえば、此花・西淀川・淀川・東淀川の4区は「淀川区」に、中央・西・港・大正・浪速・住之江・西成の7区は「中央区」に入ります。お住まいの区を選ぶと結果が分かるコーナーもあります。', link: '#myward', label: '「わたしの区はどうなる？」' },
          { q: '特別区はいつから始まるの？', keys: ['いつから', '設置日', '2031', 'スタート', '始まる'], a: '住民投票で可決された場合、準備期間を経て、2031年1月1日に淀川・北・中央・天王寺の4特別区へ移行する想定です。', link: '#roadmap', label: 'ロードマップ「実現への歩み」' },
          { q: '副首都の指定はいつ決まるの？', keys: ['副首都の指定', '国の指定', '指定はいつ'], a: '国の副首都指定については、政府の「基本的考え方」で、2027年6月以降に申請を受け付け、2027年10〜11月に指定、2028年4月ごろに運用を始めるという想定スケジュールが示されています。', link: '#roadmap', label: 'ロードマップ「実現への歩み」' },
          { q: '大阪副首都構想って、そもそも何なの？', keys: ['副首都構想とは', '副首都構想って', '副首都構想', '都構想とは', '都構想って', '副首都とは', '特別区とは', '特別区って', 'そもそも', '簡単に言うと', '何なの'], a: '大阪市を、淀川・北・中央・天王寺の4つの特別区に作り替え、広域の仕事は大阪府に一本化する提案です。あわせて、首都に何かあったときに首都機能の代替・バックアップを担う「副首都」として、国に指定されることを目指します。二重行政の無駄をなくし、成長の果実を住民サービスへ返すことが狙いです。', link: '#concept', label: '構想の中身' },
          { q: '二重行政って何なの？', keys: ['二重行政', '無駄', '重複'], a: '二重行政とは、大阪府と大阪市が似たような仕事を重ねて行い、無駄や対立が生まれる状態です。過去には、WTCとりんくうゲートタワービルの高さ競争（両方とも破綻）などの例がありました。この構想では、広域は府、身近なことは特別区と役割を分けて、この重なりを仕組みとしてなくします。', link: '#concept', label: '構想の中身' },
          { q: 'なぜ都構想が言い出されたの？', keys: ['なぜ言い出した', '言い出した理由', '始まり', 'きっかけ', '橋下', '経緯'], a: '背景には、東京一極集中への危機感、大阪経済の低迷、そして府と市の二重行政の無駄がありました。2008年に橋下徹氏が大阪府知事に就任し、財政再建を進める流れの中で、2010年に都構想が提唱されました。構想が出てきたところからの記録は「ヒストリー（都構想の歩み）」にまとめています。', link: '#history', label: 'ヒストリー（都構想の歩み）' },
          { q: '過去の住民投票の結果はどうだったの？', keys: ['過去の結果', '投票結果', '票数', '投票率', '2015年', '2020年', '前回の結果'], a: '過去の住民投票は、2回とも僅差の否決でした。2015年は賛成694,844票（49.62%）・反対705,585票（50.38%）で、差は10,741票、投票率は66.83%。2020年は賛成675,829票（49.37%）・反対692,996票（50.63%）で、差は17,167票、投票率は62.35%でした（大阪市選挙管理委員会の公表結果）。', link: '#history', label: 'ヒストリー（都構想の歩み）' },
          { q: '議会の承認はいつあるの？', keys: ['両議会', '府議会', '市議会', '議会の承認'], a: '協定書は、2027年2月に大阪府議会と大阪市会の両方で承認を得る必要があります。そのうえで、大阪市民による住民投票（2027年4月11日（予定））で最終的に決まります。', link: '#roadmap', label: 'ロードマップ「実現への歩み」' },
          { q: '都構想には1,340億円もかかるのでは？', keys: ['1340億', '1,340億', '千三百四十億', '高い買い物', '市民を圧迫'], a: 'その「1,340億円」は、2020年の住民投票に向けた当時の案の初期費用として示された数字です。2026年に決まった新しい協定書案の費用とは別のものです。移行に一定のコストがかかること自体は認めたうえで、「一度きりの移行費用」と「二重行政の無駄を払い続けること」のどちらが大きいかで見る必要があります。', link: '#qa-56', label: 'Q&A「都構想には1,340億円もかかるのでは？」' },
          { q: '移行費用は『改革効果額』頼みなのでは？', keys: ['改革効果額で賄う', '効果額頼み', '賄い方', '財源の裏付け', '税金だけでは賄えない'], a: '移行費用を、制度改革で生まれる効果額も含めて賄う考え方は、当時の財政試算の中で最初から示されていたものです。試算は「どのお金で何を賄うか」を含めて公表され、議会でも議論されてきました。ただし試算は前提条件つきの計算で、将来の保証ではありません。なお、この議論ももとは2020年案の試算についてのものです。', link: '#qa-57', label: 'Q&A「移行費用は『改革効果額』頼みなのでは？」' },
          { q: '改革効果額はブラックボックスなのでは？', keys: ['ブラックボックス', '知らされていない', '内訳が分からない', '効果額の中身'], a: '改革効果額の内訳を含む財政試算は、大阪市・副首都推進局が資料として公表し、議会でも質疑が行われてきたものです。反対側のサイト自身が、大阪メトロからのお金や施設の見直しによるお金といった内訳を具体的に挙げて批判できていること自体、内訳が公表されていたことの表れでもあります。', link: '#qa-58', label: 'Q&A「改革効果額はブラックボックスなのでは？」' },
          { q: '特別区の財源は大阪メトロの配当が前提なのでは？', keys: ['メトロの配当', '大阪メトロ', '71億', '配当金', 'メトロ頼み'], a: 'その「71億円」や「配当と税収が1.7倍になる前提」は、2020年案の試算の話です。2026年案では、法人市民税や固定資産税などを府の税とし、その収入の75.1％（2023〜2025年度の平均をもとにした試算）を「特別区財政調整交付金」として特別区に配る仕組みが柱で、特定の会社の配当を当てにする構造ではありません。', link: '#qa-59', label: 'Q&A「特別区の財源は大阪メトロの配当が前提なのでは？」' },
          { q: 'コロナでメトロの業績が悪化したら、特別区の財政は火の車では？', keys: ['火の車', 'ウィズコロナ', '業績が不安定', 'コロナで財政', 'インバウンド低下'], a: 'この主張は「コロナ禍」という2020年時点の前提に立っています。その後、2025年に大阪・関西万博が開かれ、一般来場者は約2,558万人にのぼりました。2026年案の特別区財政は大阪メトロ1社の業績に連動する設計でもありません。景気の影響を受けるのは、今の大阪市の財政も同じです。', link: '#qa-60', label: 'Q&A「コロナでメトロの業績が悪化したら、特別区の財政は火の車では？」' },
          { q: '市民利用施設が廃止・縮減されるのでは？', keys: ['施設の廃止', '施設がなくなる', '17億', '市民利用施設', '縮減'], a: 'その「17億円」も、2020年案の改革効果額の内訳として当時示された数字です。制度が変わった瞬間に施設が一斉に廃止・縮減される決まりはなく、施設をどうするかは設置後の各特別区が地域の実情を見て決めることです。窓口や身近な施設は今の場所で続く前提で、2026年の協定書案は設計されています。', link: '#qa-61', label: 'Q&A「市民利用施設が廃止・縮減されるのでは？」' },
          { q: '子ども医療費助成や敬老パスは見直されるのでは？', keys: ['子ども医療費', '敬老パス', '政令市独自', '独自サービス', '医療費助成'], a: '子ども医療費の助成や高齢者向けの支援は、特別区が担う身近なサービスの中心で、制度変更で自動的に廃止や見直しが決まるものではありません。財源は財政調整の仕組みで配られる設計です。将来にわたって続けるか見直すかを決めるのは、選挙で選ばれた区長と区議会です。', link: '#qa-62', label: 'Q&A「子ども医療費助成や敬老パスは見直されるのでは？」' },
          { q: '職員が足りなくて仕事が回らないのでは？', keys: ['職員不足', '人が足りない', '仕事が回らない', '職員が不足', '人事室'], a: '協定書案では特別区ごとの職員配置の目安が示されています（淀川区約2,400人・北区約3,100人・中央区約3,300人・天王寺区約4,000人、4区あわせて約12,800人）。職員は仕事と一緒に移る設計で、広域の仕事は府へ移るため、特別区の仕事は身近なものに絞られます。移行期の負担に備え、設置は2031年1月1日とされ準備期間が置かれています。', link: '#qa-63', label: 'Q&A「職員が足りなくて仕事が回らないのでは？」' },
          { q: 'お金があるなら生活支援に使うべきでは？', keys: ['生活支援に使うべき', '支援に使うべき', 'お金の使い道', '優先順位', '市民への支援'], a: 'この訴えはコロナ禍のただ中に書かれたものです。制度の見直しと目の前の支援は、どちらか一方しか選べないものではありません。国が副首都指定の想定スケジュール（2027年10〜11月に指定、2028年4月ごろ運用開始）を示した今、大阪側の役割分担の議論には時間の要素も生まれています。', link: '#qa-64', label: 'Q&A「お金があるなら生活支援に使うべきでは？」' },
          { q: '都構想は今本当に必要なの？ 混乱するのでは？', keys: ['今必要なのか', 'なぜ今', '今やる理由', '混乱が生まれる', '混乱する'], a: '「なぜ今なのか」の理由は、国が副首都整備のスケジュールを示し始めたことです。指定の手続きが2027年から動き出す見通しの中で、大阪が役割分担を示せるかが問われています。混乱への備えとして、移行日は2031年1月1日とされ、住民投票（2027年4月11日（予定））から約4年の準備期間が置かれています。窓口は今の区役所の場所で続きます。', link: '#qa-65', label: 'Q&A「都構想は今本当に必要なの？ 混乱するのでは？」' },
          { q: '規制緩和やAI・IoTの活用で解決できるのでは？', keys: ['イノベーション', '規制緩和', 'AI活用', 'IoT', 'アップデート', '縦割り排除'], a: '遠隔診療や防災のデジタル化などの具体策は、どれも大阪の未来に役立つ取り組みで、特別区と府の体制になったあとでも進められます。二者択一ではありません。一方で、誰がどの仕事に責任を持ち、財源をどう分けるかという二重行政の問題は、運用の工夫だけでは解けない制度の問題です。', link: '#qa-66', label: 'Q&A「規制緩和やAI・IoTの活用で解決できるのでは？」' },
          { q: '自民党は都構想に反対なんですか？', keys: ['自民党', '自民は反対', '府連', '市議団', '松川るい', '法定協議会', '参加しない', '森山禎久', '公明党'], a: '「自民党＝全員反対」ではありません。大阪市議団は過去2回に続いて今回も反対の立場を表明していますが、自民党大阪府連の執行部は現時点で「反対」を掲げていません。松川るい府連会長は2026年10月31日、「都構想に賛成、反対というのは古い。大阪をいかに発展させていくか、冷静に考える態度が大事だ」と述べています。府連内には、過去の反対姿勢が「改革に後ろ向き」と受け取られ党勢の衰退を招いたとの見方があると報じられています（産経新聞2026年11月26日）。なお、法定協議会に参加しなかったことについてもQ&Aで補足しています。法定協議会は協定書案を公式に議論し、質問や修正の提案ができる場で、参加しなければ案を問いただす機会を自ら手放すことになり、参加しないまま「維新だけで決めた」「議論が不十分だ」と批判しても、その説得力は弱くなります。', link: '#qa-67', label: 'Q&A「自民党は都構想に反対なんですか？」' },
          { q: '「結論ありき」「時期ありき」という批判は当たっている？', keys: ['結論ありき', '時期ありき', '党利党略', '法定協の進め方', '稚拙な議論'], a: '今回の法定協議会は2026年6月に始まり、16回の会合を重ねて11月26日に協定書案を決めました。前回（2020年）の約3年と比べれば短い期間ですが、過去2回の制度案づくりの議論の蓄積の上に立ったもので、ゼロから作ったものではありません。公明・自民の両会派は自ら参加を見送りました。協定書案の決定はゴールではなく、総務大臣の意見聴取、2027年2月の両議会の議決、住民投票が残っています。結論を出すのは市民です。', link: '#qa-68', label: 'Q&A「『結論ありき』『時期ありきの法定協』という批判は当たっている？」' },
          { q: '二重行政は連携でもう解消されているのでは？', keys: ['二重行政は解消', '解消済み', '連携で解消', 'もう二重行政はない'], a: '連携が進み、重なりの整理が進んだ部分があるのは事実です。ただ、それは「制度として解消された」のではなく、今の知事と市長が同じ方向を向いている間、運用で抑えられている状態です。府市一体条例も条例レベルの取り決めで、知事か市長が代わって方針が変われば元に戻り得ます。問題は「今の人同士がうまくいっているか」ではなく「人が代わっても壊れない仕組みになっているか」です。', link: '#qa-69', label: 'Q&A「府と市の連携で、二重行政はもう解消されているのでは？」' },
          { q: '同日実施で住民投票運動が制限されるのでは？', keys: ['運動が制限', '公職選挙法', '公正性', '同日実施は不公正', '確認団体'], a: '指摘の核心部分は事実として認めます。総務省も国会で、住民投票運動は公職選挙法上の「政治活動」に当たり、大都市法には選挙期間中の適用を外す調整規定がないと答弁しています。ただし、個人の政治活動は規制の対象外で、電話やインターネットでの活動も制限に含まれません。制限を受けるのは、告示後という限られた期間の、政治団体による街頭活動などです。同日実施は現時点では「目指す」と表明されている段階で、正式に決まった日程ではありません。', link: '#qa-70', label: 'Q&A「選挙と住民投票を同日にすると、住民投票運動が制限されて不公正では？」' },
          { q: '「特別市」を目指せばいいのでは？', keys: ['特別市', '政令市の独立', '特別自治市'], a: '特別市は今の地方自治法に存在しない制度です。1947年の地方自治法に一度盛り込まれましたが、一つも実現しないまま1956年の改正で削除されました。副首都の指定は2027年に申し出を受け付けて指定し、2028年4月ごろ運用開始という想定スケジュールが示されており、存在しない制度の法制化を待つ前提では間に合いません。また特別市は市が道府県から独立する制度で、府の中に都道府県級の政府が並び立つ形になり、広域行政を府へ一元化する都構想とは逆方向です。府と市の対立・重なりの構造が制度として固定されることになると考えます。', link: '#qa-71', label: 'Q&A「大阪市を廃止しなくても、『特別市』を目指せばいいのでは？」' },
          { q: '物価高対策や暮らしの応援を優先すべきでは？', keys: ['物価高対策', '暮らしの応援', '生活優先', '物価高'], a: '物価高の中で暮らしへの支援を優先すべきだという訴え自体は、当然のことだと思います。ただ、制度の見直しと当面の生活支援は、どちらか一方しか選べないものではありません。物価高対策や住民サービスは今の府と市の通常の行政として続けられており、都構想の議論がある間も止まるものではありません。特別区になっても身近なサービスの財源は、税源の配分と財政調整の仕組みで確保される設計です。', link: '#qa-72', label: 'Q&A「都構想より、物価高対策や暮らしの応援を優先すべきでは？」' },
          { q: '副首都法は「維新のための法案」なのでは？', keys: ['維新のための', '党利党略の法案', '副首都法への反対'], a: '副首都法は、大阪だけを対象にした法律ではありません。首都機能の代替と経済の発展を担う地域を国が指定するための、要件と手続きを定めた一般の枠組み法です。候補は大阪に限られず、北海道・愛知・福岡も挙がっています。また、この法律は特別区の設置を必須としておらず、政令市を残したまま府市で役割を取り決める「連携協約」のルートも認められています。大阪市を廃止するかどうかは、この法律とは別に、大阪市民の住民投票で決めることです。', link: '#qa-73', label: 'Q&A「副首都法は、都構想を実現させるための『維新のための法案』なのでは？」' },
          { q: '議員の数が半分に減らされるのでは？', keys: ['議員が半分', '議員定数が少ない', '定数が異常', '議員が減る'], a: '数字で見てみます。2026年の協定書案の特別区議会の定数は、淀川区13人・北区17人・中央区18人・天王寺区22人で、4区あわせて70人です。今の大阪市議会の定数は81人ですから、70人は「半分」ではありません。特別区には、それぞれ選挙で選ばれる区長と区議会が置かれます。今の行政区には、選挙で選ばれる区長も議会もありません。', link: '#qa-74', label: 'Q&A「特別区になると、議員の数が半分ほどに減らされるのでは？」' },
          { q: '副首都法は大阪が有利になるよう作られたのでは？', keys: ['大阪が有利', '要件が不公平', '除外される要件', '大阪ありきの制度'], a: '指定の要件は、大きな人口と経済規模、国の出先機関が集まっていること、首都直下地震などの想定区域の外にあること、といった基準で定められています。「大阪」という名前ありきの基準ではなく、首都機能の代替を担える都市の条件を並べたものです。候補には大阪のほか北海道・愛知・福岡も挙がっており、複数の地域が指定されることもあり得ます。どこが指定されるかは、国の手続きの中で決まります。', link: '#qa-75', label: 'Q&A「副首都法は、大阪が有利になるように要件が作られた制度なのでは？」' },
          { q: '南海トラフのリスクがあるのに副首都で大丈夫？', keys: ['南海トラフ', '災害リスク', 'バックアップの実効性'], a: '大阪に南海トラフ地震のリスクがあることは、事実です。その点は否定しません。ただ、副首都の要件が「首都直下地震の想定区域の外」を求めているのは、副首都の第一の役割が「東京が止まったときに、代わりに機能すること」だからです。首都直下地震と南海トラフ地震は別の災害で、要件の趣旨は「首都と同時に機能停止しない場所であること」にあります。大阪自身の南海トラフ対策は、副首都であろうとなかろうと進めなければならない防災課題です。', link: '#qa-76', label: 'Q&A「大阪には南海トラフ地震のリスクがあるのに、副首都の備えとして大丈夫？」' },
          { q: '副首都でも一極集中は解消しないのでは？', keys: ['一極集中', 'ミニ東京', '多極分散'], a: '副首都だけで一極集中が解消する、とまでは言えません。効果の見通しに意見が分かれることは認めます。そのうえで、副首都の指定は大阪一つに限られたものではなく、要件を満たす複数の地域が候補になり得る、多極分散の枠組みです。「ミニ東京を作る」のではなく、「東京が止まっても国が止まらない備え」と「成長の柱を複数持つ国づくり」が目的です。', link: '#qa-77', label: 'Q&A「副首都を作っても東京一極集中は解消しないのでは？」' },
          { q: '副首都の整備に巨額の国費がかかるのでは？', keys: ['巨額の国費', '整備費用', '費用対効果', '副首都利権'], a: '整備にかかる費用の全体像が、現時点で示されていないことは事実です。その点は正直に認めます。ただし、副首都法は整備の枠組みを定める法律で、具体的に何を整備し、いくらかけるかは、今後の基本方針や個別の計画の中で決まり、国会の予算審議を通ります。「巨額の負担になる」という主張の側からも、具体的な金額の根拠は示されていません。検証は、数字が出た段階で冷静に行われるべきだと考えます。', link: '#qa-78', label: 'Q&A「副首都の整備には巨額の国費がかかるのでは？」' },
          { q: '附則で「大阪都」への名称変更が抱き合わせでは？', keys: ['名称変更', '附則', '抱き合わせ', '都への改称'], a: '今回の住民投票で問われるのは、特別区設置協定書への賛否です。府の名称を「都」に変えるかどうかは、その対象ではありません。可決しても大阪府の名前は変わりません。附則で可能になった名称変更も、自動で起きるものではありません。行うとすれば、別途、住民投票で住民の意思を問う仕組みです。名前を変えるかどうかを決めるのも、最終的には住民です。', link: '#qa-79', label: 'Q&A「副首都法の附則で、『大阪都』への名称変更が抱き合わせになっているのでは？」' },
          { q: '「3度目はない」と言ったのに約束違反では？', keys: ['3度目はない', '約束違反', '約束を破った', '発言が変わった'], a: '2020年の住民投票が否決された後、吉村知事が「僕が3度目に挑戦することはありません」と述べたことは事実です。「約束と違う」という批判が出るのは、無理のないことだと思います。その後、2025年に自民党と維新が副首都の法制定で合意し、2026年の出直しダブル選挙を経て、副首都法が成立しました。発言が変わった経緯の評価は、最終的には有権者の判断に委ねられます。今回の住民投票で否決されれば、この協定書案は成立しません。決めるのは、今回も市民です。', link: '#qa-80', label: 'Q&A「知事は2020年の否決後に『3度目はない』と言ったのに、約束違反では？」' },
          { q: '災害対策本部は4箇所にしか置かれなくなるのでは？', keys: ['災害対策本部', '防災体制', '本部は4箇所'], a: 'この言い方には、根拠がありません。2020年の住民投票の際、産経新聞のファクトチェックはこの主張を「根拠不明」と判定しました。制度設計を行った法定協議会では、移行後も今と同じように24の区役所単位で災害対策本部を置く方針が確認され、大阪市の説明資料にも明記されていたからです。2026年の協定書案でも、今の24行政区は「地域自治区」として残り、事務所は今の区役所の場所のままです。最終的な置き方は各特別区の地域防災計画で定まるため断定はしませんが、「4箇所にしか置かれない」と決まった事実はありません。', link: '#qa-81', label: 'Q&A「災害対策本部は、新しい特別区の4箇所にしか置かれなくなるのでは？」' },
          { q: '水道料金が値上げされるって本当？', keys: ['水道料金', '水道料金値上げ'], a: '2020年の住民投票の際、読売新聞のファクトチェックは「水道料金は値上げ」という主張を「誤り」と判定しました。都構想が実現しても水道の供給体制は変わらず、大阪市水道局も「水道料金が値上げされることはなく、特別区で料金のばらつきも生じない」と説明してきたからです。水道料金は事業の経営状況によって決まるもので、大阪市のままであっても将来上がる可能性はあります。制度変更と料金の値上げを直接結びつけるのは、正確ではありません。', link: '#qa-82', label: 'Q&A「都構想が実現すると、水道料金は値上げされるって本当？」' },
          { q: 'プールは24箇所から9箇所に減らされるのでは？', keys: ['プール', '統廃合', 'プールが減る', '市民プール'], a: '「プールが24箇所から9箇所になる」という具体的な統廃合の計画が決まった事実はありません。この数字は、財政試算で示された歳出削減の見通し（最大17億円規模）をめぐる議論から出てきたものです。読売新聞のファクトチェックも「『都構想が実現すると削減される』との主張は言い過ぎだ」と判定しました。施設をどうするかは、設置後の各特別区が地域の実情を見て決めることです。', link: '#qa-83', label: 'Q&A「市民プールは24箇所から9箇所に統廃合されるのでは？」' },
          { q: '市を4つに分けると行政コストが増えるのでは？', keys: ['家を分ける', '行政コスト増', '分割でコスト', '家賃や光熱水費'], a: '移行にコストがかかること自体は、私たちも認めています。ただ、「家を四つに分ける」という比喩は、実際の設計と合いません。特別区の庁舎は新しく4つ建てるのではなく、今ある区役所などの庁舎を使います。職員も、仕事と一緒に移る設計です。比べるべきは、「一度きりの移行費用と、その後の運営」と「今の府市並立の仕組みをこの先も続ける費用」です。', link: '#qa-84', label: 'Q&A「市を4つに分ければ、家を4つに分けるのと同じで行政コストが増えるのでは？」' },
          { q: '府と特別区の二重行政になるだけでは？ 自治は後退しない？', keys: ['置き換わるだけ', '住民自治が後退', '自治権の喪失', '使い道を決められない'], a: '役割分担を分け直す以上、府と特別区の間に調整が必要な場面が残ることは否定しません。ただ、今の府市並立との決定的な違いは、「同じ仕事を2つの役所が両方とも持っている」という構造そのものをなくし、広域は府、身近なことは特別区と、担当を先に決めておく点です。特別区は、選挙で選ばれる区長と区議会を持つ独立した自治体で、条例も予算も自分たちで決められます。財源は税源の配分と財政調整の仕組みで制度として配られるもので、府にお伺いを立てる関係ではありません。', link: '#qa-85', label: 'Q&A「府と特別区の二重行政に置き換わるだけで、住民自治が後退するのでは？」' },
          { q: '対案の「大阪会議」はどうなったの？', keys: ['大阪会議', '大阪戦略調整会議', '対案はどうなった', '話し合いで解消'], a: '2015年の住民投票で都構想が否決された後、自民党が対案として提案した「大阪戦略調整会議」（大阪会議）が、府・大阪市・堺市の条例で設置されました。3首長と各議会の議員、計30人が広域課題を話し合う場でした。しかし、実際に開かれたのは2015年7月から9月にかけての3回だけで、そのうち1回は欠席者が多く定足数を満たさず流会しました。具体的なテーマで結論を出したことはなく、最後の開催は2015年9月28日です。2019年には3議会で廃止条例が可決され、大阪府議会では全会一致でした。', link: '#qa-86', label: 'Q&A「対案として設置された『大阪会議』は、どうなったのですか？」' },
          { q: '「総合区」という対案はどうなったの？', keys: ['総合区', '白紙撤回', '8つの総合区'], a: '総合区は、大阪市を残したまま区の権限を強める制度で、公明党が「24区を8つの総合区に再編する」案を主張し、2017年から法定協議会で特別区案と並んで議論されました。しかし、2019年4月のダブル選挙の後、公明党は特別区の制度案づくりに協力する立場に転じ、総合区案については公明党自身が「2019年に白紙撤回した」と明言しています。総合区は2016年に制度ができて以来、全国の政令指定都市で導入された例が確認されていません。', link: '#qa-87', label: 'Q&A「『総合区』という対案は、どうなったのですか？」' },
          { q: '「おおさか政令市プラン」はどうなったの？', keys: ['おおさか政令市プラン', '政令市プラン', '道州制'], a: '2017年6月5日に自民党大阪府連が発表した対案で、府内の市町村を合併して政令指定市に再編し、府から市町村へ権限と財源を移すという内容でした。将来は府を解消し、道州制への移行も視野に入れるとされていました。ただ、合併の具体的な進め方は明記されず、その後、このプランに基づいて市町村合併や政令市への移行が実現したという経過は確認されていません。', link: '#qa-88', label: 'Q&A「自民党が2017年に出した『おおさか政令市プラン』は、どうなったのですか？」' },
          { q: '「特別市」という対案はどうなったの？', keys: ['特別市はどうなった', '特別市の行方', '特別市は実現'], a: '2019年に自民党大阪市議団が検討を表明した案で、大阪市を府から独立させ、府並みの権限と財源を持たせるというものでした。ただ、実現には地方自治法の改正が必要で、国で法律が作られなければ始まらない案です。検討が報じられた後、制度として実現した経過は確認されていません。', link: '#qa-89', label: 'Q&A「『特別市』という対案は、どうなったのですか？」' },
          { q: 'バーチャル大阪都で十分では？', keys: ['バーチャル大阪都', 'バーチャル', '府市一元化条例', '一元化条例', '脆弱な運営', '制度上の担保', '連携で十分', '松井一郎', '今のまま', '人の組み合わせ', '今のままでええ'], a: '「バーチャル大阪都」は法律上の制度名ではなく、今の大阪府市の体制（今の府市連携）を指す呼び名です。連携で大学・研究所・港湾などの統合が進んだ実績は事実で、「今うまくいっている」という感覚は大切な出発点です。ただ、1つ目に、今の連携は知事と市長が同じ政党で仲が良いという人の組み合わせ頼みで、どちらかが替わったり対立したりすれば崩れかねず、大阪には長く府市対立が続いた歴史があります。2つ目に、連携は任意の協力で制度でも義務でもなく、法的な裏付けがないため、いつでもやめられます。3つ目に、府と市が同じ仕事を二重に持つ二重行政の構造自体は残ったままです。だからこそ、うまくいっている今のうちに、広域は府・身近なことは特別区という役割分担を制度として固定することが確実です。詳しくはQ&A qa-92と、関連するqa-1「同じ政党の人が知事・市長なら、問題ないのでは？」をご覧ください。', link: '#qa-92', label: 'Q&A「バーチャル大阪都で十分では？」' },
          { q: '天王寺区と淀川区は中之島庁舎を使うの？', keys: ['中之島庁舎', '中之島', '間借り', '執務スペース', '庁舎が足りない', '本庁舎', '天王寺区の庁舎', '淀川区の庁舎'], a: 'はい、計画ではそうなっています。淀川区と天王寺区は、区域内の今の庁舎だけでは執務スペースがそれぞれ約1万3千㎡不足するため、不足分を中之島庁舎（今の大阪市役所本庁舎）で確保する計画で、新しい庁舎は建てない整理です（第11回法定協議会資料）。ただし、住民が手続きをする窓口は今の区役所の場所（地域自治区の事務所）に残り、中之島に置かれるのは本庁機能側の執務スペースです。北区と中央区は区域内の庁舎で足りる設計で、中之島を使うのは淀川区と天王寺区だけです。なお資料には、将来の庁舎のあり方について特別区長や区議会を拘束するものではないという注記があります。', link: '#qa-93', label: 'Q&A「天王寺区と淀川区は中之島庁舎を使うの？」' },
          { q: '2020年の住民投票で、反対派はどんな対案を出したの？', keys: ['2020年の対案', '反対派の対案', '対案はあったのか'], a: '2020年は、2015年の「大阪会議」や、その後の「総合区」のような制度の対案は、反対派から統一的には示されませんでした。自民党や共産党などの訴えは、財政見通しへの疑問や住民サービス低下への懸念を理由に、「政令指定都市としての大阪市を存続させる」というものでした。討論会では「市を解体しなくても、府から市への権限委譲で対応できる」という主張もありましたが、具体的な制度案として提示されたものではありませんでした。', link: '#qa-90', label: 'Q&A「2020年の住民投票で、反対派はどんな対案を出したのですか？」' },
          { q: '特別区だと副首都の効力発生が2031年で遅すぎるのでは？', keys: ['効力発生', '2031年', '遅すぎる', '集中推進期間', '先を越される', '先着', '失効しない'], a: '特別区ルートでは、副首都指定の効力発生日は特別区の設置がなされた日と定められているため、大阪では2031年1月1日となり、集中推進期間（2031年3月31日まで）の残りは約3か月という計算は事実です。ただし、期間が終わっても指定は失効しません。法律の附則第3条第2項では、期間が過ぎた後も実施状況を検証して施策に反映させることになっており、指定が解除されるのは要件を満たさなくなった場合だけです（第18条第6項）。指定に数や先着の定めはなく、複数の道府県を同時に指定することも想定されています。連携協約ルートは効力発生が早い想定ですが、二重行政の構造そのものは残ります。', link: '#qa-91', label: 'Q&A「特別区だと副首都の効力発生が2031年で遅すぎるのでは？」' },
          { q: '天王寺動物園や美術館、長居スタジアムなどの大きな施設は誰のものになる？', keys: ['天王寺動物園', '美術館', '長居スタジアム', '大きな施設', '施設の行き先', '財産の承継'], a: '施設がなくなるわけではありません。ただし、施設によって扱いは違います。天王寺動物園は2021年4月1日に地方独立行政法人天王寺動物園へ移管済みで、大阪市立美術館も地方独立行政法人大阪市博物館機構（2019年4月設立）が運営しています。どちらも大阪市の財産ではないため、協定書案の財産・債務目録（大阪市自身の財産・債務の目録）の対象外で、運営は今の法人がそのまま続けます。一方、長居スタジアムのような市の施設は、原則として施設が所在する特別区が承継し、行き先は別表の財産目録で施設ごとに定められています。市内に一か所しかなく利用が複数の区に広がる市の施設は、関係する特別区の間で協議・調整して共同利用する扱いが示されています。水道・下水道・中央卸売市場・港湾といった事業会計の財産は、大阪府がまとめて引き継ぎます。', link: '#qa-94', label: 'Q&A「天王寺動物園や美術館、長居スタジアムなどの大きな施設は誰のものになる？」' },
          { q: '高校はどうなる？', keys: ['高校', '市立高校', '府立高校', '高校の移管', '桜宮'], a: '大阪市立の高校21校は、水都国際のような中高一貫校を含め、2022年4月に大阪府へ移管され、今は府立高校です。移管の際、土地や建物は市から府へ無償譲渡され、運営費は府が負担する形になりました。今回の特別区設置で新たに変わるのは、小中学校の設置・運営が大阪市から特別区へ移る点です。', link: '#qa-95', label: 'Q&A「高校はどうなる？」' },
          { q: '市営住宅はどうなる？ 家賃や減免は変わる？', keys: ['市営住宅', '家賃', '減免', '公営住宅', '特別区営住宅'], a: '市営住宅は、所在する特別区が引き継ぎ、「特別区営住宅」として続く設計です。家賃は公営住宅法に基づき、入居者の収入などに応じて決まる仕組みで、運営する自治体が変わった当日に一律で上がるものではありません。家賃の減免などの具体的な扱いは、引き継いだ各特別区が条例や規則で定めていくことになります。', link: '#qa-96', label: 'Q&A「市営住宅はどうなる？ 家賃や減免は変わる？」' },
          { q: '児童相談所はどこが持つの？', keys: ['児童相談所', '児相', '虐待', '子育て相談'], a: '児童相談所は、子育てや虐待への対応など家庭に近い相談機関で、法定協議会の事務分担の整理では、保健所や生活保護、保育などと並んで特別区が担う身近な事務に位置づけられています。法律の上でも特別区は児童相談所を設置でき、東京都の特別区では区立の児童相談所が順次開設されています。', link: '#qa-97', label: 'Q&A「児童相談所はどこが持つの？」' },
          { q: '地下鉄・市バス（大阪メトロ）はどうなる？ 運賃は？', keys: ['地下鉄', '市バス', '大阪メトロ', 'Osaka Metro', '運賃', 'メトロの株式'], a: '大阪メトロは、2018年4月に大阪市交通局から大阪市高速電気軌道株式会社（Osaka Metro）に移った、今は大阪市が株式の100％を持つ会社です。協定書案では、この株式は4つの特別区で等分して引き継ぐことになっています。運賃は鉄道事業法などの手続きのもとで会社が決めるもので、都構想によって自動的に上がる・下がる仕組みではありません。', link: '#qa-98', label: 'Q&A「地下鉄・市バス（大阪メトロ）はどうなる？ 運賃は？」' },
          { q: '大阪市の財産や借金（債務）はどう分けられる？', keys: ['財産', '借金', '債務', '市債', '財産の分け方', '償還負担金'], a: '協定書案の総括表では、一般会計などの財産12兆6,088億円のうち8兆9,617億円を4つの特別区と広域連合が、3兆6,471億円を大阪府が引き継ぎます。事業会計の財産（2兆1,155億円）は府がまとめて引き継ぎます。市債の残高2兆7,569億円はほぼ全額の2兆7,550億円を府が引き継ぎ、返済にかかる費用は、一般会計などの市債では特別区が65％、府が35％を負担する計算です（2024年度の残高で算定）。', link: '#qa-99', label: 'Q&A「大阪市の財産や借金（債務）はどう分けられる？」' },
          { q: '設置コスト（初期費用・毎年の経費）はいくらかかるの？', keys: ['設置コスト', '初期費用', '初期コスト', 'ランニングコスト', '624億円', '経費'], a: '2026年の案では、初期コスト624億円、毎年のランニングコスト80億円と試算されています。初期コストの内訳は、システム改修経費が561億円と約9割を占め、庁舎改修費が48億円、移転経費が5億円などです。2020年の試算（初期241億円・ランニング年30億円）から増えた理由として、府市はシステムの規模の拡大やエンジニアの人件費の高騰、物価高などを挙げています。', link: '#qa-100', label: 'Q&A「設置コスト（初期費用・毎年の経費）はいくらかかるの？」' },
          { q: '住民投票に投票率の条件（成立要件）はないの？ 僅差でも決まるの？', keys: ['投票率の条件', '成立要件', '投票率', '僅差', '過半数'], a: '大都市法には、投票率が何％以上でなければ成立しないという要件は定められていません。有効投票の過半数の賛成があれば、府と市は共同で総務大臣へ特別区の設置を申請できます。過去2回もこの仕組みで行われ、投票率は66.83％（2015年）と62.35％（2020年）、賛否の差は約1万票と約1.7万票の僅差でしたが、結果はそのまま確定しました。', link: '#qa-101', label: 'Q&A「住民投票に投票率の条件（成立要件）はないの？ 僅差でも決まるの？」' },
          { q: '住民投票は何回までやれるの？ 法律に回数制限や冷却期間はある？', keys: ['何回まで', '回数制限', '冷却期間', '何度も', '3回目', '蒸し返す'], a: '大都市法には、住民投票の回数の上限や「一度否決されたら何年間はできない」という冷却期間の定めはありません。ただし、実施のたびに法定協議会で協定書を作り直し、両議会の承認を得るという重い手続きをすべて踏む必要があります。', link: '#qa-102', label: 'Q&A「住民投票は何回までやれるの？ 法律に回数制限や冷却期間はある？」' },
          { q: '大阪市以外の周辺市も特別区になれるの？', keys: ['周辺市', '堺市', '東大阪市', '関係市町村', '他の市も特別区'], a: '仕組みの上では可能です。大都市法では、指定都市以外の関係市町村も、隣接する指定都市が特別区の設置を申請する場合に限って、自らも特別区の設置を申請できるとされています。実際に加わるには、法定協議会への参加、議会の承認、住民投票の手続きを別途踏む必要があります。今回の協定書案と住民投票の対象は大阪市のみです。', link: '#qa-103', label: 'Q&A「大阪市以外の周辺市も特別区になれるの？」' },
          { q: '特別区と副首都は、分けて問うべきでは？', keys: ['分けて問う', '一括で問う', '束ねる', 'パッケージ', '別々に投票', '副首都も投票', '選択の自由'], a: '住民投票で問われるのは特別区設置協定書への賛否で、副首都の指定は副首都法に基づいて国が決める手続きです。住民投票で副首都への賛否を問う仕組みは、法律にありません。副首都かどうかは住民の賛否が及ぶ範囲の外にある話で、東京が首都であることを地元の住民投票で否定できないのと同じ構造です。その上で、特別区の設置は副首都を安定的に進めるための一つの道です。連携協約の道は、要件を満たさなくなれば指定を取り消されることがありますが（副首都法第18条第6項）、特別区の道は首長が替わっても制度として残ります。', link: '#qa-104', label: 'Q&A「特別区と副首都は、分けて問うべきでは？」' },
          { q: '連携協約の方が「早い・安い・うまい」と聞いたけど？', keys: ['連携協約', '早い安いうまい', '効力発生が早い', '分割コスト', '後戻りできる', '柔軟な体制', '他の副首都と同時'], a: '「早い」は一部そのとおりで、連携協約ルートの効力発生は2028年4月ごろと想定され、特別区ルート（2031年1月1日）より早くなります。ただし、副首都の指定に先着順や数の上限はなく、複数の地域の同時指定も想定されているため、「他の副首都と同時に進められる」は連携協約だけの利点ではありません。また、連携協約が解消されるなどして要件を満たさなくなれば、指定は取り消されることがあります（副首都法第18条第6項）。「安い」についても、特別区の設置コストは2026年の協定書案で初期624億円ですが、連携協約ルートも共同の組織や調整会議（指定都市都道府県調整会議は年度2回以上）を運用し続ける仕組みで、調整が止まれば停滞そのものが損失になります。比べるべきは、速さや目先の費用だけでなく、首長が替わっても続く体制かどうかです。', link: '#qa-105', label: 'Q&A「連携協約の方が『早い・安い・うまい』と聞きましたが？」' },
          { q: '政令市（今の大阪市）と特別区では、権限はどう違うの？', keys: ['政令市', '指定都市', '権限', '格下げ', '権限の違い', '事務分担', '仕事の分担'], a: '今の大阪市は政令市（指定都市）で、ふつうの市の仕事に加えて、本来は都道府県が担う仕事のかなりの部分も地方自治法の特例で任されているため、大阪府と仕事が重なりやすい仕組みです。特別区は、法律では原則として『市』と同じ仕事を担う基礎自治体で、広域の仕事は大阪府に一元化されるため、権限は住民に身近な行政に絞られます。2026年の協定書案では、大阪府が成長戦略・拠点まちづくり・上下水道・消防・港湾などを、特別区が福祉・子育て・保健所・小中学校・窓口サービス・ごみの収集などを担います。政令市から特別区への変更は、権限の『格下げ』ではなく、広域の仕事と身近な仕事の分け直しです。', link: '#qa-106', label: 'Q&A「政令市（今の大阪市）と特別区では、権限はどう違うの？」' },
          { q: '国民健康保険や介護保険の保険料は、特別区ごとにバラバラになるの？', keys: ['国民健康保険', '国保', '介護保険', '保険料', 'バラバラ', '広域連合', '保険料のばらつき'], a: '介護保険は、4つの特別区が共同で『大阪特別区介護保険広域連合（仮称）』を作り、設置の日から介護保険事業を共同で実施します。法定協議会の説明資料には『特別区間の保険料のばらつきを生じさせないため』と明記されており、区ごとに保険料がバラバラにならない仕組みです。国民健康保険は、財政運営を大阪府が担い、保険料の賦課・徴収などの実務を特別区が担う分担で、2018年度から続く国保の都道府県単位化（財政運営は都道府県、実務は市町村）と同じ枠組みです。なお、保険料の具体的な金額は、今後の制度運営の中で決まっていくため、現時点でいくらになるかは断定できません。', link: '#qa-107', label: 'Q&A「国民健康保険や介護保険の保険料は、特別区ごとにバラバラになるの？」' }
        ];
