const optBy = (p, want) => p.opts.findIndex((o) => Object.entries(want).every(([k, v]) => ({ ...p.spec, ...o.spec })[k] === v));
const slide = (input) => input.style.setProperty("--v", `${(input.value - input.min) / (input.max - input.min) * 100}%`);

function matchGoods(r, phases) {
  const cable = Store.product("cable-nym"), breaker = Store.product(phases === 3 ? "breaker-3p" : "breaker-1p");
  return { cable, cableOpt: optBy(cable, { section: r.section, cores: phases === 3 ? 5 : 3 }), breaker, breakerOpt: optBy(breaker, { amps: r.breaker }) };
}
const WHY = {
  min: "To najmniejszy dopuszczalny przekrój dla takiej linii.",
  heat: "Dobrany ze względu na nagrzewanie: kabel musi wytrzymać co najmniej prąd wyłącznika.",
  drop: "Zwiększony z powodu długości: na cieńszym kablu spadek napięcia byłby za duży.",
};
const FAIL = {
  load: "Obciążenie przekracza zakres kalkulatora. Takie przyłącze wymaga projektu.",
  length: "Taka długość wymaga kabla grubszego niż 35 mm². Pomoże projektant.",
  line: "To za dużo na zwykłą linię oświetlenia lub gniazd. Podziel obciążenie albo wybierz „Jedno urządzenie”.",
};

const cform = $("#calc-form");
if (cform) {
  const f = cform.elements;
  const PRESETS = { light: { kw: 0.5 }, socket: { kw: 3 }, stove: { kw: 7 }, single: { kw: 5 } };
  $("#core").innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle id="sheath" cx="100" cy="100" r="90" fill="#e4e8ef"/><g id="cores"></g></svg>';
  const COLORS = { 1: ["#8a5230", "#2f7de1", "#3f9b3a"], 3: ["#8a5230", "#1c1c1c", "#8b93a3", "#2f7de1", "#3f9b3a"] };

  const render = () => {
    const v = { kw: +f.kw.value, len: +f.len.value, phases: +f.phases.value, way: f.way.value, temp: +f.temp.value, line: f.line.value };
    [f.kw, f.len].forEach(slide);
    $("#kw-out").textContent = `${num(v.kw, 1)} kW`; $("#len-out").textContent = `${v.len} m`;
    const r = Calc.pick(v), box = $("#answer");
    const wire = r.ok ? Math.sqrt(r.section) * 3.6 + 5 : 9, n = v.phases === 3 ? 5 : 3, ring = Math.max(wire + 8, (wire + 9) / Math.sin(Math.PI / n));
    $("#sheath").setAttribute("r", Math.min(98, ring + wire + 15));
    $("#cores").innerHTML = COLORS[v.phases].map((c, i) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2, x = 100 + ring * Math.cos(a), y = 100 + ring * Math.sin(a);
      return `<circle cx="${x}" cy="${y}" r="${wire + 7}" fill="${c}"/>${i === n - 1 ? `<circle cx="${x}" cy="${y}" r="${wire + 4}" fill="none" stroke="#ffd800" stroke-width="5" stroke-dasharray="8 8"/>` : ""}<circle cx="${x}" cy="${y}" r="${wire}" fill="#e08a45"/>`; }).join("");
    if (!r.ok) {
      box.innerHTML = `<div class="pairs"><div><span>Prąd obliczeniowy</span><b>${num(r.amps)}<small>A</small></b></div></div><p class="lead">${FAIL[r.reason]}</p>`;
      return;
    }
    const m = matchGoods(r, v.phases), has = m.cableOpt >= 0, hasB = m.breakerOpt >= 0;
    const price = (has ? m.cable.opts[m.cableOpt].price * v.len : 0) + (hasB ? m.breaker.opts[m.breakerOpt].price : 0);
    box.innerHTML = `<div class="pairs"><div><span>Kabel, miedź</span><b>${n}×${num(r.section)}<small>mm²</small></b></div><div><span>Wyłącznik</span><b>${r.breaker}<small>A</small></b></div></div>
      <p>${WHY[r.why]}</p>
      <div style="margin-top:18px"><div class="row"><span>Prąd obliczeniowy</span><b>${num(r.amps)} A</b></div>
      <div class="row"><span>Kabel wytrzymuje</span><b>${num(r.allowed)} A</b></div>
      <div class="row"><span>Spadek napięcia</span><b>${num(r.drop)} % z ${r.limit} %</b></div></div>
      ${has || hasB ? `<button class="btn yellow" id="buy">${has && hasB ? "Kabel i wyłącznik" : has ? "Kabel" : "Wyłącznik"} do koszyka, ${rub(price)}</button>` : ""}
      ${has && hasB ? "" : `<p>${has ? "Wyłącznik o tym prądzie" : hasB ? "Kabel o tym przekroju" : "Taki kabel i wyłącznik"} chwilowo poza magazynem. Zadzwoń, sprowadzimy: <a href="tel:${SHOP.phone.replace(/[^+\d]/g, "")}">${SHOP.phone}</a>.</p>`}`;
    const b = $("#buy");
    if (b) b.onclick = () => {
      Store.addMany([has && { id: m.cable.id, opt: m.cableOpt, qty: v.len }, hasB && { id: m.breaker.id, opt: m.breakerOpt, qty: 1 }].filter(Boolean));
      added("Linia w koszyku", [has && `Kabel ${m.cable.opts[m.cableOpt].label}, ${v.len} m`, hasB && `wyłącznik ${r.breaker} A`].filter(Boolean).join(" i "));
    };
  };
  cform.addEventListener("input", (e) => {
    if (e.target.name === "line") f.kw.value = PRESETS[e.target.value].kw;
    render();
  });
  cform.addEventListener("submit", (e) => e.preventDefault());
  render();
}

const quick = $("#quick");
if (quick) {
  const run = () => {
    const kw = +quick.value, r = Calc.pick({ kw }); slide(quick);
    $("#q-kw").textContent = `${num(kw)} kW`;
    $("#q-cable").innerHTML = `${num(r.section)}<small>mm²</small>`; $("#q-breaker").innerHTML = `${r.breaker}<small>A</small>`;
  };
  quick.addEventListener("input", run); run();
}