// Lưu sẵn cả app để mở được khi không có mạng. FILES và VERSION được điền lúc build (vite.config.ts).
// Bản mới tải ngầm ở lần mở này và dùng từ lần mở sau, khi app đã đóng hẳn.
const PREFIX = 'lich-van-menh-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  // Các trang khác trên cùng tên miền github.io dùng chung kho, nên chỉ xóa kho của app này.
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((hit) => hit ?? fetch(e.request)));
});
