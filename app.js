console.log("Базовий сайт (КП2-12)");

// ---------------------------
// Завдання 2: реєстрація SW
// ---------------------------
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js")
      .then((reg) => console.log("SW зареєстровано!", reg))
      .catch((err) => console.log("Помилка:", err));
  });
}

// ---------------------------
// Завдання 4: виявлення online/offline
// ---------------------------
window.addEventListener("online", () => {
  const el = document.getElementById("offline");
  if (el) el.style.display = "none";
});

window.addEventListener("offline", () => {
  const el = document.getElementById("offline");
  if (el) el.style.display = "block";
});

// ---------------------------
// Завдання 5: кнопка оновлення SW + skipWaiting
// ---------------------------
async function updateSW() {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return alert("Немає SW");

  reg.update();

  reg.addEventListener("updatefound", () => {
    const newSW = reg.installing;
    if (!newSW) return;

    newSW.addEventListener("statechange", () => {
      if (newSW.state === "installed" && navigator.serviceWorker.controller) {
        if (confirm("Нова версія! Оновити?")) {
          newSW.postMessage({ action: "skipWaiting" });
        }
      }
    });
  });
}

navigator.serviceWorker.addEventListener("controllerchange", () => {
  window.location.reload();
});

// Робимо функцію доступною з HTML onclick
window.updateSW = updateSW;

// ---------------------------
// Завдання 6: завантаження меню з /api/menu.json
// ---------------------------
fetch("/api/menu.json")
  .then((res) => res.json())
  .then((menu) => {
    const ul = document.createElement("ul");
    menu.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.name} - ${item.price} ₴`;
      ul.appendChild(li);
    });

    const block = document.getElementById("menuBlock");
    if (block) {
      const h = document.createElement("h3");
      h.textContent = "Меню:";
      block.appendChild(h);
      block.appendChild(ul);
    }
  })
  .catch((err) => console.log("Меню недоступне:", err));

// ---------------------------
// Завдання 7: Background Sync для замовлень
// ---------------------------
async function placeOrder() {
  const reg = await navigator.serviceWorker.ready;

  if ("sync" in reg) {
    await reg.sync.register("send-order");
    alert("Замовлення в черзі! Відправиться автоматично.");
  } else {
    alert("Sync не підтримується");
  }
}

// Приймаємо повідомлення від SW і показуємо alert (як у методичці)
navigator.serviceWorker.addEventListener("message", (event) => {
  alert(event.data);
});

// Робимо функцію доступною з HTML onclick
window.placeOrder = placeOrder;
