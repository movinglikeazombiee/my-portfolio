const PAY = { card: "par carte à la réception", cash: "en espèces à la réception", invoice: "sur facture entreprise" };
function orderHtml(o) {
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<article class="order"><header><h2>Commande ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span></header>
    ${o.items.map((i) => `<div class="row"><span>${esc(i.name)}${i.label ? `, ${esc(i.label)}` : ""} × ${i.qty} ${i.unit}</span><b>${rub(i.price * i.qty, o.currency)}</b></div>`).join("")}
    <div class="row"><span>${o.way === "delivery" ? "Livraison" : "Retrait"}</span><b>${o.delivery ? rub(o.delivery, o.currency) : "gratuit"}</b></div>
    <div class="row end"><span>Total</span><b>${rub(o.total, o.currency)}</b></div>
    <p class="muted" style="margin-top:12px">${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Adresse : ${esc(o.address)}` : `Retrait : ${shop ? shop.address : "magasin"}`}. Paiement : ${PAY[o.pay]}${o.company ? `, ${esc(o.company)}` : ""}.</p>
    <button class="btn small ghost" data-repeat="${o.number}">Commander à nouveau</button></article>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-repeat]");
  if (!b) return;
  const missing = Store.repeat(Store.order(b.dataset.repeat));
  added("Commande remise au panier", missing ? `Plus en vente : ${goods(missing)}` : "Aux prix du jour");
});
const box = $("#orders"), one = $("#done");
if (box) {
  const list = Store.orders();
  box.innerHTML = list.length ? list.map(orderHtml).join("") : `<div class="empty"><h2>Aucune commande</h2><p>Vos commandes apparaîtront ici. Un bouton suffit pour les renouveler.</p><a class="btn" href="catalog.html">Aller au catalogue</a></div>`;
}
if (one) {
  const o = Store.order(param("n"));
  one.innerHTML = o
    ? `<div class="head"><h1>Commande reçue</h1><p class="lead">${esc(o.name)}, votre numéro de commande est ${o.number}. ${o.sent ? `Nous appellerons le ${esc(o.phone)} pour confirmer.` : "Ceci est une démonstration : la commande est enregistrée seulement dans ce navigateur et n’a pas été envoyée."}</p></div>${orderHtml(o)}<p style="margin-top:26px"><a class="btn" href="orders.html">Mes commandes</a></p>`
    : `<div class="head"><h1>Commande introuvable</h1><p class="lead">Vérifiez le lien ou ouvrez la liste de vos commandes.</p><p style="margin-top:26px"><a class="btn" href="orders.html">Mes commandes</a></p></div>`;
}