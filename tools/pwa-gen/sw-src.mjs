/* sw-src.mjs — Serwist 製 Service Worker のソース。
   ビルド: node build.mjs （precache-manifest.js を生成してから esbuild で束ねる）
   方針（更新事故を避ける）:
   - HTML は NetworkFirst（オンライン時は常に最新、オフライン時のみキャッシュ）
   - CSS/JS/画像などの静的アセットは StaleWhileRevalidate / CacheFirst
   - プリキャッシュは土台ファイルのみに絞る */
import {
  Serwist, NetworkFirst, CacheFirst, StaleWhileRevalidate,
  ExpirationPlugin, CacheableResponsePlugin,
} from 'serwist';
import { precacheEntries } from './precache-manifest.js';

const serwist = new Serwist({
  precacheEntries,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: ({ request }) => request.mode === 'navigate',
      handler: new NetworkFirst({
        cacheName: 'fukushuto-pages-v1',
        networkTimeoutSeconds: 4,
        plugins: [new CacheableResponsePlugin({ statuses: [200] })],
      }),
    },
    {
      matcher: ({ url }) => url.pathname.includes('/pagefind/'),
      handler: new StaleWhileRevalidate({
        cacheName: 'fukushuto-pagefind-v1',
        plugins: [new CacheableResponsePlugin({ statuses: [200] })],
      }),
    },
    {
      matcher: ({ request }) =>
        ['style', 'script', 'font', 'image'].includes(request.destination),
      handler: new StaleWhileRevalidate({
        cacheName: 'fukushuto-assets-v1',
        plugins: [
          new CacheableResponsePlugin({ statuses: [200] }),
          new ExpirationPlugin({ maxEntries: 220, maxAgeSeconds: 7 * 24 * 60 * 60 }),
        ],
      }),
    },
    {
      matcher: ({ request }) => request.destination === 'video' || request.destination === 'audio',
      handler: new NetworkFirst({
        cacheName: 'fukushuto-media-v1',
        plugins: [new CacheableResponsePlugin({ statuses: [200, 206] })],
      }),
    },
  ],
});

serwist.addEventListeners();
