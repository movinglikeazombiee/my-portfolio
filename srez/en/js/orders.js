const PAY = { cash: "Cash on receipt", card: "Card on receipt" };

function details(o) {
  if (o.kind === "request") return `<ul><li>${esc(o.event)}, guests: ${o.guests}</li><li>${day(o.date)}</li>${o.comment ? `<li>${esc(o.comment)}</li>` : ""}</ul>`;
  const shop = SHOP.shops.find((s) => s.id === o.shop);
  return `<ul>${o.items.map((i) => `<li>${esc(i.name)}, ${esc(i.label)}, × ${i.qty}, ${rub(i.price * i.qty, o.currency)}${i.note ? `. Inscription: “${esc(i.note)}»` : ""}</li>`).join("")}</ul>
    <p>${day(o.date)}, ${esc(o.slot)}. ${o.way === "delivery" ? `Delivery: ${esc(o.address)}, ${o.delivery ? rub(o.delivery, o.currency) : "free"}` : `Pickup: ${shop ? shop.address : ""}`}. ${PAY[o.pay]}.</p>`;
}
const unsent = `<p class="note"><b>This is a demo site.</b> The order is saved only in this browser and has not been sent anywhere.</p>`;

const done = $("#done"), list = $("#orders");

if (done) {
  const o = Store.order(param("n"));
  document.title = o ? `Order ${o.number}` : "Order not found";
  done.innerHTML = !o
    ? `<div class="empty"><h1>Order not found</h1><p>Orders are kept in the browser where you placed them.</p><a class="btn" href="catalog.html">Open catalogue</a></div>`
    : `<div class="empty" style="max-width:760px"><h1 data-split>${o.kind === "request" ? "Request" : "Order"} ${o.sent ? (o.kind === "request" ? "sent" : "placed") : (o.kind === "request" ? "saved" : "saved")}</h1>
        <p class="lead">${esc(o.name)}, your ${o.kind === "request" ? "request number is" : "order number is"} ${o.number}. ${o.sent ? `We will call ${esc(o.phone)} to confirm.` : ""}</p>${o.sent ? "" : unsent}
        ${details(o)}${o.total ? `<p class="total">${rub(o.total, o.currency)}</p>` : ""}
        <div class="order-row"><a class="btn" href="orders.html">My orders</a><a class="btn line" href="catalog.html">To catalogue</a></div></div>`;
}

if (list) {
  const all = Store.orders();
  list.innerHTML = !all.length
    ? `<div class="empty"><p class="lead">You have not ordered anything from this device yet.</p><a class="btn" href="catalog.html">Open catalogue</a></div>`
    : `${all.some((o) => !o.sent) ? unsent : ""}${all.map((o) => `<article class="order">
        <header><h2>${o.kind === "request" ? "Request" : "Order"} ${o.number}</h2><span class="muted">${new Date(o.created).toLocaleDateString("en-GB")}</span>${o.total ? `<b>${rub(o.total, o.currency)}</b>` : ""}</header>
        ${details(o)}${o.kind === "order" ? `<div class="acts"><button class="link" data-repeat="${o.number}">Order again</button></div>` : ""}</article>`).join("")}`;
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-repeat]");
    if (b) { Store.repeat(Store.order(b.dataset.repeat)); location.href = "cart.html"; }
  });
}
