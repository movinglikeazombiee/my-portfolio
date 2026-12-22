const params = new URLSearchParams(location.search);
const cat = CATEGORIES.find((c) => c.id === params.get("cat"));
const facets = cat ? cat.facets : ["amps", "ip", "brand"];
const picked = Object.fromEntries(facets.map((f) => [f, new Set((params.get(f) || "").split("|").filter(Boolean))]));
const query = (params.get("q") || "").trim();
const SORTS = {
  popular: null,
  cheap: (a, b) => a.price - b.price,
  dear: (a, b) => b.price - a.price,
  name: (a, b) => a.p.name.localeCompare(b.p.name, "fr"),
};
let sort = SORTS[params.get("sort")] !== undefined ? params.get("sort") : "popular";

const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ß/g, "ss").replace(/(\d),(\d)/g, "$1.$2").replace(/[×*x](?=\d)/g, "x");
const words = plain(query).split(/\s+/).filter((w) => w && !/^(a|v|w|mm2?|mm²|for|fur|und|and|pour|et|para|per|do|i|y|e)$/.test(w));
const hit = (text, w) => /^\d/.test(w)
  ? new RegExp(`(^|[^\\d.])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d.]*\\d)`).test(text)
  : text.includes(w.length > 5 ? w.slice(0, -2) : w);

const rows = PRODUCTS.filter((p) => !cat || p.cat === cat.id).flatMap((p) => p.opts.map((o, i) => {
  const spec = { ...p.spec, ...o.spec };
  const text = plain(`${p.name} ${p.short} ${CATEGORIES.find((c) => c.id === p.cat).name} ${p.keys || ""} ${o.label} ${Object.values(spec).join(" ")}`);
  return { p, i, spec, price: o.price, text };
})).filter((r) => words.every((w) => hit(r.text, w)));

const passes = (r, skip) => facets.every((f) => f === skip || !picked[f].size || picked[f].has(String(r.spec[f])));
const byValue = (a, b) => a - b || String(a).localeCompare(String(b), "fr");

function filters() {
  $("#facets").innerHTML = facets.map((f) => {
    const values = [...new Set(rows.map((r) => r.spec[f]).filter((v) => v !== undefined))].sort(byValue);
    if (values.length < 2) return "";
    const open = new Set(rows.filter((r) => passes(r, f)).map((r) => String(r.spec[f])));
    return `<fieldset><legend>${SPEC[f].name}${SPEC[f].unit ? `, ${SPEC[f].unit}` : ""}</legend><div class="chips">${values.map((v) => {
      const on = picked[f].has(String(v));
      return `<label class="chip"><input type="checkbox" name="${f}" value="${esc(v)}"${on ? " checked" : ""}${!on && !open.has(String(v)) ? " disabled" : ""}><span>${typeof v === "number" ? num(v, 2) : esc(v)}</span></label>`;
    }).join("")}</div></fieldset>`;
  }).join("");
}

function results() {
  const found = new Map();
  rows.filter((r) => passes(r)).forEach((r) => { if (!found.has(r.p.id)) found.set(r.p.id, { ...r, n: 0 }); found.get(r.p.id).n++; });
  const list = [...found.values()].map((r) => ({ ...r, opt: r.n === r.p.opts.length ? undefined : r.i, price: r.n === r.p.opts.length ? Math.min(...r.p.opts.map((o) => o.price)) : r.price }));
  if (SORTS[sort]) list.sort(SORTS[sort]);
  const on = Object.values(picked).reduce((n, s) => n + s.size, 0);
  $("#found").textContent = list.length ? `${plural(list.length, "Trouvé :", "Trouvés :", "Trouvés :")} ${goods(list.length)}` : "";
  $("#reset").hidden = !on;
  $("#filter-btn").textContent = on ? `Filtres choisis : ${on}` : "Filtres";
  $("#list").innerHTML = list.map((r) => card(r.p, r.opt)).join("");
  $("#none").hidden = !!list.length;
  $("#none").innerHTML = list.length ? "" : on
    ? `<h2>Aucun produit avec ces critères</h2><p>Retirez un filtre ou réinitialisez tout.</p><button class="btn" data-reset>Réinitialiser</button>`
    : `<h2>Aucun résultat pour «${esc(query)}»</h2><p>Essayez plus court : « disjoncteur 16 », « prise », « NYM 3x2,5 ».</p><a class="btn" href="catalog.html">Voir tout le catalogue</a>`;
  Motion.scan($("#list"));
}

function save() {
  const q = new URLSearchParams();
  if (cat) q.set("cat", cat.id);
  if (query) q.set("q", query);
  facets.forEach((f) => { if (picked[f].size) q.set(f, [...picked[f]].join("|")); });
  if (sort !== "popular") q.set("sort", sort);
  try { history.replaceState(null, "", q.size ? `?${q}` : location.pathname); } catch {}
}
const refresh = () => { filters(); results(); save(); };

const title = query ? `Recherche : ${query}` : cat ? cat.name : "Catalogue";
$("#title").textContent = title; document.title = `${title} | ${SHOP.name}`;
$("#intro").textContent = query ? "" : cat ? cat.text : "Matériel électrique pour appartement, maison et atelier. Choisissez une rubrique ou filtrez par caractéristiques.";
$("#tiles").innerHTML = cat || query ? "" : CATEGORIES.map((c) => `<a href="catalog.html?cat=${c.id}">${c.name}<small>${PRODUCTS.filter((p) => p.cat === c.id).length}</small></a>`).join("");
$("#sort").value = sort;

$("#facets").addEventListener("change", (e) => {
  const { name, value, checked } = e.target;
  checked ? picked[name].add(value) : picked[name].delete(value);
  refresh();
  const again = $$(`input[name="${name}"]`).find((x) => x.value === value); if (again) again.focus({ preventScroll: true });
});
$("#sort").addEventListener("change", (e) => { sort = e.target.value; results(); save(); });
$("#filter-btn").onclick = (e) => e.currentTarget.setAttribute("aria-expanded", $("#filters").classList.toggle("open"));
document.addEventListener("click", (e) => { if (e.target.closest("[data-reset]")) { facets.forEach((f) => picked[f].clear()); refresh(); } });
filters(); results();