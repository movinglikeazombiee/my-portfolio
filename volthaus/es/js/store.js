
const Store = (() => {
  const CART = "volthaus-cart", ORDERS = "volthaus-orders", COMPARE = "volthaus-compare";
  const MAX = 999, COMPARE_MAX = 4;
  const memory = {};

  const read = (key) => {
    try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : memory[key] || []; }
    catch { return memory[key] || []; }
  };
  const write = (key, value) => {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  const say = (name) => document.dispatchEvent(new CustomEvent(name));
  addEventListener("storage", (e) => {
    if (e.key === CART) say("cart");
    if (e.key === COMPARE) say("compare");
  });

  const product = (id) => PRODUCTS.find((p) => p.id === id);

  const lines = () => read(CART).flatMap((item) => {
    const p = product(item.id), option = p && p.opts[item.opt];
    return option ? [{ ...item, product: p, option, sum: option.price * item.qty }] : [];
  });
  const count = () => lines().length;
  const subtotal = () => lines().reduce((n, l) => n + l.sum, 0);
  const same = (a, b) => a.id === b.id && a.opt === b.opt;

  function addMany(items) {
    const cart = read(CART);
    for (const { id, opt = 0, qty = 1 } of items) {
      const found = cart.find((c) => same(c, { id, opt }));
      if (found) found.qty = Math.min(MAX, found.qty + qty); else cart.push({ id, opt, qty: Math.min(MAX, qty) });
    }
    write(CART, cart); say("cart");
  }
  const add = (id, opt = 0, qty = 1) => addMany([{ id, opt, qty }]);
  function setQty(line, qty) {
    let cart = read(CART);
    if (qty < 1) cart = cart.filter((c) => !same(c, line));
    else cart.forEach((c) => { if (same(c, line)) c.qty = Math.min(MAX, qty); });
    write(CART, cart); say("cart");
  }
  const clear = () => { write(CART, []); say("cart"); };

  const compared = () => read(COMPARE).filter(product);
  function toggleCompare(id) {
    const list = compared(), has = list.includes(id);
    if (!has && list.length >= COMPARE_MAX) return null;
    write(COMPARE, has ? list.filter((x) => x !== id) : [...list, id]); say("compare");
    return !has;
  }
  const clearCompare = () => { write(COMPARE, []); say("compare"); };

  const deliveryPrice = (way) => way !== "delivery" || subtotal() >= SHOP.delivery.freeFrom ? 0 : SHOP.delivery.price;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function dates() {
    const from = new Date(), to = new Date();
    from.setDate(from.getDate() + 1 + (from.getHours() >= SHOP.lateHour ? 1 : 0));
    to.setDate(to.getDate() + SHOP.daysAhead);
    return { min: iso(from), max: iso(to) };
  }

  const number = () => {
    const d = iso(new Date()).slice(2).replace(/-/g, "");
    return `${d}-${String(read(ORDERS).filter((o) => o.number.startsWith(d)).length + 1).padStart(2, "0")}`;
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
    const items = lines().map((l) => ({ id: l.id, opt: l.opt, qty: l.qty, unit: l.product.unit || "ud.", name: l.product.name, label: l.option.label, price: l.option.price }));
    const delivery = deliveryPrice(form.way);
    const order = { number: number(), created: new Date().toISOString(), ...form, items, delivery, currency: SHOP.currency, total: subtotal() + delivery };
    order.sent = await send(order);
    write(ORDERS, [order, ...read(ORDERS)]);
    clear();
    return order;
  }
  const orders = () => read(ORDERS);
  const order = (n) => orders().find((o) => o.number === n);
  function repeat(o) {
    const have = o.items.filter((i) => { const p = product(i.id); return p && p.opts[i.opt]; });
    addMany(have);
    return o.items.length - have.length;
  }

  return { MAX, COMPARE_MAX, product, lines, count, subtotal, add, addMany, setQty, clear, compared, toggleCompare, clearCompare, deliveryPrice, dates, placeOrder, orders, order, repeat };
})();
