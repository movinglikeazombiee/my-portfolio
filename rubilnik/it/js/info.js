$$("[data-shop]").forEach((el) => {
  const k = el.dataset.shop;
  el.textContent = { price: rub(SHOP.delivery.price), free: rub(SHOP.delivery.freeFrom), late: `${SHOP.lateHour}:00`, days: `${SHOP.daysAhead} ${plural(SHOP.daysAhead, "giorno", "giorni", "giorni")}`, phone: SHOP.phone, email: SHOP.email }[k];
  if (k === "phone") el.href = `tel:${SHOP.phone.replace(/[^+\d]/g, "")}`;
  if (k === "email") el.href = `mailto:${SHOP.email}`;
});
const places = $("#places");
if (places) places.innerHTML = SHOP.shops.map((s) => `<article><h2>${s.title}</h2><p class="lead">${s.address}</p><p>${s.hours}</p><p class="muted">${s.about}</p><p><a class="link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}" target="_blank" rel="noopener">Apri sulla mappa</a></p></article>`).join("");
const credits = $("#credits");
if (credits) credits.innerHTML = PHOTOS.map((p) => `<tr><td>${esc(p.what)}</td><td><a class="link" href="${p.link}" target="_blank" rel="noopener">${esc(p.title)}</a></td><td>${esc(p.author)}</td><td>${esc(p.license)}</td></tr>`).join("");