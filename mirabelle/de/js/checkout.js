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
  name: (v) => !v && "Bitte geben Sie Ihren Namen an.",
  phone: (v) => !phoneOk(v) && "Geben Sie die vollständige Nummer ein, zum Beispiel +49 30 12345678.",
};
const dateRule = (range) => (v) => !v ? "Wählen Sie ein Datum." : (v < range.min || v > range.max) && `Mögliche Termine: ${day(range.min)} bis ${day(range.max)}.`;

async function submit(form, action) {
  const btn = $("button[type=submit]", form), text = btn.textContent;
  btn.disabled = true; btn.textContent = "Wird gesendet…"; $("#send-err").textContent = "";
  try { location.href = `order.html?n=${(await action()).number}`; }
  catch { $("#send-err").textContent = `Senden fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut oder rufen Sie an: ${SHOP.phone}.`; btn.disabled = false; btn.textContent = text; }
}
function setDate(input, range) { input.min = range.min; input.max = range.max; $("#date-hint").textContent = `Frühester Termin: ${day(range.min)}.`; }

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
    $("#way-price").textContent = Store.deliveryPrice("delivery") ? rub(SHOP.delivery.price) : "kostenlos";
    $("#sum").innerHTML = `<h2>Ihre Bestellung</h2>${lines.map((l) => `<div class="row"><span>${l.product.name}, ${l.option.label}${l.qty > 1 ? ` × ${l.qty}` : ""}</span><b>${rub(l.sum)}</b></div>`).join("")}
      <div class="row"><span>${way === "delivery" ? "Lieferung" : "Abholung"}</span><b>${cost ? rub(cost) : "kostenlos"}</b></div>
      <div class="row end"><span>Zu zahlen</span><b class="total">${rub(Store.subtotal() + cost)}</b></div><a class="link" href="cart.html">Warenkorb ändern</a>`;
  };
  order.addEventListener("change", (e) => { if (e.target.name === "way") render(); });
  document.addEventListener("cart", render);
  render();

  order.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = order.elements, delivery = f.way.value === "delivery";
    const ok = check(order, { ...people, date: dateRule(range), address: (v) => delivery && v.length < 6 && "Geben Sie Straße, Hausnummer und Wohnung an." });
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
    const ok = check(request, { event: (v) => !v && "Wählen Sie einen Anlass.", guests: (v) => !(v >= 1 && v <= 300) && "Geben Sie eine Zahl von 1 bis 300 ein.", date: dateRule(range), ...people });
    if (!ok) return;
    submit(request, () => Store.placeRequest({ event: f.event.value, guests: +f.guests.value, date: f.date.value, comment: f.comment.value.trim(), name: f.name.value.trim(), phone: f.phone.value.trim() }));
  });
}
