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