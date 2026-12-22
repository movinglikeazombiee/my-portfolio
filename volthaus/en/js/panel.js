const LOADS = [
  { id: "light", name: "Lighting", hint: "One line for 2–3 rooms", kind: "light", amps: 10, wire: 1.5, start: 2 },
  { id: "room", name: "Room sockets", hint: "One line per room", kind: "socket", amps: 16, wire: 2.5, start: 2 },
  { id: "kitchen", name: "Kitchen sockets", hint: "Two lines are better", kind: "socket", amps: 16, wire: 2.5, start: 2 },
  { id: "ac", name: "Air conditioner", hint: "Separate line", kind: "socket", amps: 16, wire: 2.5, start: 0 },
  { id: "bath", name: "Bathroom", hint: "Socket and underfloor heating", kind: "own", amps: 16, wire: 2.5, start: 1 },
  { id: "wash", name: "Washing machine", hint: "Its own protected line", kind: "own", amps: 16, wire: 2.5, start: 1 },
  { id: "boiler", name: "Water heater", hint: "Up to 3 kW", kind: "own", amps: 16, wire: 2.5, start: 0 },
  { id: "stove", name: "Cooker or hob", hint: "Up to 7 kW, single phase", kind: "own", amps: 32, wire: 6, start: 1 },
];
const PER_RCD = 4, PER_ROW = 12;
const SHORT = { light: "Lighting", room: "Room", kitchen: "Kitch.", ac: "A/C", bath: "Bath", wash: "Wash", boiler: "Boiler", stove: "Cooker" };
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
  const mods = [{ cls: "main", m: 2, top: "Main", low: `${main} A`, id: "breaker-2p", amps: main }];
  lines.filter((l) => l.kind === "light").forEach((l) => mods.push({ cls: "", m: 1, top: SHORT[l.id], low: `${l.amps}`, id: "breaker-1p", amps: l.amps }));
  const sockets = lines.filter((l) => l.kind === "socket"), groups = Math.ceil(sockets.length / PER_RCD);
  for (let g = 0; g < groups; g++) {
    const part = sockets.filter((_, i) => i % groups === g);
    mods.push({ cls: "rcd", m: 2, top: "RCD", low: `${main > 40 ? 63 : 40} A`, id: "rcd-2p", amps: main > 40 ? 63 : 40 });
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
  $("#panel-sum").innerHTML = `<div class="row"><span>${lines.length} ${plural(lines.length, "circuit", "circuits", "circuits")}, modules used</span><b>${used}</b></div>
    ${list.map((i) => { const p = Store.product(i.id), o = p.opts[i.opt]; return `<div class="row"><span><a href="${url(p, i.opt)}">${p.name}, ${o.label}</a> × ${i.qty}</span><b>${rub(o.price * i.qty)}</b></div>`; }).join("")}
    ${wires ? `<div class="row"><span>Cable for these circuits, mm²</span><b><a href="${url(Store.product("cable-nym"))}">${wires}</a></b></div>` : ""}
    <div class="row end"><span>Set</span><b>${rub(total)}</b></div>`;
  $("#panel-warn").textContent = wide ? "This many devices will not fit any enclosure in our catalogue. Call us and we will find a larger one." : "";
  $("#buy-panel").disabled = !lines.length;
}
$("#mains").addEventListener("change", render);
$("#buy-panel").onclick = () => { Store.addMany(list); added("Board set added to basket", `${goods(list.length)} for ${rub(list.reduce((n, i) => n + Store.product(i.id).opts[i.opt].price * i.qty, 0))}`); };
render();