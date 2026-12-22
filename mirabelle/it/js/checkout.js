const phoneOk = (v) => { const n = v.replace(/\D/g, ""); return n.length >= 10 && n.length <= 15; };

function check(form, rules) {
  let first = null;
  for (const [name, test] of Object.entries(rules)) {
    const input = form.elements[name], text = test(input.value.trim()) || "", err = $(`#${name}-err`);
    err.textContent = text;
    input.setAttribute("aria-invalid", !!text);
    if (text && !first) first = input;
  }
  if (first) first.focus();
  return !first;
}
const people = {
  name: (v) => !v && "Indicate il vostro nome.",
  phone: (v) => !phoneOk(v) && "Inserite il numero completo, per esempio +39 06 1234 5678.",
};
const dateRule = (range) => (v) => !v ? "Scegliete una data." : (v < range.min || v > range.max) && `Date disponibili: ${day(range.min)} a ${day(range.max)}.`;

async function submit(form, action) {
  const btn = $("button[type=submit]", form), text = btn.textContent;
  btn.disabled = true; btn.textContent = "Invio…"; $("#send-err").textContent = "";
  try { location.href = `order.html?n=${(await action()).number}`; }
  catch { $("#send-err").textContent = `Invio non riuscito. Controllate la connessione e riprovate, oppure chiamate: ${SHOP.phone}.`; btn.disabled = false; btn.textContent = text; }
}
function setDate(input, range) { input.min = range.min; input.max = range.max; $("#date-hint").textContent = `Prima data: ${day(range.min)}.`; }

const order = $("#order"), request = $("#request");

if (order) {
  const last = Store.orders().find((o) => o.kind === "order");
  if (last) ["name", "phone", "address"].forEach((k) => { order.elements[k].value = last[k] || ""; });
  $("#shops").innerHTML = SHOP.shops.map((s, i) => `<label class="opt"><input type="radio" name="shop" value="${s.id}"${i ? "" : " checked"}><span><b>${s.address}</b><small>${s.hours}</small></span></label>`).join("");
  order.elements.slot.innerHTML = SHOP.slots.map((s) => `<option>${s}</option>`).join("");
  const range = Store.dates(Store.leadDays());
  setDate(order.elements.date, range);

  const render = () => {
    const lines = Store.lines();
    $("#none").hidden = !!lines.length; $("#both").hidden = !lines.length;
    if (!lines.length) return;
    const way = order.elements.way.value, cost = Store.deliveryPrice(way);
    $("#pickup-box").hidden = way !== "pickup"; $("#address-box").hidden = way !== "delivery";
    $("#way-price").textContent = Store.deliveryPrice("delivery") ? rub(SHOP.delivery.price) : "gratis";
    $("#sum").innerHTML = `<h2>Il vostro ordine</h2>${lines.map((l) => `<div class="row"><span>${l.product.name}, ${l.option.label}${l.qty > 1 ? ` × ${l.qty}` : ""}</span><b>${rub(l.sum)}</b></div>`).join("")}
      <div class="row"><span>${way === "delivery" ? "Consegna" : "Ritiro"}</span><b>${cost ? rub(cost) : "gratis"}</b></div>
      <div class="row end"><span>Da pagare</span><b class="total">${rub(Store.subtotal() + cost)}</b></div><a class="link" href="cart.html">Modifica carrello</a>`;
  };
  order.addEventListener("change", (e) => { if (e.target.name === "way") render(); });
  document.addEventListener("cart", render);
  render();

  order.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = order.elements, delivery = f.way.value === "delivery";
    const ok = check(order, { ...people, date: dateRule(range), address: (v) => delivery && v.length < 6 && "Indicate via, numero e interno." });
    if (!ok) return;
    submit(order, () => Store.placeOrder({
      name: f.name.value.trim(), phone: f.phone.value.trim(), way: f.way.value, date: f.date.value, slot: f.slot.value,
      address: delivery ? f.address.value.trim() : "", shop: delivery ? "" : f.shop.value, pay: f.pay.value, comment: f.comment.value.trim(),
    }));
  });
}

if (request) {
  const range = Store.dates(5);
  setDate(request.elements.date, range);
  request.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = request.elements;
    const ok = check(request, { event: (v) => !v && "Scegliete un’occasione.", guests: (v) => !(v >= 1 && v <= 300) && "Inserite un numero da 1 a 300.", date: dateRule(range), ...people });
    if (!ok) return;
    submit(request, () => Store.placeRequest({ event: f.event.value, guests: +f.guests.value, date: f.date.value, comment: f.comment.value.trim(), name: f.name.value.trim(), phone: f.phone.value.trim() }));
  });
}
