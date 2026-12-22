const p = Store.product(param("id"));

if (!p) {
  $("#item").innerHTML = `<div class="empty"><h1>Este postre no existe</h1><p>Quizá se retiró del catálogo.</p><a class="btn" href="catalog.html">Ver catálogo</a></div>`;
} else {
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  document.title = `${p.name} | ${SHOP.name}`;
  let opt = 0, qty = 1;

  $("#item").innerHTML = `
    <nav class="crumbs" aria-label="Ruta de navegación"><a href="index.html">Inicio</a><span><a href="catalog.html?cat=${cat.id}">${cat.name}</a></span><span>${p.name}</span></nav>
    <div class="item">
      <div class="photo"><img src="../photos/${p.id}.jpg" alt="${p.name}: ${p.short}"${p.pos ? ` style="object-position:${p.pos}"` : ""}></div>
      <form id="buy">
        <h1 data-split>${p.name}</h1>
        <p class="lead">${p.about}</p>
        <fieldset class="opts"><legend>${p.cat === "cakes" ? "Peso" : "Cantidad"}</legend>${p.opts.map((o, i) => `
          <label class="opt"><input type="radio" name="opt" value="${i}"${i ? "" : " checked"}><span><b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ""}<em>${rub(o.price)}</em></span></label>`).join("")}</fieldset>
        ${p.text ? `<div class="field"><label for="note">Dedicatoria en la tarta, gratis</label><input id="note" maxlength="40" autocomplete="off" aria-describedby="note-hint"><p class="hint" id="note-hint">Hasta 40 caracteres. Puede dejarlo vacío.</p></div>` : ""}
        <div class="order-row"><output class="total" id="total"></output>
          <div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><output id="qty" aria-label="Cantidad">1</output><button type="button" data-q="1" aria-label="Más">+</button></div>
          <button class="btn">Añadir al carrito</button></div>
        <dl class="facts">
          <div><dt>Cuándo estará lista</dt><dd>No antes del ${day(Store.dates(p.lead).min)}. Elegirá la fecha exacta al tramitar el pedido.</dd></div>
          <div><dt>Ingredientes</dt><dd>${p.made}</dd></div>
          <div><dt>Alérgenos</dt><dd>${p.has.map((a) => ALLERGENS[a]).join(", ")}. En nuestra cocina se usan harina, leche, huevos y frutos secos, por lo que puede haber trazas.</dd></div>
          <div><dt>Conservación</dt><dd>${p.cat === "cakes" || p.cat === "cheesecakes" ? CAKE_KEEP : DAY_KEEP}</dd></div>
        </dl>
      </form>
    </div>
    <section class="more"><h2 data-split>Combina bien con</h2><div class="grid">${
      [...PRODUCTS.filter((x) => x.cat === p.cat && x !== p).slice(0, 2), ...PRODUCTS.filter((x) => x.cat !== p.cat && x.first).slice(-4)].slice(0, 4).map(card).join("")}</div></section>`;

  const show = () => { $("#total").textContent = rub(p.opts[opt].price * qty); $("#qty").textContent = qty; };
  $("#buy").addEventListener("change", (e) => { if (e.target.name === "opt") { opt = +e.target.value; show(); } });
  $("#buy").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) { qty = Math.min(50, Math.max(1, qty + +b.dataset.q)); show(); } });
  $("#buy").addEventListener("submit", (e) => {
    e.preventDefault();
    Store.add(p.id, opt, qty, $("#note") ? $("#note").value : "");
    toast(p, `${p.opts[opt].label}, ${qty} en el carrito`);
  });
  show();
}
