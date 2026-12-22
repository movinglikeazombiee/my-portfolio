function render() {
  const lines = Store.lines(), root = $("#cart");
  if (!lines.length) {
    root.innerHTML = `<div class="empty"><p class="lead">Rien ici pour l’instant. Choisissez un gâteau de fête ou une douceur pour le thé.</p><a class="btn" href="catalog.html">Voir le catalogue</a></div>`;
    return;
  }
  const sub = Store.subtotal(), left = SHOP.delivery.freeFrom - sub;
  root.innerHTML = `<div class="two"><div>${lines.map((l, i) => `
      <article class="line-item">
        <a href="product.html?id=${l.id}" tabindex="-1" aria-hidden="true"><img src="../photos/small/${l.id}.jpg" alt="" width="640" height="640"></a>
        <div><h2><a href="product.html?id=${l.id}">${l.product.name}</a></h2><p class="muted">${l.option.label}, ${rub(l.option.price)}</p>
          ${l.note ? `<p>Inscription : «${esc(l.note)}»</p>` : ""}
          <button class="link" data-line="${i}" data-act="remove" aria-label="Retirer ${l.product.name}">Retirer</button></div>
        <div class="end"><b>${rub(l.sum)}</b><div class="qty">
          <button data-line="${i}" data-act="less" aria-label="Moins : ${l.product.name}"${l.qty === 1 ? " disabled" : ""}>−</button><output>${l.qty}</output>
          <button data-line="${i}" data-act="more" aria-label="Plus : ${l.product.name}">+</button></div></div>
      </article>`).join("")}</div>
    <aside class="sum"><h2>Total</h2>
      <div class="row"><span>Desserts</span><b>${rub(sub)}</b></div>
      <div class="row"><span>Retrait</span><b>gratuit</b></div>
      <div class="row"><span>Livraison</span><b>${left > 0 ? rub(SHOP.delivery.price) : "gratuit"}</b></div>
      ${left > 0 ? `<p>Encore ${rub(left)} et la livraison est gratuite.</p>` : ""}
      <a class="btn" href="checkout.html">Passer commande</a>
      <p>Première date : ${day(Store.dates(Store.leadDays()).min)}</p></aside></div>`;
}

$("#cart").addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const { line, act } = b.dataset, l = Store.lines()[line];
  Store.setQty(l, act === "remove" ? 0 : l.qty + (act === "more" ? 1 : -1));
  const next = $(`[data-line="${line}"][data-act="${act}"]:not(:disabled)`) || $("#cart a.btn");
  if (next) next.focus({ preventScroll: true });
});
document.addEventListener("cart", render);
render();
