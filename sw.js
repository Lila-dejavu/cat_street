// 法國小鎮貓咪商店街 Version 1.10.13 快取（build-github-pages.mjs 產生，勿手改）
// index 走 network-first：有新版立刻拿到，離線時用快取開遊戲。
// 帶 hash 的程式/圖素/css chunk 走 cache-first：重開不用重新下載，
// 程式更新時圖素 chunk hash 不變、快取直接沿用。
const CACHE = "cat-street-v1.10.13-1gsqqg7";
const PRECACHE = ["./","./index.html","./assets/app-c5689bkx.css","./assets/app-h2p7r898.js","./assets/images-35bdj7xz.js"];
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("cat-street-") && k !== CACHE).map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has("update-check")) {
    // 新版檢查：永遠走網路、不寫快取，頁面開著也能查到新版
    event.respondWith(fetch(req));
    return;
  }
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return res;
        })
        .catch(() => caches.match("./index.html")),
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
      }
      return res;
    })),
  );
});
