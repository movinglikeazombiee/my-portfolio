const PAY = { card: "by card on receipt", cash: "in cash on receipt", invoice: "by company invoice" };
function orderHtml(o) {
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<article class="order"><header><h2>Order ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span></header>
    ${o.items.map((i) => `<div class="row"><span>${esc(i.name)}${i.label ? `, ${esc(i.label)}` : ""} × ${i.qty} ${i.unit}</span><b>${rub(i.price * i.qty, o.currency)}</b></div>`).join("")}
    <div class="row"><span>${o.way === "delivery" ? "Delivery" : "Pickup"}</span><b>${o.delivery ? rub(o.delivery, o.currency) : "free"}</b></div>
    <div class="row end"><span>Total</span><b>${rub(o.total, o.currency)}</b></div>
    <p class="muted" style="margin-top:12px">${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Address: ${esc(o.address)}` : `Pickup: ${shop ? shop.address : "shop"}`}. Payment: ${PAY[o.pay]}${o.company ? `, ${esc(o.company)}` : ""}.</p>
    <button class="btn small ghost" data-repeat="${o.number}">Order again</button></article>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-repeat]");
  if (!b) return;
  const missing = Store.repeat(Store.order(b.dataset.repeat));
  added("Order is back in your basket", missing ? `No longer sold: ${goods(missing)}` : "At today’s prices");
});
const box = $("#orders"), one = $("#done");
if (box) {
  const list = Store.orders();
  box.innerHTML = list.length ? list.map(orderHtml).join("") : `<div class="empty"><h2>No orders yet</h2><p>Your orders will appear here. You can repeat any of them with one button.</p><a class="btn" href="catalog.html">Go to catalogue</a></div>`;
}
if (one) {
  const o = Store.order(param("n"));
  one.innerHTML = o
    ? `<div class="head"><h1>Order received</h1><p class="lead">${esc(o.name)}, your order number is ${o.number}. ${o.sent ? `We will call ${esc(o.phone)} to confirm.` : "This is a demo: the order is saved only in this browser and has not been sent to the shop."}</p></div>${orderHtml(o)}<p style="margin-top:26px"><a class="btn" href="orders.html">My orders</a></p>`
    : `<div class="head"><h1>Order not found</h1><p class="lead">Check the link or open your list of orders.</p><p style="margin-top:26px"><a class="btn" href="orders.html">My orders</a></p></div>`;
}