// 1) Реєстрація Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("./sw.js");
      console.log("Service Worker зареєстровано:", reg.scope);
    } catch (err) {
      console.error("Помилка реєстрації Service Worker:", err);
    }
  });
} else {
  console.log("Service Worker не підтримується цим браузером.");
}

// 2) Твій існуючий демо-код кнопки
const btn = document.getElementById("orderBtn");
const status = document.getElementById("status");

btn.addEventListener("click", () => {
  const online = navigator.onLine;
  status.textContent = online
    ? "Замовлення прийнято (демо)."
    : "Немає інтернету. Офлайн-режим буде реалізовано через SW.";
});


async function loadMenu() {
  const meta = document.getElementById("menuMeta");
  const list = document.getElementById("menuList");

  try {
    const res = await fetch("./menu.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();

    meta.textContent = `Оновлено: ${new Date(data.updatedAt).toLocaleString()}`;

    list.innerHTML = data.items
      .map((it) => `<li>${it.name} — ${it.price} грн</li>`)
      .join("");
  } catch (err) {
    // Якщо мережі нема, але SW віддасть закешоване menu.json — сюди не зайдемо.
    // Якщо ж немає навіть кешу — тоді покажемо повідомлення.
    meta.textContent = "Меню недоступне (немає мережі і немає кешу).";
    list.innerHTML = "";
    console.error("Menu load error:", err);
  }
}

// Завантажити меню при старті
window.addEventListener("load", () => {
  loadMenu();
});


