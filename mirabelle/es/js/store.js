
const Store = (() => {
  const CART = "mirabelle-cart", ORDERS = "mirabelle-orders";
  let memory = {};

  const read = (key) => {
    try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; }
    catch { return memory[key] || []; }
  };
  const write = (key, value) => {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  };
  const changed = () => document.dispatchEvent(new CustomEvent("cart"));
  addEventListener("storage", (e) => { if (e.key === CART) changed(); });

  const product = (id) => PRODUCTS.find((p) => p.id === id);

  const lines = (items = read(CART)) => items.flatMap((item) => {
    const p = product(item.id), opt = p && p.opts[item.opt];
    return opt ? [{ ...item, product: p, option: opt, sum: opt.price * item.qty }] : [];
  });
  const count = () => lines().reduce((n, l) => n + l.qty, 0);
  const subtotal = () => lines().reduce((n, l) => n + l.sum, 0);
  const same = (a, b) => a.id === b.id && a.opt === b.opt && (a.note || "") === (b.note || "");

  function add(id, opt = 0, qty = 1, note = "") {
    const cart = read(CART), item = { id, opt, qty, note: note.trim() };
    const found = cart.find((c) => same(c, item));
    if (found) found.qty = Math.min(50, found.qty + qty); else cart.push(item);
    write(CART, cart); changed();
  }
  function setQty(line, qty) {
    let cart = read(CART);
    if (qty < 1) cart = cart.filter((c) => !same(c, line));
    else cart.forEach((c) => { if (same(c, line)) c.qty = Math.min(50, qty); });
    write(CART, cart); changed();
  }
  const clear = () => { write(CART, []); changed(); };

  const deliveryPrice = (way) =>
    way !== "delivery" ? 0 : subtotal() >= SHOP.delivery.freeFrom ? 0 : SHOP.delivery.price;

  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function dates(lead) {
    const from = new Date();
    from.setDate(from.getDate() + lead + (from.getHours() >= SHOP.lateHour ? 1 : 0));
    const to = new Date(); to.setDate(to.getDate() + SHOP.daysAhead);
    return { min: iso(from), max: iso(to) };
  }
  const leadDays = () => Math.max(1, ...lines().map((l) => l.product.lead));

  const number = () => {
    const d = iso(new Date()).slice(2).replace(/-/g, "");
    const today = read(ORDERS).filter((o) => o.number.startsWith(d)).length + 1;
    return `${d}-${String(today).padStart(2, "0")}`;
  };

  async function send(order) {
    if (!SHOP.orderUrl) return false;
    const answer = await fetch(SHOP.orderUrl, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order),
    });
    if (!answer.ok) throw new Error(`Respuesta del servidor ${answer.status}`);
    return true;
  }

  async function placeOrder(form) {
    const items = lines().map((l) => ({
      id: l.id, opt: l.opt, qty: l.qty, note: l.note || "", name: l.product.name, label: l.option.label, price: l.option.price,
    }));
    const delivery = deliveryPrice(form.way);
    const order = { kind: "order", number: number(), created: new Date().toISOString(), ...form, items, delivery, currency: SHOP.currency, total: subtotal() + delivery };
    order.sent = await send(order);
    write(ORDERS, [order, ...read(ORDERS)]);
    clear();
    return order;
  }
  async function placeRequest(form) {
    const order = { kind: "request", number: number(), created: new Date().toISOString(), ...form };
    order.sent = await send(order);
    write(ORDERS, [order, ...read(ORDERS)]);
    return order;
  }
  const orders = () => read(ORDERS);
  const order = (n) => orders().find((o) => o.number === n);
  function repeat(o) {
    let missing = 0;
    o.items.forEach((i) => { const p = product(i.id); if (p && p.opts[i.opt]) add(i.id, i.opt, i.qty, i.note); else missing++; });
    return missing;
  }

  return { product, lines, count, subtotal, add, setQty, clear, deliveryPrice, dates, leadDays, placeOrder, placeRequest, orders, order, repeat };
})();
