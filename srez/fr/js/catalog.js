const state = {
  cat: CATEGORIES.some((c) => c.id === param("cat")) ? param("cat") : "",
  q: (param("q") || "").trim(), sort: param("sort") || "", without: (param("without") || "").split(",").filter((a) => ALLERGENS[a]),
};

const url = (change = {}) => {
  const s = { ...state, ...change }, p = new URLSearchParams();
  if (s.cat) p.set("cat", s.cat);
  if (s.q) p.set("q", s.q);
  if (s.sort) p.set("sort", s.sort);
  if (s.without.length) p.set("without", s.without.join(","));
  return `catalog.html${p.size ? `?${p}` : ""}`;
};

const cat = CATEGORIES.find((c) => c.id === state.cat);
const title = state.q ? "Recherche" : cat ? cat.name : "Catalogue";
document.title = `${title} | ${SHOP.name}`;
$("#title").textContent = title;
$("#about").textContent = state.q ? `Résultats pour «${state.q}»` : cat ? cat.text : "Tous les gâteaux et desserts. Prix indiqué pour la plus petite taille.";

function pills() {
  $("#pills").innerHTML = [{ id: "", name: "Tous" }, ...CATEGORIES].map((c) =>
    `<a class="pill" href="${url({ cat: c.id })}"${c.id === state.cat ? ' aria-current="page"' : ""}>${c.name}</a>`).join("");
}

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ß/g, "ss");
function find() {
  const words = norm(state.q).split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter((p) => {
    const text = norm(`${p.name} ${p.short} ${p.made} ${CATEGORIES.find((c) => c.id === p.cat).name}`);
    return (!state.cat || p.cat === state.cat) && !state.without.some((a) => p.has.includes(a)) &&
      words.every((w) => text.includes(w.length > 6 ? w.slice(0, -2) : w.length > 4 ? w.slice(0, -1) : w));
  });
  const cost = (p) => p.opts[0].price;
  if (state.sort === "cheap") list.sort((a, b) => cost(a) - cost(b));
  if (state.sort === "dear") list.sort((a, b) => cost(b) - cost(a));
  if (state.sort === "fast") list.sort((a, b) => a.lead - b.lead);
  return list;
}

function render() {
  const list = find();
  $("#found").textContent = list.length ? `${list.length} ${plural(list.length, "dessert", "desserts", "desserts")}` : "";
  $("#list").innerHTML = list.map(card).join("");
  $("#none").hidden = list.length > 0;
  Motion.scan($("#list"));
}
function update() {
  try { history.replaceState(null, "", url()); } catch {}
  pills(); render();
}

$("#without").innerHTML = ["nuts", "gluten", "egg"].map((a) =>
  `<label class="check"><input type="checkbox" value="${a}"${state.without.includes(a) ? " checked" : ""}>${{ nuts: "Sans fruits à coque", gluten: "Sans gluten", egg: "Sans œufs" }[a]}</label>`).join("");
$("#without").onchange = () => { state.without = $$("#without input:checked").map((i) => i.value); update(); };
$("#sort").value = state.sort; if ($("#sort").selectedIndex < 0) $("#sort").value = state.sort = "";
$("#sort").onchange = (e) => { state.sort = e.target.value; update(); };
pills(); render();
