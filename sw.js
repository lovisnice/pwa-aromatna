// sw.js
const CACHE_NAME = "aromatna-cache-v2"; // змінили версію, щоб SW точно оновився

const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./offline.html",
  "./styles.css",
  "./app.js",
  "./coffee.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3) Fetch: cache-first (для статичних ресурсів) + offline fallback для HTML-сторінок
self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Навігаційні запити (коли користувач відкриває сторінку / переходить)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Опційно: оновлюємо кеш актуальною версією сторінки
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match("./offline.html"))
    );
    return;
  }

  // Для css/js/img — cache-first
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;

      return fetch(req)
        .then((res) => {
          // докешовуємо те, що завантажили
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => {
          // якщо це картинка — можна віддати базову заглушку (не обов'язково)
          return cached;
        });
    })
  );
});
