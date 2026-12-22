const p = Store.product(param("id"));

if (!p) {
  $("#item").innerHTML = `<div class="empty"><h1>Dieses Dessert gibt es nicht</h1><p>Vielleicht wurde es aus dem Sortiment genommen.</p><a class="btn" href="catalog.html">Zum Sortiment</a></div>`;
} else {
  const cat = CATEGORIES.find((c) => c.id === p.cat);
  document.title = `${p.name} | ${SHOP.name}`;
  let opt = 0, qty = 1;

  $("#item").innerHTML = `
    <nav class="crumbs" aria-label="Brotkrumen"><a href="index.html">Startseite</a><span><a href="catalog.html?cat=${cat.id}">${cat.name}</a></span><span>${p.name}</span></nav>
    <div class="item">
      <div class="photo"><img src="../photos/${p.id}.jpg" alt="${p.name}: ${p.short}"${p.pos ? ` style="object-position:${p.pos}"` : ""}></div>
      <form id="buy">
        <h1 data-split>${p.name}</h1>
        <p class="lead">${p.about}</p>
        <fieldset class="opts"><legend>${p.cat === "cakes" ? "Gewicht" : "Menge"}</legend>${p.opts.map((o, i) => `
          <label class="opt"><input type="radio" name="opt" value="${i}"${i ? "" : " checked"}><span><b>${o.label}</b>${o.hint ? `<small>${o.hint}</small>` : ""}<em>${rub(o.price)}</em></span></label>`).join("")}</fieldset>
        ${p.text ? `<div class="field"><label for="note">Beschriftung der Torte, kostenlos</label><input id="note" maxlength="40" autocomplete="off" aria-describedby="note-hint"><p class="hint" id="note-hint">Bis zu 40 Zeichen. Kann leer bleiben.</p></div>` : ""}
        <div class="order-row"><output class="total" id="total"></output>
          <div class="qty"><button type="button" data-q="-1" aria-label="Weniger">−</button><output id="qty" aria-label="Menge">1</output><button type="button" data-q="1" aria-label="Mehr">+</button></div>
          <button class="btn">In den Warenkorb</button></div>
        <dl class="facts">
          <div><dt>Frühester Termin</dt><dd>Nicht vor ${day(Store.dates(p.lead).min)}. Den genauen Termin wählen Sie an der Kasse.</dd></div>
          <div><dt>Zutaten</dt><dd>${p.made}</dd></div>
          <div><dt>Allergene</dt><dd>${p.has.map((a) => ALLERGENS[a]).join(", ")}. In unserer Küche werden Mehl, Milch, Eier und Nüsse verarbeitet, Spuren sind daher möglich.</dd></div>
          <div><dt>Aufbewahrung</dt><dd>${p.cat === "cakes" || p.cat === "cheesecakes" ? CAKE_KEEP : DAY_KEEP}</dd></div>
        </dl>
      </form>
    </div>
    <section class="more"><h2 data-split>Dazu passt</h2><div class="grid">${
      [...PRODUCTS.filter((x) => x.cat === p.cat && x !== p).slice(0, 2), ...PRODUCTS.filter((x) => x.cat !== p.cat && x.first).slice(-4)].slice(0, 4).map(card).join("")}</div></section>`;

  const show = () => { $("#total").textContent = rub(p.opts[opt].price * qty); $("#qty").textContent = qty; };
  $("#buy").addEventListener("change", (e) => { if (e.target.name === "opt") { opt = +e.target.value; show(); } });
  $("#buy").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) { qty = Math.min(50, Math.max(1, qty + +b.dataset.q)); show(); } });
  $("#buy").addEventListener("submit", (e) => {
    e.preventDefault();
    Store.add(p.id, opt, qty, $("#note") ? $("#note").value : "");
    toast(p, `${p.opts[opt].label}, ${qty} im Warenkorb`);
  });
  show();
}
