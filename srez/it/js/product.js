const p = Store.product(param("id"));

if (!p) {
  $("#item").innerHTML = `<div class="empty"><h1>Questo dolce non esiste</h1><p>Forse è stato tolto dal catalogo.</p><a class="btn" href="catalog.html">Apri il catalogo</a></div>`;
} else {
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  document.title = `${p.name} | ${SHOP.name}`;
  let opt = 0, qty = 1;

  $("#item").innerHTML = `
    <nav class="crumbs" aria-label="Percorso"><a href="index.html">Home</a><span><a href="catalog.html?cat=${cat.id}">${cat.name}</a></span><span>${p.name}</span></nav>
    <div class="item">
      <div class="photo"><img src="../photos/${p.id}.jpg" alt="${p.name}: ${p.short}"${p.pos ? ` style="object-position:${p.pos}"` : ""}></div>
      <form id="buy">
        <h1 data-split>${p.name}</h1>
        <p class="lead">${p.about}</p>
        <fieldset class="opts"><legend>${p.cat === "cakes" ? "Peso" : "Quantità"}</legend>${p.opts.map((o, i) => `
          <label class="opt"><input type="radio" name="opt" value="${i}"${i ? "" : " checked"}><span><b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ""}<em>${rub(o.price)}</em></span></label>`).join("")}</fieldset>
        ${p.text ? `<div class="field"><label for="note">Scritta sulla torta, gratis</label><input id="note" maxlength="40" autocomplete="off" aria-describedby="note-hint"><p class="hint" id="note-hint">Fino a 40 caratteri. Si può lasciare vuoto.</p></div>` : ""}
        <div class="order-row"><output class="total" id="total"></output>
          <div class="qty"><button type="button" data-q="-1" aria-label="Meno">−</button><output id="qty" aria-label="Quantità">1</output><button type="button" data-q="1" aria-label="Più">+</button></div>
          <button class="btn">Aggiungi al carrello</button></div>
        <dl class="facts">
          <div><dt>Quando è pronto</dt><dd>Non prima di ${day(Store.dates(p.lead).min)}. La data esatta si sceglie al momento dell’ordine.</dd></div>
          <div><dt>Ingredienti</dt><dd>${p.made}</dd></div>
          <div><dt>Allergeni</dt><dd>${p.has.map((a) => ALLERGENS[a]).join(", ")}. Nella nostra cucina si usano farina, latte, uova e frutta a guscio, quindi sono possibili tracce.</dd></div>
          <div><dt>Conservazione</dt><dd>${p.cat === "cakes" || p.cat === "cheesecakes" ? CAKE_KEEP : DAY_KEEP}</dd></div>
        </dl>
      </form>
    </div>
    <section class="more"><h2 data-split>Si abbina a</h2><div class="grid">${
      [...PRODUCTS.filter((x) => x.cat === p.cat && x !== p).slice(0, 2), ...PRODUCTS.filter((x) => x.cat !== p.cat && x.first).slice(-4)].slice(0, 4).map(card).join("")}</div></section>`;

  const show = () => { $("#total").textContent = rub(p.opts[opt].price * qty); $("#qty").textContent = qty; };
  $("#buy").addEventListener("change", (e) => { if (e.target.name === "opt") { opt = +e.target.value; show(); } });
  $("#buy").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) { qty = Math.min(50, Math.max(1, qty + +b.dataset.q)); show(); } });
  $("#buy").addEventListener("submit", (e) => {
    e.preventDefault();
    Store.add(p.id, opt, qty, $("#note") ? $("#note").value : "");
    toast(p, `${p.opts[opt].label}, ${qty} nel carrello`);
  });
  show();
}
