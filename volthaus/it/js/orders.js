const PAY = { card: "con carta alla consegna", cash: "in contanti alla consegna", invoice: "con fattura aziendale" };
function orderHtml(o) {
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<article class="order"><header><h2>Ordine ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}</span></header>
    ${o.items.map((i) => `<div class="row"><span>${esc(i.name)}${i.label ? `, ${esc(i.label)}` : ""} × ${i.qty} ${i.unit}</span><b>${rub(i.price * i.qty, o.currency)}</b></div>`).join("")}
    <div class="row"><span>${o.way === "delivery" ? "Consegna" : "Ritiro"}</span><b>${o.delivery ? rub(o.delivery, o.currency) : "gratis"}</b></div>
    <div class="row end"><span>Totale</span><b>${rub(o.total, o.currency)}</b></div>
    <p class="muted" style="margin-top:12px">${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Indirizzo: ${esc(o.address)}` : `Ritiro: ${shop ? shop.address : "negozio"}`}. Pagamento: ${PAY[o.pay]}${o.company ? `, ${esc(o.company)}` : ""}.</p>
    <button class="btn small ghost" data-repeat="${o.number}">Ordina di nuovo</button></article>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-repeat]");
  if (!b) return;
  const missing = Store.repeat(Store.order(b.dataset.repeat));
  added("Ordine di nuovo nel carrello", missing ? `Non più in vendita: ${goods(missing)}` : "Ai prezzi di oggi");
});
const box = $("#orders"), one = $("#done");
if (box) {
  const list = Store.orders();
  box.innerHTML = list.length ? list.map(orderHtml).join("") : `<div class="empty"><h2>Ancora nessun ordine</h2><p>Qui compariranno i vostri ordini. Potrete ripeterli con un pulsante.</p><a class="btn" href="catalog.html">Vai al catalogo</a></div>`;
}
if (one) {
  const o = Store.order(param("n"));
  one.innerHTML = o
    ? `<div class="head"><h1>Ordine ricevuto</h1><p class="lead">${esc(o.name)}, il numero del vostro ordine è ${o.number}. ${o.sent ? `Chiameremo il ${esc(o.phone)} per confermare.` : "È una dimostrazione: l’ordine è salvato solo in questo browser e non è stato inviato."}</p></div>${orderHtml(o)}<p style="margin-top:26px"><a class="btn" href="orders.html">I miei ordini</a></p>`
    : `<div class="head"><h1>Ordine non trovato</h1><p class="lead">Controllate il link o aprite l’elenco degli ordini.</p><p style="margin-top:26px"><a class="btn" href="orders.html">I miei ordini</a></p></div>`;
}