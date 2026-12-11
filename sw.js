/* 大阪副首都構想 応援サイト（非公式）サービスワーカー
   v30.10で導入、v32.4で強化（プリキャッシュ／更新通知／オフラインページ）。
   v39.47でプリキャッシュの版数（?v=）を現行へ是正し、副首都新聞ページを追加。
   キャッシュ名を版数ごとに変えることで、旧キャッシュは activate 時に全て消える。
   方針：日々更新されるサイトなので、HTMLはネットワーク優先（オンライン時は常に最新、
   オフライン時のみキャッシュを出す）。画像・CSS・JSなどの静的ファイルは
   キャッシュ優先＋裏側で更新（stale-while-revalidate）。?v= の版数管理とは衝突しない
   （URLごとに別キャッシュになるため、新版数は新しいURLとして取得される）。
   v32.4の追加点：
   - インストール時に主要ページと基幹アセットをプリキャッシュする（オフライン時の
     フォールバック専用。オンライン時の表示は従来どおりネットワーク優先で鮮度を保つ）。
     1件の失敗で install 全体が失敗しないよう、URLごとに失敗を握りつぶす。
   - 新しいSWは自動で有効化せず待機させる。ページ側の通知バナーで利用者が
     「更新する」を押したときだけ、メッセージ（SKIP_WAITING）で有効化する。
   - オフラインで未キャッシュのページを開いたら offline.html を出す。 */
var CACHE = 'fukushuto-pwa-v39.51';

/* プリキャッシュ対象（すべて実在ファイルのみ。HTMLはオフライン時のフォールバック用） */
var PRECACHE_URLS = [
  './',
  './index.html',
  './offline.html',
  './manifest.webmanifest',
  './assets/site.css?v=39530',
  './assets/enhance.js?v=39530',
  './assets/seasonal.js?v=39530',
  './assets/favicon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/gururin-mini.png',
  './assets/concept.html',
  './assets/numbers.html',
  './assets/qa.html',
  './assets/taian.html',
  './assets/blog.html',
  './assets/myward.html',
  './assets/manga.html',
  './assets/video.html',
  './assets/podcast.html',
  './assets/vote.html',
  './assets/michinori.html',
  './assets/search.html',
  './assets/tool.html',
  './assets/contents.html',
  './assets/guide.html',
  './assets/news.html',
  './assets/shimbun.html'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* cache.addAll は1件でも失敗すると全体が失敗するため、個別に add して失敗を握りつぶす */
      return Promise.all(PRECACHE_URLS.map(function (url) {
        return cache.add(url).catch(function () { return null; });
      }));
    })
    /* ここでは skipWaiting しない：更新時は待機させ、ページ側の通知から有効化する。
       初回インストール時は、既存の有効なSWが無いためそのまま有効化される。 */
  );
});

/* ページ側の「更新する」操作でだけ待機中のSWを有効化する */
self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // 音声・動画と Range リクエストは素通しする（キャッシュに載せない）
  if (req.headers.get('range')) return;
  if (/\.(mp3|mp4|m4a|webm|mov)$/i.test(url.pathname)) return;

  var isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (isHTML) {
    // ネットワーク優先：取れたらキャッシュも更新。ダメならキャッシュ→オフラインページ→トップの順で出す。
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: false }).then(function (hit) {
          if (hit) return hit;
          return caches.match('./offline.html').then(function (off) {
            return off || caches.match('./index.html');
          });
        });
      })
    );
    return;
  }

  // 静的ファイル：キャッシュ優先、裏で更新
  event.respondWith(
    caches.match(req).then(function (hit) {
      var network = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || network;
    })
  );
});
