const range = (p, key) => {
  const all = [...new Set(p.opts.map((o) => ({ ...p.spec, ...o.spec })[key]).filter((v) => v !== undefined))];
  return all.map((v) => typeof v === "number" ? num(v, 2) : v).join(", ") || "no data";
};
function render() {
  const list = Store.compared().map(Store.product), box = $("#compare");
  $("#clear").hidden = !list.length;
  if (!list.length) {
    box.innerHTML = `<div class="empty"><h2>Nothing to compare yet</h2><p>Press the scales icon on a product card. Maximum: ${Store.COMPARE_MAX} products.</p><a class="btn" href="catalog.html">Open catalogue</a></div>`;
    return;
  }
  const keys = Object.keys(SPEC).filter((k) => list.some((p) => range(p, k) !== "no data"));
  const extra = [...new Set(list.flatMap((p) => p.more.map(([k]) => k)))];
  const lines = [
    ["Price", list.map((p) => (p.opts.length > 1 ? "from " : "") + rub(Math.min(...p.opts.map((o) => o.price))) + per(p))],
    ...keys.map((k) => [SPEC[k].name + (SPEC[k].unit ? `, ${SPEC[k].unit}` : ""), list.map((p) => range(p, k))]),
    ...extra.map((k) => [k, list.map((p) => (p.more.find((m) => m[0] === k) || [])[1] || "no data")]),
  ];
  box.innerHTML = `<div class="scroll" tabindex="0" role="region" aria-label="Comparison table"><table class="table"><tbody>
    <tr class="top"><th scope="row">${goods(list.length)}</th>${list.map((p) => `<td>${pic(p)}<h3><a href="${url(p)}">${p.name}</a></h3><button class="link" data-cmp="${p.id}" style="margin-top:8px">Remove</button></td>`).join("")}</tr>
    ${lines.map(([k, v]) => `<tr class="${list.length > 1 && new Set(v).size === 1 ? "same" : ""}"><th scope="row">${k}</th>${v.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${list.length > 1 ? '<p class="hint">Matching rows are dimmed, differences stand out.</p>' : '<p class="hint">Add at least one more product to see the differences.</p>'}`;
}
document.addEventListener("compare", render);
$("#clear").onclick = Store.clearCompare;
render();