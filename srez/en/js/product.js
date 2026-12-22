const p = Store.product(param("id"));

if (!p) {
  $("#item").innerHTML = `<div class="empty"><h1>No such dessert</h1><p>It may have been removed from the catalogue.</p><a class="btn" href="catalog.html">Open catalogue</a></div>`;
} else {
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  document.title = `${p.name} | ${SHOP.name}`;
  let opt = 0, qty = 1;

  $("#item").innerHTML = `
    <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span><a href="catalog.html?cat=${cat.id}">${cat.name}</a></span><span>${p.name}</span></nav>
    <div class="item">
      <div class="photo"><img src="../photos/${p.id}.jpg" alt="${p.name}: ${p.short}"${p.pos ? ` style="object-position:${p.pos}"` : ""}></div>
      <form id="buy">
        <h1 data-split>${p.name}</h1>
        <p class="lead">${p.about}</p>
        <fieldset class="opts"><legend>${p.cat === "cakes" ? "Weight" : "How many"}</legend>${p.opts.map((o, i) => `
          <label class="opt"><input type="radio" name="opt" value="${i}"${i ? "" : " checked"}><span><b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ""}<em>${rub(o.price)}</em></span></label>`).join("")}</fieldset>
        ${p.text ? `<div class="field"><label for="note">Inscription on the cake, free</label><input id="note" maxlength="40" autocomplete="off" aria-describedby="note-hint"><p class="hint" id="note-hint">Up to 40 characters. You can leave it empty.</p></div>` : ""}
        <div class="order-row"><output class="total" id="total"></output>
          <div class="qty"><button type="button" data-q="-1" aria-label="Less">−</button><output id="qty" aria-label="Quantity">1</output><button type="button" data-q="1" aria-label="More">+</button></div>
          <button class="btn">Add to basket</button></div>
        <dl class="facts">
          <div><dt>When it can be ready</dt><dd>Not before ${day(Store.dates(p.lead).min)}. You choose the exact date at checkout.</dd></div>
          <div><dt>Ingredients</dt><dd>${p.made}</dd></div>
          <div><dt>Allergens</dt><dd>${p.has.map((a) => ALLERGENS[a]).join(", ")}. Our kitchen works with flour, milk, eggs and nuts, so traces are possible.</dd></div>
          <div><dt>Storage</dt><dd>${p.cat === "cakes" || p.cat === "cheesecakes" ? CAKE_KEEP : DAY_KEEP}</dd></div>
        </dl>
      </form>
    </div>
    <section class="more"><h2 data-split>Goes well with</h2><div class="grid">${
      [...PRODUCTS.filter((x) => x.cat === p.cat && x !== p).slice(0, 2), ...PRODUCTS.filter((x) => x.cat !== p.cat && x.first).slice(-4)].slice(0, 4).map(card).join("")}</div></section>`;

  const show = () => { $("#total").textContent = rub(p.opts[opt].price * qty); $("#qty").textContent = qty; };
  $("#buy").addEventListener("change", (e) => { if (e.target.name === "opt") { opt = +e.target.value; show(); } });
  $("#buy").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) { qty = Math.min(50, Math.max(1, qty + +b.dataset.q)); show(); } });
  $("#buy").addEventListener("submit", (e) => {
    e.preventDefault();
    Store.add(p.id, opt, qty, $("#note") ? $("#note").value : "");
    toast(p, `${p.opts[opt].label}, ${qty} in your basket`);
  });
  show();
}
