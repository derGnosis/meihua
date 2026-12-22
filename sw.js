/* 只缓存网页程序本身，供断网或网络不稳时打开；不接触档案与令牌 */
const CACHE = 'meihua-a8229b733a98';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('meihua-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // 先取网络上的最新版，4 秒内取不到则用缓存
  const hit = caches.match(e.request, { ignoreSearch: true });
  const net = fetch(e.request).then((r) => { if (!r.ok) throw new Error(String(r.status)); const c = r.clone(); e.waitUntil(caches.open(CACHE).then((k) => k.put(e.request, c))); return r; });
  const slow = new Promise((res, rej) => setTimeout(() => hit.then((r) => (r ? res(r) : 0)), 4000));
  e.respondWith(Promise.race([net, slow]).catch(() => hit.then((r) => r || Promise.reject(new Error('offline')))));
});
