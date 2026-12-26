/* 말랑색칠 오프라인 저장
   저장본을 먼저 내주고(인터넷이 없거나 느려도 바로 열림), 인터넷이 되면 뒤에서 새것으로 바꿔 둔다 → 새 판은 다음에 열 때 보인다. */
const CACHE = 'malangcol-v1-lock-d05ee44b20';
const CORE = [
  './', 'index.html', 'site.lock', 'manifest.webmanifest', 'icons/favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
// 말랑 앱들은 같은 주소 아래에 있어 저장 칸을 함께 쓴다 — 내 옛 저장본만 지운다(다른 앱 것은 건드리지 않는다)
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('malangcol-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: 'no-cache' }).then((res) => { if (res.ok && !res.redirected) { const cp = res.clone(); return c.put(url.origin + url.pathname, cp).then(() => res); } return res; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(async (err) => { if (req.mode === 'navigate') { const r = await c.match('index.html'); if (r) return r; } throw err; });
  }));
});
