function render() {
  const lines = Store.lines(), sum = Store.subtotal(), left = SHOP.delivery.freeFrom - sum;
  $("#none").hidden = !!lines.length; $("#both").hidden = !lines.length;
  $("#lines").innerHTML = lines.map((l) => `<div class="line"><a class="thumb" href="${url(l.product, l.opt)}" tabindex="-1" aria-hidden="true">${pic(l.product)}</a>
    <div><h3><a href="${url(l.product, l.opt)}">${l.product.name}</a></h3><p>${l.product.opts.length > 1 ? `${l.option.label}, ` : ""}${rub(l.option.price)}${per(l.product) || " za sztukę"}</p></div>
    ${qtyBox(l.qty, l.product.name, l.product.unit || "szt.")}<b>${rub(l.sum)}</b><button class="round" data-del aria-label="Usuń: ${esc(l.product.name)}">${ICON.close}</button></div>`).join("");
  $$(".line").forEach((el, i) => {
    qtyWatch($(".qty", el), 0, (n) => {
      const at = document.activeElement && document.activeElement.dataset.step;
      Store.setQty(lines[i], n);
      const row = $$(".line")[i];
      if (row && at) $(`[data-step="${at}"]`, row).focus({ preventScroll: true });
    });
    $("[data-del]", el).onclick = () => { Store.setQty(lines[i], 0); toast(lines[i].product.name, "Usunięto z koszyka"); };
  });
  $("#sum").innerHTML = `<h2>Razem</h2><div class="row"><span>${goods(lines.length)}</span><b>${rub(sum)}</b></div>
    <div class="row"><span>Dostawa</span><b>${left > 0 ? rub(SHOP.delivery.price) : "bezpłatnie"}</b></div>
    <p class="hint">${left > 0 ? `Do bezpłatnej dostawy brakuje ${rub(left)}. Odbiór osobisty jest zawsze bezpłatny.` : "Odbiór osobisty też jest bezpłatny."}</p>
    <a class="btn" href="checkout.html">Złóż zamówienie</a>`;
}
document.addEventListener("cart", render);
$("#clear").onclick = Store.clear;
render();