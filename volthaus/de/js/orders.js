const PAY = { card: "mit Karte bei Erhalt", cash: "bar bei Erhalt", invoice: "auf Firmenrechnung" };
function orderHtml(o) {
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<article class="order"><header><h2>Bestellung ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" })}</span></header>
    ${o.items.map((i) => `<div class="row"><span>${esc(i.name)}${i.label ? `, ${esc(i.label)}` : ""} × ${i.qty} ${i.unit}</span><b>${rub(i.price * i.qty, o.currency)}</b></div>`).join("")}
    <div class="row"><span>${o.way === "delivery" ? "Lieferung" : "Abholung"}</span><b>${o.delivery ? rub(o.delivery, o.currency) : "kostenlos"}</b></div>
    <div class="row end"><span>Summe</span><b>${rub(o.total, o.currency)}</b></div>
    <p class="muted" style="margin-top:12px">${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Adresse: ${esc(o.address)}` : `Abholung: ${shop ? shop.address : "Geschäft"}`}. Zahlung: ${PAY[o.pay]}${o.company ? `, ${esc(o.company)}` : ""}.</p>
    <button class="btn small ghost" data-repeat="${o.number}">Erneut bestellen</button></article>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-repeat]");
  if (!b) return;
  const missing = Store.repeat(Store.order(b.dataset.repeat));
  added("Bestellung wieder im Warenkorb", missing ? `Nicht mehr erhältlich: ${goods(missing)}` : "Zu heutigen Preisen");
});
const box = $("#orders"), one = $("#done");
if (box) {
  const list = Store.orders();
  box.innerHTML = list.length ? list.map(orderHtml).join("") : `<div class="empty"><h2>Noch keine Bestellungen</h2><p>Hier erscheinen Ihre Bestellungen. Jede lässt sich mit einem Klick wiederholen.</p><a class="btn" href="catalog.html">Zum Katalog</a></div>`;
}
if (one) {
  const o = Store.order(param("n"));
  one.innerHTML = o
    ? `<div class="head"><h1>Bestellung erhalten</h1><p class="lead">${esc(o.name)}, Ihre Bestellnummer ist ${o.number}. ${o.sent ? `Wir rufen ${esc(o.phone)} zur Bestätigung an.` : "Dies ist eine Demo: Die Bestellung ist nur in diesem Browser gespeichert und wurde nicht versendet."}</p></div>${orderHtml(o)}<p style="margin-top:26px"><a class="btn" href="orders.html">Meine Bestellungen</a></p>`
    : `<div class="head"><h1>Bestellung nicht gefunden</h1><p class="lead">Prüfen Sie den Link oder öffnen Sie Ihre Bestellliste.</p><p style="margin-top:26px"><a class="btn" href="orders.html">Meine Bestellungen</a></p></div>`;
}