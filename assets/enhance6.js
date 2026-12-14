/* 既存6分野の強化ツールバー（2026-12-15）
   新聞／一枚絵／判定所／ポッドキャスト／マンガ／動画の各ページに、
   切り抜き・保存・拡散・検索への導線と小さな実機能を追加する。 */
(function () {
  'use strict';
  var page = (location.pathname.split('/').pop() || 'index.html');
  var KIND = {
    'shimbun.html': 'shimbun', 'onepage.html': 'onepage',
    'taian.html': 'taian', 'hanron-search.html': 'taian',
    'podcast-article.html': 'podcast', 'manga.html': 'manga',
    'video.html': 'video'
  }[page];
  if (!KIND) return;

  var css = '.e6bar{margin:18px auto;max-width:960px;padding:14px 16px;border:2px solid #0b6b4f;border-radius:14px;background:rgba(11,107,79,.06)}'
    + '.e6bar h2{margin:0 0 8px;font-size:1.05rem}'
    + '.e6bar .e6row{display:flex;flex-wrap:wrap;gap:8px}'
    + '.e6bar a,.e6bar button{display:inline-block;padding:9px 14px;border-radius:999px;border:1px solid #0b6b4f;background:#fff;color:#0b6b4f;font-weight:700;text-decoration:none;cursor:pointer;font-size:.92rem}'
    + '.e6bar a:hover,.e6bar button:hover{background:#0b6b4f;color:#fff}'
    + '.e6bar input{flex:1 1 200px;padding:9px 12px;border-radius:999px;border:1px solid #999;font-size:1rem}'
    + '.e6bar .e6note{margin:8px 0 0;font-size:.85rem;opacity:.85}'
    + '.e6bar .e6res{margin:10px 0 0;padding:0;list-style:none}'
    + '.e6bar .e6res li{margin:6px 0}'
    + '@media (prefers-color-scheme:dark){.e6bar a,.e6bar button{background:#17352b;color:#bfe8d8}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  function shareText(title) {
    return '🏯 ' + title + ' #大阪副首都構想 #都構想 #大阪';
  }
  function copyBtn(label, getText) {
    var b = el('<button type="button">' + label + '</button>');
    b.addEventListener('click', function () {
      var t = getText();
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = 'コピーしました'; setTimeout(function () { b.textContent = label; }, 1600); });
    });
    return b;
  }
  function link(href, label) { return el('<a href="' + href + '">' + label + '</a>'); }

  var bar = el('<section class="e6bar" aria-label="強化ツールバー"></section>');
  var row = el('<div class="e6row"></div>');
  var note = '';

  if (KIND === 'shimbun') {
    bar.appendChild(el('<h2>📰 新聞を切り抜いて拡散</h2>'));
    row.appendChild(link('kirinuki.html', '✂️ 切り抜き風カードを作る'));
    row.appendChild(link('shimbun-search.html', '🔎 新聞アーカイブ検索'));
    row.appendChild(link('material-zip.html', '📦 まとめて保存（ZIP）'));
    row.appendChild(link('share-kit.html', '📣 拡散キット'));
    row.appendChild(copyBtn('📋 最新号の見出しをコピー', function () {
      var d = window.SHIMBUN_DATA && window.SHIMBUN_DATA[0];
      return d ? shareText('副首都新聞 ' + (d.label || '') + '「' + d.headline + '」') + '\n' + location.href : shareText(document.title) + '\n' + location.href;
    }));
    note = '紙面画像・PDFの保存ボタンは各号の下にもあります。転載可・拡散歓迎です。';
  }

  if (KIND === 'onepage') {
    bar.appendChild(el('<h2>🖼️ 一枚絵をまとめて使う</h2>'));
    row.appendChild(link('material-zip.html', '📦 まとめて保存（ZIP）'));
    row.appendChild(link('sns-size.html', '📐 SNS用サイズに変換'));
    row.appendChild(link('kirinuki.html', '✂️ 切り抜き風カードを作る'));
    row.appendChild(link('material-search.html', '🔎 素材検索'));
    var dl = el('<button type="button">⬇ 表示中の一枚絵を順に保存</button>');
    dl.addEventListener('click', function () {
      var imgs = Array.prototype.slice.call(document.querySelectorAll('img')).filter(function (i) {
        return i.naturalWidth >= 600 && i.getBoundingClientRect().height > 0;
      }).slice(0, 12);
      if (!imgs.length) { dl.textContent = '表示中の画像がありません'; return; }
      imgs.forEach(function (img, idx) {
        setTimeout(function () {
          fetch(img.currentSrc || img.src).then(function (r) { return r.blob(); }).then(function (b) {
            var a = document.createElement('a');
            a.href = URL.createObjectURL(b);
            a.download = (img.alt || 'onepage-' + (idx + 1)).replace(/[\\/:*?"<>|]/g, '') + '.png';
            document.body.appendChild(a); a.click(); a.remove();
          }).catch(function () { window.open(img.src, '_blank'); });
        }, idx * 700);
      });
      dl.textContent = imgs.length + '枚の保存を始めました';
    });
    row.appendChild(dl);
    note = '検索・ジャンル絞り込み・並び替えは上の欄から。転載可・拡散歓迎です。';
  }

  if (KIND === 'taian') {
    bar.appendChild(el('<h2>⚖️ 反論をカードにして拡散</h2>'));
    row.appendChild(link('hanron-search.html', '🔎 反論検索'));
    row.appendChild(link('kirinuki.html', '✂️ 判定カード（切り抜き風）を作る'));
    row.appendChild(link('taian-check.html', '🧾 反対派の対案チェック'));
    row.appendChild(copyBtn('📋 このページの拡散文をコピー', function () {
      return shareText('反対派の主張、判定所で確かめました') + '\n' + location.href;
    }));
    note = '主張ごとの判定・根拠は各カードから。転載可・拡散歓迎です。';
  }

  if (KIND === 'podcast') {
    bar.appendChild(el('<h2>🎙️ 文字起こしを検索・切り抜き</h2>'));
    var input = el('<input type="search" placeholder="文字起こしの中の言葉で検索（例：財政調整）" aria-label="文字起こし検索">');
    var btn = el('<button type="button">検索</button>');
    var res = el('<ul class="e6res"></ul>');
    function search() {
      var q = input.value.trim(); res.innerHTML = '';
      if (!q) return;
      if (!window.PODCAST_TRANSCRIPTS) {
        res.appendChild(el('<li>文字起こしを読み込んでいます…</li>'));
        var sc = document.createElement('script');
        sc.src = 'podcast-transcripts.js?v=46000';
        sc.onload = search; document.body.appendChild(sc); return;
      }
      var data = window.PODCAST_TRANSCRIPTS || {};
      var hits = [];
      Object.keys(data).forEach(function (no) {
        var lines = (data[no] && data[no].lines) || [];
        for (var i = 0; i < lines.length; i++) {
          if (lines[i].indexOf(q) !== -1) { hits.push({ no: no, line: lines[i] }); break; }
        }
      });
      if (!hits.length) { res.appendChild(el('<li>見つかりませんでした（第2回は台本未納品のため文字起こし未収載です）</li>')); return; }
      hits.slice(0, 20).forEach(function (h) {
        var li = el('<li></li>');
        var a = el('<a href="podcast-article.html?no=' + h.no + '">第' + h.no + '回</a>');
        li.appendChild(a);
        li.appendChild(document.createTextNode(' …' + h.line.slice(0, 80) + '…'));
        res.appendChild(li);
      });
    }
    btn.addEventListener('click', search);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') search(); });
    row.appendChild(input); row.appendChild(btn);
    row.appendChild(link('kirinuki.html', '✂️ 切り抜き風カードを作る'));
    row.appendChild(link('audio-player.html', '🎧 連続再生'));
    bar.appendChild(row); bar.appendChild(res);
    note = '第2回は台本未納品のため文字起こし未収載です。音声の保存ボタンは再生欄の下にあります。';
    bar.appendChild(el('<p class="e6note">' + note + '</p>'));
    insert(); return;
  }

  if (KIND === 'manga') {
    bar.appendChild(el('<h2>📚 まとめ読み・1コマ共有</h2>'));
    row.appendChild(link('kirinuki.html', '✂️ 1コマ切り抜き風カードを作る'));
    row.appendChild(link('material-zip.html', '📦 まとめて保存（ZIP）'));
    row.appendChild(link('material-search.html', '🔎 素材検索'));
    var cont = el('<button type="button">▶ 最新話から続けて読む</button>');
    cont.addEventListener('click', function () {
      var imgs = document.querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        if (imgs[i].naturalWidth >= 600) { imgs[i].scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      }
    });
    row.appendChild(cont);
    note = '各話の画像には保存・拡散ボタンが付いています。転載可・拡散歓迎です。';
  }

  if (KIND === 'video') {
    bar.appendChild(el('<h2>🎬 章分け・切り抜き・Shorts</h2>'));
    [['⏮ 冒頭', 0], ['▶ 中盤', 0.4], ['⏭ まとめ', 0.8]].forEach(function (pair) {
      var b = el('<button type="button">' + pair[0] + 'へ</button>');
      b.addEventListener('click', function () {
        var v = document.querySelector('video');
        if (v && v.duration) { v.currentTime = v.duration * pair[1]; v.play(); v.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        else { b.textContent = '動画を選んでから押してください'; }
      });
      row.appendChild(b);
    });
    row.appendChild(link('kirinuki.html', '✂️ 切り抜き風カードを作る'));
    row.appendChild(el('<a href="https://www.youtube.com/@osaka_fukushuto/shorts" target="_blank" rel="noopener">📱 YouTube Shorts（1日3本）</a>'));
    row.appendChild(link('material-search.html', '🔎 素材検索'));
    note = '章分けは再生中の動画の冒頭・中盤・まとめへ移動します。保存・拡散ボタンは各動画の下にあります。';
  }

  bar.appendChild(row);
  if (note) bar.appendChild(el('<p class="e6note">' + note + '</p>'));
  insert();

  function insert() {
    var main = document.querySelector('main') || document.body;
    var anchor = main.querySelector('h1');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    else main.insertBefore(bar, main.firstChild);
  }
})();
