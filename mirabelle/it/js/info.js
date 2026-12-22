const put = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };
const d = SHOP.delivery;
put("#d-price", `${rub(d.price)}. Da ${rub(d.freeFrom)} è gratis.`);
put("#d-slots", SHOP.slots.join(", "));
put("#d-shops", SHOP.shops.map((s) => `<p style="margin-top:10px"><b>${s.address}</b><br>${s.hours}</p>`).join(""));
put("#d-late", `Gli ordini dopo le ${SHOP.lateHour}:00 contano dal giorno dopo.`);
put("#c-main", `<a class="link" href="tel:${SHOP.phone.replace(/[^+\d]/g, "")}">${SHOP.phone}</a><br><a class="link" href="mailto:${SHOP.email}">${SHOP.email}</a>`);
put("#c-shops", SHOP.shops.map((s) => `<div class="place" data-in><h3>${s.name}</h3><p>${s.address}</p><p class="muted">${s.hours}</p>
  <a class="link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}" target="_blank" rel="noopener">Apri sulla mappa</a></div>`).join(""));