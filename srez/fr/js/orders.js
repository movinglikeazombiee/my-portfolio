const PAY = { cash: "En espèces à la réception", card: "Par carte à la réception" };

function details(o) {
  if (o.kind === "request") return `<ul><li>${esc(o.event)}, invités : ${o.guests}</li><li>${day(o.date)}</li>${o.comment ? `<li>${esc(o.comment)}</li>` : ""}</ul>`;
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<ul>${o.items.map((i) => `<li>${esc(i.name)}, ${esc(i.label)}, × ${i.qty}, ${rub(i.price * i.qty, o.currency)}${i.note ? `. Inscription : «${esc(i.note)}»` : ""}</li>`).join("")}</ul>
    <p>${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Livraison : ${esc(o.address)}, ${o.delivery ? rub(o.delivery, o.currency) : "gratuit"}` : `Retrait : ${shop ? shop.address : ""}`}. ${PAY[o.pay]}.</p>`;
}
const unsent = `<p class="note"><b>Ceci est un site de démonstration.</b> La commande est enregistrée seulement dans ce navigateur et n’a pas été envoyée.</p>`;

const done = $("#done"), list = $("#orders");

if (done) {
  const o = Store.order(param("n"));
  document.title = o ? `Commande ${o.number}` : "Commande introuvable";
  done.innerHTML = !o
    ? `<div class="empty"><h1>Commande introuvable</h1><p>Les commandes restent dans le navigateur où elles ont été passées.</p><a class="btn" href="catalog.html">Voir le catalogue</a></div>`
    : `<div class="empty" style="max-width:760px"><h1 data-split>${o.kind === "request" ? "Demande" : "Commande"} ${o.sent ? (o.kind === "request" ? "envoyée" : "passée") : (o.kind === "request" ? "enregistrée" : "enregistrée")}</h1>
        <p class="lead">${esc(o.name)}, votre numéro de ${o.kind === "request" ? "demande est" : "commande est"} ${o.number}. ${o.sent ? `Nous appellerons le ${esc(o.phone)} pour confirmer.` : ""}</p>${o.sent ? "" : unsent}
        ${details(o)}${o.total ? `<p class="total">${rub(o.total, o.currency)}</p>` : ""}
        <div class="order-row"><a class="btn" href="orders.html">Mes commandes</a><a class="btn line" href="catalog.html">Au catalogue</a></div></div>`;
}

if (list) {
  const all = Store.orders();
  list.innerHTML = !all.length
    ? `<div class="empty"><p class="lead">Aucune commande n’a encore été passée depuis cet appareil.</p><a class="btn" href="catalog.html">Voir le catalogue</a></div>`
    : `${all.some((o) => !o.sent) ? unsent : ""}${all.map((o) => `<article class="order">
        <header><h2>${o.kind === "request" ? "Demande" : "Commande"} ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("fr-FR")}</span>${o.total ? `<b>${rub(o.total, o.currency)}</b>` : ""}</header>
        ${details(o)}${o.kind === "order" ? `<div class="acts"><button class="link" data-repeat="${o.number}">Commander à nouveau</button></div>` : ""}</article>`).join("")}`;
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-repeat]");
    if (b) { Store.repeat(Store.order(b.dataset.repeat)); location.href = "cart.html"; }
  });
}
