const item = Store.product(param("id")), root = $("#main");

if (!item) {
  root.innerHTML = `<section class="wrap head body"><h1>Diesen Artikel gibt es nicht</h1><p class="lead">Vielleicht wird er nicht mehr verkauft oder der Link ist unvollständig.</p><p style="margin-top:26px"><a class="btn" href="catalog.html">Zum Katalog</a></p></section>`;
} else {
  const cat = CATEGORIES.find((c) => c.id === item.cat);
  let opt = item.opts[+param("opt")] ? +param("opt") : 0, qty = item.unit === "m" ? 10 : 1;
  document.title = `${item.name} | ${SHOP.name}`;
  const like = PRODUCTS.filter((p) => p.cat === item.cat && p !== item).slice(0, 4);

  root.innerHTML = `<section class="wrap body">
    <div class="item">
      <div class="stage">${pic(item).replace('alt=""', `alt="${esc(item.alt || item.name)}"`)}${item.series ? '<p class="series">Das Foto zeigt eine Ausführung der Serie</p>' : ""}</div>
      <div class="info">
        <nav class="crumbs" aria-label="Brotkrumen"><a href="catalog.html">Katalog</a><a href="catalog.html?cat=${cat.id}">${cat.name}</a></nav>
        <h1>${item.name}</h1><p class="lead">${item.text}</p>
        ${item.opts.length > 1 ? `<b id="opt-name">${item.optName}</b><div class="chips" role="radiogroup" aria-labelledby="opt-name">${item.opts.map((o, i) => `<label class="chip"><input type="radio" name="opt" value="${i}"${i === opt ? " checked" : ""}><span>${o.label}</span></label>`).join("")}</div>` : ""}
        <div class="price" aria-live="polite" id="price"></div>
        <div class="act">${qtyBox(qty, item.name, item.unit || "Stk.")}<button class="btn" id="buy">In den Warenkorb</button>
          <button class="round" data-cmp="${item.id}" aria-label="Vergleichen">${ICON.compare}</button></div>
        <p class="muted" id="sum-hint"></p>
        ${item.help ? `<p class="note">${item.help}</p>` : ""}
        <h2>Technische Daten</h2><table class="specs"><tbody id="specs"></tbody></table>
      </div>
    </div></section>
    ${like.length ? `<section class="plastic" style="padding:clamp(60px,7vw,110px) 0"><div class="wrap"><h2>Mehr aus diesem Bereich</h2><div class="grid two" style="margin-top:20px">${like.map((p) => card(p)).join("")}</div></div></section>` : ""}`;

  const show = () => {
    const o = item.opts[opt];
    $("#price").innerHTML = `${rub(o.price)}<small>${per(item)}</small>`;
    $("#sum-hint").textContent = qty > 1 ? `Für ${qty} ${item.unit || "Stk."}: ${rub(o.price * qty)}` : "";
    $("#specs").innerHTML = specRows(item, o).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("");
  };
  qtyWatch($(".qty"), 1, (n) => { qty = n; show(); });
  root.addEventListener("change", (e) => {
    if (e.target.name !== "opt") return;
    opt = +e.target.value; show();
    try { history.replaceState(null, "", url(item, opt)); } catch {}
  });
  $("#buy").onclick = () => {
    Store.add(item.id, opt, qty);
    added(item.name, `${item.opts.length > 1 ? `${item.opts[opt].label}, ` : ""}${qty} ${item.unit || "Stk."}: im Warenkorb`);
  };
  show();
}