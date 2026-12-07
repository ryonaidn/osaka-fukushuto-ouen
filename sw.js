/* 大阪副首都構想 応援サイト（非公式）サービスワーカー（v30.10で導入）
   方針：日々更新されるサイトなので、HTMLはネットワーク優先（オンライン時は常に最新、
   オフライン時のみ最後に見たページを出す）。画像・CSS・JS・音声などの静的ファイルは
   キャッシュ優先＋裏側で更新（stale-while-revalidate）。?v= の版数管理とは衝突しない
   （URLごとに別キャッシュになるため、新版数は新しいURLとして取得される）。 */
var CACHE = 'fukushuto-pwa-v1';

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(['./', './index.html']);
    }).then(function () { return self.skipWaiting(); })
  );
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
    // ネットワーク優先：取れたらキャッシュも更新。ダメならキャッシュ→トップの順で出す。
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html');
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
