const range = (p, key) => {
  const all = [...new Set(p.opts.map((o) => ({ ...p.spec, ...o.spec })[key]).filter((v) => v !== undefined))];
  return all.map((v) => typeof v === "number" ? num(v, 2) : v).join(", ") || "brak danych";
};
function render() {
  const list = Store.compared().map(Store.product), box = $("#compare");
  $("#clear").hidden = !list.length;
  if (!list.length) {
    box.innerHTML = `<div class="empty"><h2>Nie ma jeszcze czego porównać</h2><p>Naciśnij ikonę wagi na karcie produktu. Maksymalnie: ${Store.COMPARE_MAX} produkty.</p><a class="btn" href="catalog.html">Otwórz katalog</a></div>`;
    return;
  }
  const keys = Object.keys(SPEC).filter((k) => list.some((p) => range(p, k) !== "brak danych"));
  const extra = [...new Set(list.flatMap((p) => p.more.map(([k]) => k)))];
  const lines = [
    ["Cena", list.map((p) => (p.opts.length > 1 ? "od " : "") + rub(Math.min(...p.opts.map((o) => o.price))) + per(p))],
    ...keys.map((k) => [SPEC[k].name + (SPEC[k].unit ? `, ${SPEC[k].unit}` : ""), list.map((p) => range(p, k))]),
    ...extra.map((k) => [k, list.map((p) => (p.more.find((m) => m[0] === k) || [])[1] || "brak danych")]),
  ];
  box.innerHTML = `<div class="scroll" tabindex="0" role="region" aria-label="Tabela porównania"><table class="table"><tbody>
    <tr class="top"><th scope="row">${goods(list.length)}</th>${list.map((p) => `<td>${pic(p)}<h3><a href="${url(p)}">${p.name}</a></h3><button class="link" data-cmp="${p.id}" style="margin-top:8px">Usuń</button></td>`).join("")}</tr>
    ${lines.map(([k, v]) => `<tr class="${list.length > 1 && new Set(v).size === 1 ? "same" : ""}"><th scope="row">${k}</th>${v.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${list.length > 1 ? '<p class="hint">Jednakowe wiersze są przygaszone, różnice wyróżnione.</p>' : '<p class="hint">Dodaj co najmniej jeszcze jeden produkt, aby zobaczyć różnice.</p>'}`;
}
document.addEventListener("compare", render);
$("#clear").onclick = Store.clearCompare;
render();