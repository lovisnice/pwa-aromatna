// ---------- Service Worker registration ----------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./sw.js");
      console.log("Service Worker registered");
    } catch (e) {
      console.error("SW registration failed", e);
    }
  });
}

// ---------- UI elements ----------
const btn = document.getElementById("orderBtn");
const status = document.getElementById("status");
const syncStatus = document.getElementById("syncStatus");

// ---------- Order handler ----------
btn.addEventListener("click", async () => {
  const order = {
    cafe: "Ароматна",
    item: "Фірмовий напій",
    createdAt: new Date().toISOString(),
  };

  try {
    const res = await fetch("./api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });

    if (res.status === 202) {
      status.textContent = "Офлайн: замовлення збережено.";
      syncStatus.textContent = "Очікує синхронізації.";
      return;
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    status.textContent = "Замовлення відправлено онлайн.";
    syncStatus.textContent = "";
  } catch (e) {
    status.textContent = "Помилка обробки замовлення.";
    console.error(e);
  }
});
