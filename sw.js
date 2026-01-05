const CACHE_NAME = "coffee-v2"; // v1 для старту, v2 для завдання 5
const DYNAMIC_CACHE = "coffee-dynamic-v1";

const FILES_TO_CACHE = [
  "/",
  "/index.html",
  "/style.css",
  "/app.js",
  "/coffee.jpg",
  "/manifest.json",
  "/offline.html",
  "/api/menu.json"
];

// Завдання 5: skipWaiting через повідомлення
self.addEventListener("message", (event) => {
  if (event.data && event.data.action === "skipWaiting") {
    self.skipWaiting();
  }
});

// Завдання 2: install + кешування
self.addEventListener("install", (event) => {
  console.log("SW: install");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Кешуємо файли");
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// activate + чистка старих кешів
self.addEventListener("activate", (event) => {
  console.log("SW: activate");
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DYNAMIC_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Додано для Завдання 7 (без бекенда): імітація POST /api/send-order
  if (event.request.method === "POST" && url.pathname === "/api/send-order") {
    event.respondWith(new Response("OK", { status: 200 }));
    return;
  }

  // Завдання 6: для API - Network First + DYNAMIC_CACHE
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(DYNAMIC_CACHE).then((cache) => cache.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Завдання 3/4: базовий cache-first + докешування + fallback
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        console.log("З кешу:", event.request.url);
        return cached;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => {
          const accept = event.request.headers.get("accept") || "";
          if (accept.includes("text/html")) {
            return caches.match("/offline.html");
          }
          return new Response("Офлайн, ресурс не доступний", {
            headers: { "Content-Type": "text/plain" }
          });
        });
    })
  );
});

// Завдання 7: Background Sync
self.addEventListener("sync", (event) => {
  if (event.tag === "send-order") {
    event.waitUntil(
      fetch("/api/send-order", {
        method: "POST",
        body: JSON.stringify({ item: "Лате" })
      })
        .then(() =>
          self.clients.matchAll().then((clients) =>
            clients.forEach((client) => client.postMessage("Замовлення відправлено!"))
          )
        )
        .catch((err) => console.log("Помилка sync:", err))
    );
  }
});
