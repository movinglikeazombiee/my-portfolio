const PAY = { cash: "In contanti alla consegna", card: "Con carta alla consegna" };

function details(o) {
  if (o.kind === "request") return `<ul><li>${esc(o.event)}, ospiti: ${o.guests}</li><li>${day(o.date)}</li>${o.comment ? `<li>${esc(o.comment)}</li>` : ""}</ul>`;
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<ul>${o.items.map((i) => `<li>${esc(i.name)}, ${esc(i.label)}, × ${i.qty}, ${rub(i.price * i.qty, o.currency)}${i.note ? `. Scritta: «${esc(i.note)}»` : ""}</li>`).join("")}</ul>
    <p>${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Consegna: ${esc(o.address)}, ${o.delivery ? rub(o.delivery, o.currency) : "gratis"}` : `Ritiro: ${shop ? shop.address : ""}`}. ${PAY[o.pay]}.</p>`;
}
const unsent = `<p class="note"><b>Questo è un sito dimostrativo.</b> L’ordine è salvato solo in questo browser e non è stato inviato.</p>`;

const done = $("#done"), list = $("#orders");

if (done) {
  const o = Store.order(param("n"));
  document.title = o ? `Ordine ${o.number}` : "Ordine non trovato";
  done.innerHTML = !o
    ? `<div class="empty"><h1>Ordine non trovato</h1><p>Gli ordini restano nel browser in cui sono stati fatti.</p><a class="btn" href="catalog.html">Apri il catalogo</a></div>`
    : `<div class="empty" style="max-width:760px"><h1 data-split>${o.kind === "request" ? "Richiesta" : "Ordine"} ${o.sent ? (o.kind === "request" ? "inviata" : "effettuato") : (o.kind === "request" ? "salvata" : "salvato")}</h1>
        <p class="lead">${esc(o.name)}, il numero ${o.kind === "request" ? "della richiesta è" : "dell’ordine è"} ${o.number}. ${o.sent ? `Chiameremo il ${esc(o.phone)} per confermare.` : ""}</p>${o.sent ? "" : unsent}
        ${details(o)}${o.total ? `<p class="total">${rub(o.total, o.currency)}</p>` : ""}
        <div class="order-row"><a class="btn" href="orders.html">I miei ordini</a><a class="btn line" href="catalog.html">Al catalogo</a></div></div>`;
}

if (list) {
  const all = Store.orders();
  list.innerHTML = !all.length
    ? `<div class="empty"><p class="lead">Non avete ancora ordinato nulla da questo dispositivo.</p><a class="btn" href="catalog.html">Apri il catalogo</a></div>`
    : `${all.some((o) => !o.sent) ? unsent : ""}${all.map((o) => `<article class="order">
        <header><h2>${o.kind === "request" ? "Richiesta" : "Ordine"} ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("it-IT")}</span>${o.total ? `<b>${rub(o.total, o.currency)}</b>` : ""}</header>
        ${details(o)}${o.kind === "order" ? `<div class="acts"><button class="link" data-repeat="${o.number}">Ordina di nuovo</button></div>` : ""}</article>`).join("")}`;
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-repeat]");
    if (b) { Store.repeat(Store.order(b.dataset.repeat)); location.href = "cart.html"; }
  });
}
