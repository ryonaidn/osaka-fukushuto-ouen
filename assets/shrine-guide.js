/* 大阪観光ガイド「大阪の神社お寺」セクション：
   社寺データ（大阪府1,440件）の一覧。データ本体（shrine-data.js）は
   セクションが見えた時点で遅延読み込みする。
   あわせて「今日のおすすめ神社仏閣」（季節寄せ・約10件）と、ぐるりんの部屋の
   応援おみくじ向け「今日のおすすめスポット＋即席モデルコース」（window.__omikujiExtras）を提供する。 */
(function () {
  'use strict';

  var REGIONS = {
    city: '大阪市内', sakai: '堺市', hokusetsu: '北摂・北河内', chukawachi: '中河内',
    minamikawachi: '南河内', senshu: '泉州'
  };
  var REGION_ORDER = ['city', 'sakai', 'hokusetsu', 'chukawachi', 'minamikawachi', 'senshu'];
  var TAG_LABEL = { sakura: '桜', kouyou: '紅葉', ume: '梅', ajisai: 'あじさい', midori: '新緑', botan: '牡丹', fuji: '藤', shakunage: '石楠花' };
  var PAGE = 60;

  var DATA = null, loading = null;
  var curQ = '', curKind = 'all', curRegion = 'all', shown = PAGE;

  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function hav(a, b) {
    if (window.__tourHav) return window.__tourHav(a, b);
    var R = 6371, dLa = (b.la - a.la) * Math.PI / 180, dLn = (b.ln - a.ln) * Math.PI / 180;
    var h = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a.la * Math.PI / 180) * Math.cos(b.la * Math.PI / 180) * Math.sin(dLn / 2) * Math.sin(dLn / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function loadData() {
    if (DATA) return Promise.resolve(DATA);
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'shrine-data.js?v=668';
      s.onload = function () { DATA = window.SHRINE_DATA; if (DATA) res(DATA); else rej(new Error('no data')); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return loading;
  }
  /* レコード → 表示・計算用オブジェクト */
  function rec(i) {
    var r = DATA.spots[i];
    return { idx: i, id: 100000 + i, n: r[0], kind: r[1], muni: r[2], region: r[3], la: r[4], ln: r[5], st: r[6], hl: r[7], deity: r[8], benefits: r[9], tags: r[10] ? r[10].split(',') : [] };
  }
  function mapsLink(o) {
    return 'https://www.google.com/maps/search/?api=1&query=' + o.la + ',' + o.ln;
  }
  function pickBtn(o, cls) {
    var on = window.__tourExtHas && window.__tourExtHas(o.id);
    return '<button type="button" class="tour-pick shrine-pick' + (on ? ' on' : '') + '" data-spick="' + o.idx + '">' + (on ? '選択中 ✓（経路プラン）' : '＋ 選ぶ（経路プラン）') + '</button>';
  }
  function itemHTML(o, withPick) {
    var h = '<div class="shrine-item" id="shrine-item-' + o.idx + '">'
      + '<p class="tour-name"><span class="shrine-kind ' + (o.kind === 0 ? 's' : 't') + '">' + (o.kind === 0 ? '神社' : 'お寺') + '</span>' + esc(o.n)
      + ' <span class="tour-ward">（' + esc(o.muni) + '）</span>'
      + o.tags.map(function (t) { return '<span class="shrine-tag">' + esc(TAG_LABEL[t] || t) + '</span>'; }).join('') + '</p>';
    if (o.st) h += '<p class="tour-station">最寄り駅：' + esc(o.st) + '</p>';
    if (o.hl) h += '<p class="tour-point">' + esc(o.hl) + '</p>';
    var sub = [];
    if (o.deity) sub.push((o.kind === 0 ? '祭神' : '本尊') + '：' + esc(o.deity));
    if (o.benefits) sub.push('ご利益：' + esc(o.benefits));
    if (sub.length) h += '<p class="shrine-sub">' + sub.join(' ／ ') + '</p>';
    h += '<p class="shrine-btns"><a class="shrine-maplink" href="' + mapsLink(o) + '" target="_blank" rel="noopener">地図で見る</a>'
      + (withPick ? pickBtn(o) : '') + '</p></div>';
    return h;
  }
  function syncPickButtons() {
    document.querySelectorAll('.shrine-pick').forEach(function (b) {
      var o = rec(Number(b.getAttribute('data-spick')));
      var on = window.__tourExtHas && window.__tourExtHas(o.id);
      b.classList.toggle('on', !!on);
      b.textContent = on ? '選択中 ✓（経路プラン）' : '＋ 選ぶ（経路プラン）';
    });
  }

  /* ---------- 季節とおすすめ ---------- */
  function seasonOf(d) {
    var m = d.getMonth() + 1;
    if (m === 3 || m === 4) return { label: '春（桜）のおすすめ', tags: ['sakura'] };
    if (m === 5) return { label: '新緑と花（牡丹・藤・石楠花）のおすすめ', tags: ['botan', 'fuji', 'shakunage', 'midori', 'sakura'] };
    if (m === 6 || m === 7) return { label: '初夏（あじさい・新緑）のおすすめ', tags: ['ajisai', 'midori'] };
    if (m === 8 || m === 9) return { label: '夏のおすすめ', tags: ['midori'] };
    if (m === 10 || m === 11) return { label: '秋（紅葉）のおすすめ', tags: ['kouyou'] };
    if (m === 12) return { label: '冬のおすすめ', tags: ['kouyou', 'ume'] };
    return { label: '冬〜早春（梅）のおすすめ', tags: ['ume'] };
  }
  /* 季節タグのある社寺を、見どころ・駅情報のある順に並べ、日替わりで少し回して約10件。
     足りない分は代表社寺（DATA.rep）で補う。 */
  function todayPicks(d) {
    var season = seasonOf(d);
    var pool = [];
    DATA.spots.forEach(function (r, i) {
      var tags = r[10] ? r[10].split(',') : [];
      if (tags.some(function (t) { return season.tags.indexOf(t) >= 0; })) pool.push(i);
    });
    pool.sort(function (a, b) {
      var ra = DATA.spots[a], rb = DATA.spots[b];
      var sa = (ra[7] ? 2 : 0) + (ra[6] ? 1 : 0), sb = (rb[7] ? 2 : 0) + (rb[6] ? 1 : 0);
      return sb - sa;
    });
    var day = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
    var picks = [];
    if (pool.length) {
      var off = day % pool.length;
      for (var k = 0; k < Math.min(10, pool.length); k++) picks.push(pool[(off + k) % pool.length]);
    }
    for (var j = 0; j < DATA.rep.length && picks.length < 10; j++) {
      if (picks.indexOf(DATA.rep[j]) < 0) picks.push(DATA.rep[j]);
    }
    return { season: season, picks: picks };
  }
  function renderToday() {
    var el = document.getElementById('shrine-today-list');
    var labelEl = document.getElementById('shrine-today-label');
    if (!el) return;
    var t = todayPicks(new Date());
    if (labelEl) labelEl.textContent = t.season.label;
    el.innerHTML = t.picks.map(function (i) { return itemHTML(rec(i), true); }).join('');
  }

  /* ---------- 一覧（検索・絞り込み） ---------- */
  function filteredIdx() {
    var q = curQ.trim().toLowerCase();
    var out = [];
    DATA.spots.forEach(function (r, i) {
      if (curKind !== 'all' && r[1] !== Number(curKind)) return;
      if (curRegion !== 'all' && r[3] !== curRegion) return;
      if (q) {
        var hay = (r[0] + ' ' + r[2] + ' ' + r[6] + ' ' + r[8] + ' ' + r[9]).toLowerCase();
        if (hay.indexOf(q) < 0) return;
      }
      out.push(i);
    });
    return out;
  }
  function renderList() {
    var box = document.getElementById('shrine-results');
    var countEl = document.getElementById('shrine-count');
    var moreBtn = document.getElementById('shrine-more');
    if (!box) return;
    var idx = filteredIdx();
    if (countEl) countEl.textContent = idx.length + '件（全' + DATA.spots.length + '件中）';
    if (!idx.length) {
      box.innerHTML = '<p>条件に合う社寺が見つかりませんでした。検索のことばや絞り込みを変えてみてください。</p>';
      if (moreBtn) moreBtn.hidden = true;
      return;
    }
    box.innerHTML = idx.slice(0, shown).map(function (i) { return itemHTML(rec(i), true); }).join('');
    if (moreBtn) moreBtn.hidden = idx.length <= shown;
  }
  function renderChips() {
    var kindEl = document.getElementById('shrine-kind-chips');
    var regEl = document.getElementById('shrine-region-chips');
    if (kindEl) {
      kindEl.innerHTML = [['all', 'すべて'], ['0', '神社'], ['1', 'お寺']].map(function (k) {
        return '<button type="button" class="tour-chip' + (curKind === k[0] ? ' active' : '') + '" data-kind="' + k[0] + '">' + k[1] + '</button>';
      }).join('');
    }
    if (regEl) {
      var counts = {};
      DATA.spots.forEach(function (r) { counts[r[3]] = (counts[r[3]] || 0) + 1; });
      var h = '<button type="button" class="tour-chip' + (curRegion === 'all' ? ' active' : '') + '" data-region="all">全エリア</button>';
      REGION_ORDER.forEach(function (k) {
        h += '<button type="button" class="tour-chip' + (curRegion === k ? ' active' : '') + '" data-region="' + k + '">' + REGIONS[k] + '（' + (counts[k] || 0) + '）</button>';
      });
      regEl.innerHTML = h;
    }
  }

  var inited = false;
  function init() {
    if (inited) return; inited = true;
    loadData().then(function () {
      /* 保存済みの社寺選択を経路プランへ復元 */
      try {
        (JSON.parse(localStorage.getItem('osaka-tour-sel') || '[]')).forEach(function (id) {
          if (id >= 100000 && DATA.spots[id - 100000] && window.__tourExtRegister) {
            var o = rec(id - 100000);
            window.__tourExtRegister({ id: o.id, n: o.n, la: o.la, ln: o.ln });
          }
        });
      } catch (e) {}
      renderToday();
      renderChips();
      var qEl = document.getElementById('shrine-q');
      if (qEl) qEl.addEventListener('input', function () { curQ = qEl.value; shown = PAGE; renderList(); });
      var moreBtn = document.getElementById('shrine-more');
      if (moreBtn) moreBtn.addEventListener('click', function () { shown += PAGE; renderList(); });
    }).catch(function () {
      var box = document.getElementById('shrine-results');
      if (box) box.innerHTML = '<p>社寺データを読み込めませんでした。通信環境を確認して、ページを開き直してみてください。</p>';
    });
  }

  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-spick]');
    if (p) {
      if (!DATA) return;
      var o = rec(Number(p.getAttribute('data-spick')));
      if (window.__tourExtToggle) {
        window.__tourExtToggle({ id: o.id, n: o.n, la: o.la, ln: o.ln });
        syncPickButtons();
        var pl = document.getElementById('tour-planner');
        if (pl) { /* 選択は下の経路プランに集まる旨を軽く知らせる */ }
      }
      return;
    }
    var kc = e.target.closest('[data-kind]');
    if (kc && kc.closest('#shrine-kind-chips')) { curKind = kc.getAttribute('data-kind'); shown = PAGE; renderChips(); renderList(); return; }
    var rc = e.target.closest('[data-region]');
    if (rc && rc.closest('#shrine-region-chips')) { curRegion = rc.getAttribute('data-region'); shown = PAGE; renderChips(); renderList(); return; }
    if (e.target.closest('[data-unpick]') || (e.target && e.target.id === 'tour-clear-btn')) {
      setTimeout(syncPickButtons, 60);
    }
  });

  /* ---------- おみくじ用：おすすめスポット＋即席モデルコース ---------- */
  function combinedPool() {
    var pool = [];
    (window.__TOUR_SPOTS || []).forEach(function (s) { pool.push({ n: s.n, gname: s.n, la: s.la, ln: s.ln }); });
    DATA.spots.forEach(function (r, i) {
      pool.push({ n: r[0], gname: r[0] + ' ' + r[2], la: r[4], ln: r[5], shrineIdx: i });
    });
    return pool;
  }
  window.__omikujiExtras = function (ds, els) {
    loadData().then(function () {
      var t = todayPicks(new Date());
      var h = hashStr('omikuji-spot:' + ds);
      var startIdx = t.picks[h % t.picks.length];
      var start = rec(startIdx);
      if (els.spot) {
        els.spot.innerHTML = '今日のおすすめスポット：<strong>' + esc(start.n) + '</strong>（' + esc(start.muni) + (start.st ? '／最寄り駅：' + esc(start.st) : '') + '）';
        els.spot.hidden = false;
      }
      if (els.course) {
        var pool = combinedPool();
        var used = { '': true };
        var route = [{ n: start.n, gname: start.n + ' ' + start.muni, la: start.la, ln: start.ln }];
        used[start.n + '@' + start.la + ',' + start.ln] = true;
        for (var step = 0; step < 2; step++) {
          var cur = route[route.length - 1];
          var best = null, bd = Infinity;
          pool.forEach(function (p) {
            var key = p.n + '@' + p.la + ',' + p.ln;
            if (used[key]) return;
            var d = hav(cur, p);
            if (d < bd) { bd = d; best = p; }
          });
          if (!best) break;
          used[best.n + '@' + best.la + ',' + best.ln] = true;
          route.push(best);
        }
        var total = 0, lis = '';
        route.forEach(function (s, i) {
          var leg = i ? hav(route[i - 1], s) : 0; total += leg;
          lis += '<li><strong>' + esc(s.n) + '</strong>' + (i ? ' <span class="tour-leg">（前から約' + leg.toFixed(1) + 'km）</span>' : ' <span class="tour-leg">（出発）</span>') + '</li>';
        });
        var names = route.map(function (s) { return encodeURIComponent(s.gname); });
        var gurl = 'https://www.google.com/maps/dir/?api=1&origin=' + names[0] + '&destination=' + names[names.length - 1]
          + (names.length > 2 ? '&waypoints=' + names.slice(1, -1).join('%7C') : '') + '&travelmode=transit';
        els.course.innerHTML = '<p class="omikuji-course-title">ぐるりんの即席モデルコース（おすすめスポットから近い順）</p><ol>' + lis + '</ol>'
          + '<p>スポット間の合計 約' + total.toFixed(1) + 'km（直線距離の目安です）</p>'
          + '<p><a href="' + gurl + '" target="_blank" rel="noopener">Googleマップで経路を確認する（公共交通）</a></p>';
        els.course.hidden = false;
      }
    }).catch(function () {});
  };

  /* ---------- 遅延読み込みの起動 ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var sec = document.getElementById('break-shrine');
    if (!sec) { init(); return; }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { init(); io.disconnect(); } });
      }, { rootMargin: '400px' });
      io.observe(sec);
    } else { init(); }
    var tgl = document.getElementById('shrine-open-btn');
    var brw = document.getElementById('shrine-browser');
    if (tgl && brw) {
      tgl.addEventListener('click', function () {
        var open = brw.hidden;
        brw.hidden = !open;
        tgl.textContent = open ? '社寺の一覧を閉じる' : '社寺の一覧を開く（検索・絞り込み）';
        tgl.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          init();
          if (DATA) renderList();
          else loadData().then(function () { renderList(); });
        }
      });
    }
  });
})();
