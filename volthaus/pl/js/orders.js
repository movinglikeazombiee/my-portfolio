const PAY = { card: "kartą przy odbiorze", cash: "gotówką przy odbiorze", invoice: "na fakturę dla firmy" };
function orderHtml(o) {
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<article class="order"><header><h2>Zamówienie ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" })}</span></header>
    ${o.items.map((i) => `<div class="row"><span>${esc(i.name)}${i.label ? `, ${esc(i.label)}` : ""} × ${i.qty} ${i.unit}</span><b>${rub(i.price * i.qty, o.currency)}</b></div>`).join("")}
    <div class="row"><span>${o.way === "delivery" ? "Dostawa" : "Odbiór osobisty"}</span><b>${o.delivery ? rub(o.delivery, o.currency) : "bezpłatnie"}</b></div>
    <div class="row end"><span>Razem</span><b>${rub(o.total, o.currency)}</b></div>
    <p class="muted" style="margin-top:12px">${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Adres: ${esc(o.address)}` : `Odbiór osobisty: ${shop ? shop.address : "sklep"}`}. Płatność: ${PAY[o.pay]}${o.company ? `, ${esc(o.company)}` : ""}.</p>
    <button class="btn small ghost" data-repeat="${o.number}">Powtórz zamówienie</button></article>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-repeat]");
  if (!b) return;
  const missing = Store.repeat(Store.order(b.dataset.repeat));
  added("Zamówienie znów w koszyku", missing ? `Brak w sprzedaży: ${goods(missing)}` : "Po dzisiejszych cenach");
});
const box = $("#orders"), one = $("#done");
if (box) {
  const list = Store.orders();
  box.innerHTML = list.length ? list.map(orderHtml).join("") : `<div class="empty"><h2>Nie ma jeszcze zamówień</h2><p>Tu pojawią się zamówienia. Każde powtórzysz jednym przyciskiem.</p><a class="btn" href="catalog.html">Przejdź do katalogu</a></div>`;
}
if (one) {
  const o = Store.order(param("n"));
  one.innerHTML = o
    ? `<div class="head"><h1>Zamówienie przyjęte</h1><p class="lead">${esc(o.name)}, numer zamówienia to ${o.number}. ${o.sent ? `Zadzwonimy pod ${esc(o.phone)}, aby potwierdzić.` : "To demonstracja: zamówienie zapisano tylko w tej przeglądarce i nie wysłano do sklepu."}</p></div>${orderHtml(o)}<p style="margin-top:26px"><a class="btn" href="orders.html">Moje zamówienia</a></p>`
    : `<div class="head"><h1>Nie znaleziono zamówienia</h1><p class="lead">Sprawdź link lub otwórz listę zamówień.</p><p style="margin-top:26px"><a class="btn" href="orders.html">Moje zamówienia</a></p></div>`;
}