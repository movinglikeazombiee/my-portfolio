function render() {
  const lines = Store.lines(), root = $("#cart");
  if (!lines.length) {
    root.innerHTML = `<div class="empty"><p class="lead">Aún no hay nada. Elija una tarta para una fiesta o algo para el té.</p><a class="btn" href="catalog.html">Ver catálogo</a></div>`;
    return;
  }
  const sub = Store.subtotal(), left = SHOP.delivery.freeFrom - sub;
  root.innerHTML = `<div class="two"><div>${lines.map((l, i) => `
      <article class="line-item">
        <a href="product.html?id=${l.id}" tabindex="-1" aria-hidden="true"><img src="../photos/small/${l.id}.jpg" alt="" width="640" height="640"></a>
        <div><h2><a href="product.html?id=${l.id}">${l.product.name}</a></h2><p class="muted">${l.option.label}, ${rub(l.option.price)}</p>
          ${l.note ? `<p>Dedicatoria: «${esc(l.note)}»</p>` : ""}
          <button class="link" data-line="${i}" data-act="remove" aria-label="Quitar ${l.product.name}">Quitar</button></div>
        <div class="end"><b>${rub(l.sum)}</b><div class="qty">
          <button data-line="${i}" data-act="less" aria-label="Menos: ${l.product.name}"${l.qty === 1 ? " disabled" : ""}>−</button><output>${l.qty}</output>
          <button data-line="${i}" data-act="more" aria-label="Más: ${l.product.name}">+</button></div></div>
      </article>`).join("")}</div>
    <aside class="sum"><h2>Total</h2>
      <div class="row"><span>Postres</span><b>${rub(sub)}</b></div>
      <div class="row"><span>Recogida</span><b>gratis</b></div>
      <div class="row"><span>Entrega</span><b>${left > 0 ? rub(SHOP.delivery.price) : "gratis"}</b></div>
      ${left > 0 ? `<p>Añada ${rub(left)} más y la entrega será gratis.</p>` : ""}
      <a class="btn" href="checkout.html">Hacer el pedido</a>
      <p>Primera fecha: ${day(Store.dates(Store.leadDays()).min)}</p></aside></div>`;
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
