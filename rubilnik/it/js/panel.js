const LOADS = [
  { id: "light", name: "Illuminazione", hint: "Una linea per 2–3 stanze", kind: "light", amps: 10, wire: 1.5, start: 2 },
  { id: "room", name: "Prese in camera", hint: "Una linea per stanza", kind: "socket", amps: 16, wire: 2.5, start: 2 },
  { id: "kitchen", name: "Prese in cucina", hint: "Meglio due linee", kind: "socket", amps: 16, wire: 2.5, start: 2 },
  { id: "ac", name: "Condizionatore", hint: "Linea dedicata", kind: "socket", amps: 16, wire: 2.5, start: 0 },
  { id: "bath", name: "Bagno", hint: "Presa e riscaldamento a pavimento", kind: "own", amps: 16, wire: 2.5, start: 1 },
  { id: "wash", name: "Lavatrice", hint: "Linea dedicata protetta", kind: "own", amps: 16, wire: 2.5, start: 1 },
  { id: "boiler", name: "Boiler", hint: "Fino a 3 kW", kind: "own", amps: 16, wire: 2.5, start: 0 },
  { id: "stove", name: "Cucina o piano cottura", hint: "Fino a 7 kW, monofase", kind: "own", amps: 32, wire: 6, start: 1 },
];
const PER_RCD = 4, PER_ROW = 12;
const SHORT = { light: "Illuminazione", room: "Cam.", kitchen: "Cuc.", ac: "Clima", bath: "Bagno", wash: "Lava.", boiler: "Boiler", stove: "Piano cottura" };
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
  const mods = [{ cls: "main", m: 2, top: "Gen.", low: `${main} A`, id: "breaker-2p", amps: main }];
  lines.filter((l) => l.kind === "light").forEach((l) => mods.push({ cls: "", m: 1, top: SHORT[l.id], low: `${l.amps}`, id: "breaker-1p", amps: l.amps }));
  const sockets = lines.filter((l) => l.kind === "socket"), groups = Math.ceil(sockets.length / PER_RCD);
  for (let g = 0; g < groups; g++) {
    const part = sockets.filter((_, i) => i % groups === g);
    mods.push({ cls: "rcd", m: 2, top: "Diff.", low: `${main > 40 ? 63 : 40} A`, id: "rcd-2p", amps: main > 40 ? 63 : 40 });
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
  $("#panel-sum").innerHTML = `<div class="row"><span>${lines.length} ${plural(lines.length, "linea", "linee", "linee")}, moduli occupati</span><b>${used}</b></div>
    ${list.map((i) => { const p = Store.product(i.id), o = p.opts[i.opt]; return `<div class="row"><span><a href="${url(p, i.opt)}">${p.name}, ${o.label}</a> × ${i.qty}</span><b>${rub(o.price * i.qty)}</b></div>`; }).join("")}
    ${wires ? `<div class="row"><span>Cavo per queste linee, mm²</span><b><a href="${url(Store.product("cable-nym"))}">${wires}</a></b></div>` : ""}
    <div class="row end"><span>Set</span><b>${rub(total)}</b></div>`;
  $("#panel-warn").textContent = wide ? "Troppi apparecchi per i centralini del catalogo. Chiamate, ne troveremo uno più grande." : "";
  $("#buy-panel").disabled = !lines.length;
}
$("#mains").addEventListener("change", render);
$("#buy-panel").onclick = () => { Store.addMany(list); added("Set nel carrello", `${goods(list.length)} per ${rub(list.reduce((n, i) => n + Store.product(i.id).opts[i.opt].price * i.qty, 0))}`); };
render();