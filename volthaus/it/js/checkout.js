const form = $("#order"), f = form.elements, range = Store.dates();
const phoneOk = (v) => { const n = v.replace(/\D/g, ""); return n.length >= 10 && n.length <= 15 && /^[\d\s()+-]+$/.test(v); };
const RULES = {
  name: (v) => !v && "Indicate il vostro nome.",
  phone: (v) => !phoneOk(v) && "Inserite il numero completo, per esempio +39 06 1234 5678.",
  address: (v) => f.way.value === "delivery" && v.length < 6 && "Indicate via, numero e interno.",
  date: (v) => !v ? "Scegliete una data." : (v < range.min || v > range.max) && `Date disponibili: ${day(range.min)} a ${day(range.max)}.`,
  company: (v) => f.pay.value === "invoice" && !v && "Indicate il nome dell’azienda.",
  inn: (v) => f.pay.value === "invoice" && !/^[A-Z]{2}[A-Z0-9]{8,12}$/i.test(v.replace(/[\s.-]/g, "")) && "Inserite la partita IVA con il codice paese, per esempio IT12345678901.",
};
const test = (name) => {
  const input = f[name], text = RULES[name](input.value.trim()) || "";
  $(`#${name}-err`).textContent = text; input.setAttribute("aria-invalid", !!text);
  return !text;
};
Object.keys(RULES).forEach((n) => f[n].addEventListener("input", () => { if (f[n].getAttribute("aria-invalid") === "true") test(n); }));

const last = Store.orders()[0];
if (last) ["name", "phone", "address"].forEach((k) => { f[k].value = last[k] || ""; });
$("#shops").innerHTML = SHOP.shops.map((s, i) => `<label class="opt"><input type="radio" name="shop" value="${s.id}"${i ? "" : " checked"}><span><b>${s.address}</b><small>${s.hours}</small></span></label>`).join("");
f.slot.innerHTML = SHOP.slots.map((s) => `<option>${s}</option>`).join("");
f.date.min = range.min; f.date.max = range.max; f.date.value = range.min;
$("#date-hint").textContent = `Prima data: ${day(range.min)}.`;

function render() {
  const lines = Store.lines(), way = f.way.value, cost = Store.deliveryPrice(way);
  $("#none").hidden = !!lines.length; $("#both").hidden = !lines.length;
  $("#pickup-box").hidden = way !== "pickup"; $("#address-box").hidden = way !== "delivery"; $("#company-box").hidden = f.pay.value !== "invoice";
  $("#way-price").textContent = Store.deliveryPrice("delivery") ? rub(SHOP.delivery.price) : "Gratis";
  $("#sum").innerHTML = `<h2>Il vostro ordine</h2>${lines.map((l) => `<div class="row"><span>${l.product.name}${l.product.opts.length > 1 ? `, ${l.option.label}` : ""} × ${l.qty} ${l.product.unit || "pz"}</span><b>${rub(l.sum)}</b></div>`).join("")}
    <div class="row"><span>${way === "delivery" ? "Consegna" : "Ritiro"}</span><b>${cost ? rub(cost) : "gratis"}</b></div>
    <div class="row end"><span>Da pagare</span><b>${rub(Store.subtotal() + cost)}</b></div><a class="link" href="cart.html">Modifica carrello</a>`;
}
form.addEventListener("change", (e) => { if (e.target.name === "way" || e.target.name === "pay") render(); });
document.addEventListener("cart", render);
render();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bad = Object.keys(RULES).filter((n) => !test(n));
  if (bad.length) { f[bad[0]].focus(); return; }
  const btn = $("button[type=submit]", form), text = btn.textContent, delivery = f.way.value === "delivery", firm = f.pay.value === "invoice";
  btn.disabled = true; btn.textContent = "Invio…"; $("#send-err").textContent = "";
  try {
    const o = await Store.placeOrder({
      name: f.name.value.trim(), phone: f.phone.value.trim(), way: f.way.value, date: f.date.value, slot: f.slot.value, pay: f.pay.value,
      address: delivery ? f.address.value.trim() : "", shop: delivery ? "" : f.shop.value,
      company: firm ? f.company.value.trim() : "", inn: firm ? f.inn.value.trim() : "", comment: f.comment.value.trim(),
    });
    location.href = `order.html?n=${o.number}`;
  } catch {
    $("#send-err").textContent = `Invio non riuscito. Controllate la connessione e riprovate, oppure chiamate: ${SHOP.phone}.`;
    btn.disabled = false; btn.textContent = text;
  }
});