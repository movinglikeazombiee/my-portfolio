const PAY = { cash: "Bar bei Erhalt", card: "Mit Karte bei Erhalt" };

function details(o) {
  if (o.kind === "request") return `<ul><li>${esc(o.event)}, Gäste: ${o.guests}</li><li>${day(o.date)}</li>${o.comment ? `<li>${esc(o.comment)}</li>` : ""}</ul>`;
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<ul>${o.items.map((i) => `<li>${esc(i.name)}, ${esc(i.label)}, × ${i.qty}, ${rub(i.price * i.qty, o.currency)}${i.note ? `. Beschriftung: „${esc(i.note)}»` : ""}</li>`).join("")}</ul>
    <p>${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Lieferung: ${esc(o.address)}, ${o.delivery ? rub(o.delivery, o.currency) : "kostenlos"}` : `Abholung: ${shop ? shop.address : ""}`}. ${PAY[o.pay]}.</p>`;
}
const unsent = `<p class="note"><b>Dies ist eine Demo-Website.</b> Die Bestellung ist nur in diesem Browser gespeichert und wurde nicht versendet.</p>`;

const done = $("#done"), list = $("#orders");

if (done) {
  const o = Store.order(param("n"));
  document.title = o ? `Bestellung ${o.number}` : "Bestellung nicht gefunden";
  done.innerHTML = !o
    ? `<div class="empty"><h1>Bestellung nicht gefunden</h1><p>Bestellungen bleiben in dem Browser, in dem Sie sie aufgegeben haben.</p><a class="btn" href="catalog.html">Zum Sortiment</a></div>`
    : `<div class="empty" style="max-width:760px"><h1 data-split>${o.kind === "request" ? "Anfrage" : "Bestellung"} ${o.sent ? (o.kind === "request" ? "gesendet" : "aufgegeben") : (o.kind === "request" ? "gespeichert" : "gespeichert")}</h1>
        <p class="lead">${esc(o.name)}, Ihre ${o.kind === "request" ? "Anfragenummer ist" : "Bestellnummer ist"} ${o.number}. ${o.sent ? `Wir rufen ${esc(o.phone)} zur Bestätigung an.` : ""}</p>${o.sent ? "" : unsent}
        ${details(o)}${o.total ? `<p class="total">${rub(o.total, o.currency)}</p>` : ""}
        <div class="order-row"><a class="btn" href="orders.html">Meine Bestellungen</a><a class="btn line" href="catalog.html">Zum Sortiment</a></div></div>`;
}

if (list) {
  const all = Store.orders();
  list.innerHTML = !all.length
    ? `<div class="empty"><p class="lead">Von diesem Gerät wurde noch nichts bestellt.</p><a class="btn" href="catalog.html">Zum Sortiment</a></div>`
    : `${all.some((o) => !o.sent) ? unsent : ""}${all.map((o) => `<article class="order">
        <header><h2>${o.kind === "request" ? "Anfrage" : "Bestellung"} ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("de-DE")}</span>${o.total ? `<b>${rub(o.total, o.currency)}</b>` : ""}</header>
        ${details(o)}${o.kind === "order" ? `<div class="acts"><button class="link" data-repeat="${o.number}">Erneut bestellen</button></div>` : ""}</article>`).join("")}`;
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-repeat]");
    if (b) { Store.repeat(Store.order(b.dataset.repeat)); location.href = "cart.html"; }
  });
}
