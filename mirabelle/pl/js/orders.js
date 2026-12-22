const PAY = { cash: "Gotówką przy odbiorze", card: "Kartą przy odbiorze" };

function details(o) {
  if (o.kind === "request") return `<ul><li>${esc(o.event)}, liczba gości: ${o.guests}</li><li>${day(o.date)}</li>${o.comment ? `<li>${esc(o.comment)}</li>` : ""}</ul>`;
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<ul>${o.items.map((i) => `<li>${esc(i.name)}, ${esc(i.label)}, × ${i.qty}, ${rub(i.price * i.qty, o.currency)}${i.note ? `. Napis: „${esc(i.note)}»` : ""}</li>`).join("")}</ul>
    <p>${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Dostawa: ${esc(o.address)}, ${o.delivery ? rub(o.delivery, o.currency) : "bezpłatnie"}` : `Odbiór osobisty: ${shop ? shop.address : ""}`}. ${PAY[o.pay]}.</p>`;
}
const unsent = `<p class="note"><b>To strona demonstracyjna.</b> Zamówienie zapisano tylko w tej przeglądarce i nigdzie go nie wysłano.</p>`;

const done = $("#done"), list = $("#orders");

if (done) {
  const o = Store.order(param("n"));
  document.title = o ? `Zamówienie ${o.number}` : "Nie znaleziono zamówienia";
  done.innerHTML = !o
    ? `<div class="empty"><h1>Nie znaleziono zamówienia</h1><p>Zamówienia są zapisane w przeglądarce, w której je złożono.</p><a class="btn" href="catalog.html">Otwórz katalog</a></div>`
    : `<div class="empty" style="max-width:760px"><h1 data-split>${o.kind === "request" ? "Zapytanie" : "Zamówienie"} ${o.sent ? (o.kind === "request" ? "wysłane" : "złożone") : (o.kind === "request" ? "zapisane" : "zapisane")}</h1>
        <p class="lead">${esc(o.name)}, numer ${o.kind === "request" ? "zapytania to" : "zamówienia to"} ${o.number}. ${o.sent ? `Zadzwonimy pod ${esc(o.phone)}, aby potwierdzić.` : ""}</p>${o.sent ? "" : unsent}
        ${details(o)}${o.total ? `<p class="total">${rub(o.total, o.currency)}</p>` : ""}
        <div class="order-row"><a class="btn" href="orders.html">Moje zamówienia</a><a class="btn line" href="catalog.html">Do katalogu</a></div></div>`;
}

if (list) {
  const all = Store.orders();
  list.innerHTML = !all.length
    ? `<div class="empty"><p class="lead">Z tego urządzenia nic jeszcze nie zamówiono.</p><a class="btn" href="catalog.html">Otwórz katalog</a></div>`
    : `${all.some((o) => !o.sent) ? unsent : ""}${all.map((o) => `<article class="order">
        <header><h2>${o.kind === "request" ? "Zapytanie" : "Zamówienie"} ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("pl-PL")}</span>${o.total ? `<b>${rub(o.total, o.currency)}</b>` : ""}</header>
        ${details(o)}${o.kind === "order" ? `<div class="acts"><button class="link" data-repeat="${o.number}">Powtórz zamówienie</button></div>` : ""}</article>`).join("")}`;
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-repeat]");
    if (b) { Store.repeat(Store.order(b.dataset.repeat)); location.href = "cart.html"; }
  });
}
