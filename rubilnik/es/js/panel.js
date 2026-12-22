const LOADS = [
  { id: "light", name: "Iluminación", hint: "Una línea para 2–3 habitaciones", kind: "light", amps: 10, wire: 1.5, start: 2 },
  { id: "room", name: "Enchufes de habitación", hint: "Una línea por habitación", kind: "socket", amps: 16, wire: 2.5, start: 2 },
  { id: "kitchen", name: "Enchufes de cocina", hint: "Mejor dos líneas", kind: "socket", amps: 16, wire: 2.5, start: 2 },
  { id: "ac", name: "Aire acondicionado", hint: "Línea propia", kind: "socket", amps: 16, wire: 2.5, start: 0 },
  { id: "bath", name: "Baño", hint: "Enchufe y suelo radiante", kind: "own", amps: 16, wire: 2.5, start: 1 },
  { id: "wash", name: "Lavadora", hint: "Línea propia con protección", kind: "own", amps: 16, wire: 2.5, start: 1 },
  { id: "boiler", name: "Termo eléctrico", hint: "Hasta 3 kW", kind: "own", amps: 16, wire: 2.5, start: 0 },
  { id: "stove", name: "Cocina o placa", hint: "Hasta 7 kW, monofásica", kind: "own", amps: 32, wire: 6, start: 1 },
];
const PER_RCD = 4, PER_ROW = 12;
const SHORT = { light: "Iluminación", room: "Hab.", kitchen: "Coc.", ac: "A/A", bath: "Baño", wash: "Lava.", boiler: "Termo", stove: "Cocina" };
const box = $("#loads"), count = Object.fromEntries(LOADS.map((l) => [l.id, l.start]));
const optAmps = (id, amps) => Store.product(id).opts.findIndex((o) => o.spec.amps === amps);

box.innerHTML = LOADS.map((l) => `<div class="load" data-load="${l.id}"><div><b>${l.name}</b><small>${l.hint}</small></div>${qtyBox(l.start, l.name, "")}</div>`).join("");
$$("[data-load]").forEach((el) => {
  const input = $("input", el);
  const set = (n) => { n = Math.max(0, Math.min(6, n)); input.value = n; if (count[el.dataset.load] !== n) { count[el.dataset.load] = n; render(); } };
  $$("[data-step]", el).forEach((b) => { b.onclick = () => set(count[el.dataset.load] + +b.dataset.step); });
  input.onchange = () => set(parseInt(input.value, 10) || 0);
});

function build(main) {
  const lines = LOADS.flatMap((l) => Array.from({ length: count[l.id] }, () => l));
  const mods = [{ cls: "main", m: 2, top: "Gral.", low: `${main} A`, id: "breaker-2p", amps: main }];
  lines.filter((l) => l.kind === "light").forEach((l) => mods.push({ cls: "", m: 1, top: SHORT[l.id], low: `${l.amps}`, id: "breaker-1p", amps: l.amps }));
  const sockets = lines.filter((l) => l.kind === "socket"), groups = Math.ceil(sockets.length / PER_RCD);
  for (let g = 0; g < groups; g++) {
    const part = sockets.filter((_, i) => i % groups === g);
    mods.push({ cls: "rcd", m: 2, top: "Dif.", low: `${main > 40 ? 63 : 40} A`, id: "rcd-2p", amps: main > 40 ? 63 : 40 });
    part.forEach((l) => mods.push({ cls: "", m: 1, top: SHORT[l.id], low: `${l.amps}`, id: "breaker-1p", amps: l.amps }));
  }
  lines.filter((l) => l.kind === "own").forEach((l) => mods.push({ cls: "dif", m: 2, top: SHORT[l.id], low: `${l.amps} A`, id: "rcbo", amps: l.amps }));
  return { lines, mods, used: mods.reduce((n, m) => n + m.m, 0) };
}

let list = [], before = 0;
function render() {
  const main = +$("[name=main]:checked").value, { lines, mods, used } = build(main);
  const rails = [[]]; let room = PER_ROW;
  mods.forEach((m) => { if (m.m > room) { rails.push([]); room = PER_ROW; } rails[rails.length - 1].push(m); room -= m.m; });
  const need = Math.max(Math.ceil(used * 1.2), (rails.length - 1) * PER_ROW + 1), cab = Store.product("panel-box");
  let cabOpt = cab.opts.findIndex((o) => o.spec.modules >= need);
  const wide = cabOpt < 0;
  $("#rails").innerHTML = rails.map((r) => `<div class="rail">${r.map((m) => `<div class="mod ${m.cls}" style="--m:${m.m}"><i><span>${m.top}</span><u></u><span>${m.low}</span></i></div>`).join("")}</div>`).join("");
  if (before === mods.length) $$(".mod").forEach((m) => { m.style.animation = "none"; });
  before = mods.length;

  const bag = new Map();
  const put = (id, opt) => { const k = `${id}|${opt}`; bag.set(k, { id, opt, qty: (bag.get(k) || { qty: 0 }).qty + 1 }); };
  mods.forEach((m) => put(m.id, optAmps(m.id, m.amps)));
  if (!wide) put("panel-box", cabOpt);
  list = [...bag.values()];
  const total = list.reduce((n, i) => n + Store.product(i.id).opts[i.opt].price * i.qty, 0);
  const wires = [...new Set(lines.map((l) => l.wire))].sort((a, b) => a - b).map((w) => `3×${num(w)}`).join(", ");
  $("#panel-sum").innerHTML = `<div class="row"><span>${lines.length} ${plural(lines.length, "línea", "líneas", "líneas")}, módulos ocupados</span><b>${used}</b></div>
    ${list.map((i) => { const p = Store.product(i.id), o = p.opts[i.opt]; return `<div class="row"><span><a href="${url(p, i.opt)}">${p.name}, ${o.label}</a> × ${i.qty}</span><b>${rub(o.price * i.qty)}</b></div>`; }).join("")}
    ${wires ? `<div class="row"><span>Cable para estas líneas, mm²</span><b><a href="${url(Store.product("cable-nym"))}">${wires}</a></b></div>` : ""}
    <div class="row end"><span>Conjunto</span><b>${rub(total)}</b></div>`;
  $("#panel-warn").textContent = wide ? "Tantos aparatos no caben en las cajas del catálogo. Llame y buscaremos una mayor." : "";
  $("#buy-panel").disabled = !lines.length;
}
$("#mains").addEventListener("change", render);
$("#buy-panel").onclick = () => { Store.addMany(list); added("Conjunto en el carrito", `${goods(list.length)} por ${rub(list.reduce((n, i) => n + Store.product(i.id).opts[i.opt].price * i.qty, 0))}`); };
render();