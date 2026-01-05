const CACHE_NAME = "aromatna-cache-v6";

const ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./styles.css",
  "./app.js",
  "./coffee.jpg",
  "./manifest.json",
  "./icon.png",
  "./favicon.ico",
];

// ---------- IndexedDB ----------
const DB_NAME = "aromatna-db";
const STORE = "orders";

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE, { autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function addOrder(order) {
  const db = await openDB();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).add(order);
  return tx.complete;
}

async function getOrders() {
  const db = await openDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

async function clearOrders() {
  const db = await openDB();
  const tx = db.transaction(STORE, "readwrite");
  tx.objectStore(STORE).clear();
  return tx.complete;
}

// ---------- Install ----------
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
});

// ---------- Activate ----------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ---------- Fetch ----------
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // API: orders
  if (req.method === "POST" && url.pathname.endsWith("/api/orders")) {
    event.respondWith(handleOrder(req));
    return;
  }

  // Navigation
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match("./offline.html"))
    );
    return;
  }

  // Static
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});

// ---------- Handle order ----------
async function handleOrder(req) {
  try {
    const data = await req.json();

    // Try online
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) return new Response("OK", { status: 200 });
    } catch {}

    // Offline → queue
    await addOrder(data);
    if ("sync" in self.registration) {
      await self.registration.sync.register("sync-orders");
    }
    return new Response("Queued", { status: 202 });
  } catch {
    return new Response("Bad request", { status: 400 });
  }
}

// ---------- Background Sync ----------
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-orders") {
    event.waitUntil(syncOrders());
  }
});

async function syncOrders() {
  const orders = await getOrders();
  if (!orders.length) return;

  for (const o of orders) {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(o),
    });
    if (!res.ok) return;
  }

  await clearOrders();
}
