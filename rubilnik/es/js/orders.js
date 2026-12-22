const PAY = { card: "con tarjeta a la entrega", cash: "en efectivo a la entrega", invoice: "con factura de empresa" };
function orderHtml(o) {
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<article class="order"><header><h2>Pedido ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}</span></header>
    ${o.items.map((i) => `<div class="row"><span>${esc(i.name)}${i.label ? `, ${esc(i.label)}` : ""} × ${i.qty} ${i.unit}</span><b>${rub(i.price * i.qty, o.currency)}</b></div>`).join("")}
    <div class="row"><span>${o.way === "delivery" ? "Entrega" : "Recogida"}</span><b>${o.delivery ? rub(o.delivery, o.currency) : "gratis"}</b></div>
    <div class="row end"><span>Total</span><b>${rub(o.total, o.currency)}</b></div>
    <p class="muted" style="margin-top:12px">${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Dirección: ${esc(o.address)}` : `Recogida: ${shop ? shop.address : "tienda"}`}. Pago: ${PAY[o.pay]}${o.company ? `, ${esc(o.company)}` : ""}.</p>
    <button class="btn small ghost" data-repeat="${o.number}">Repetir pedido</button></article>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-repeat]");
  if (!b) return;
  const missing = Store.repeat(Store.order(b.dataset.repeat));
  added("Pedido de nuevo en el carrito", missing ? `Ya no se vende: ${goods(missing)}` : "A precios de hoy");
});
const box = $("#orders"), one = $("#done");
if (box) {
  const list = Store.orders();
  box.innerHTML = list.length ? list.map(orderHtml).join("") : `<div class="empty"><h2>Aún no hay pedidos</h2><p>Aquí aparecerán sus pedidos. Podrá repetirlos con un botón.</p><a class="btn" href="catalog.html">Ir al catálogo</a></div>`;
}
if (one) {
  const o = Store.order(param("n"));
  one.innerHTML = o
    ? `<div class="head"><h1>Pedido recibido</h1><p class="lead">${esc(o.name)}, su número de pedido es ${o.number}. ${o.sent ? `Llamaremos al ${esc(o.phone)} para confirmar.` : "Es una demostración: el pedido solo está guardado en este navegador y no se ha enviado."}</p></div>${orderHtml(o)}<p style="margin-top:26px"><a class="btn" href="orders.html">Mis pedidos</a></p>`
    : `<div class="head"><h1>Pedido no encontrado</h1><p class="lead">Revise el enlace o abra su lista de pedidos.</p><p style="margin-top:26px"><a class="btn" href="orders.html">Mis pedidos</a></p></div>`;
}