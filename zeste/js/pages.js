const Pages = {
  index() {
    
    const hero = $(".hero"), g = $(".hero-glass"), clip = new Clip(g, { video: "margarita", dir: "hero", n: 100, w: 1060, h: 720, len: 8.3, still: "margarita" }), word = $(".hero-word"), sub = $(".hero-sub"), fr = $$(".hero .fruit");
    const F = [[-0.9, -0.5, 50], [0.8, -0.35, -70], [-0.55, 0.5, -40], [0.95, 0.55, 90]];
    scene(hero, ({ y, now }) => {
      const p = clamp(y / innerHeight), t = now / 1000; clip.time(now);
      if (calm) return;
      g.style.transform = `translate(${mx * -26}px, ${y * 0.22 + my * -14}px) scale(${1 + p * 0.28}) rotate(${mx * 1.5}deg)`;
      word.style.transform = `translate(${mx * 34}px, ${y * 0.5}px)`; sub.style.transform = `translate(${mx * -50 - y * 0.25}px, ${y * -0.1}px) rotate(-5deg)`;
      fr.forEach((f, i) => { const [a, b, r] = F[i]; f.style.transform = `translate(${a * p * 60 + mx * (i % 2 ? 60 : -45)}vw, 0) translate(${mx * (30 + i * 22)}px, ${b * p * innerHeight * 0.8 + my * (26 + i * 16) + Math.sin(t * 0.7 + i * 2) * 12}px) rotate(${t * (i % 2 ? 5 : -4) + p * r * 3}deg)`.replace(/translate\([^)]*vw, 0\)/, `translateX(${a * p * 60}vw)`); });
    });
    
    const sec = $(".pour"), glass = $(".pour-glass"), LEN = 9.9, c2 = new Clip(glass, { video: "pour", dir: "pour", n: 119, w: 360, h: 720, len: LEN, loop: true, still: "fizz" }), steps = $$(".step"), wave = $(".wave"), c = wave.getContext("2d");
    const W = [["#2a0a1e", 0], ["#4b0f24", 1.9], ["#8a1c1c", 3.6], ["#c43a12", 6.5]].map(([h, p]) => [[1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)), p]);
    const imgs = ["orange", "lemon", "orange", "grapefruit"].map((n) => { const m = new Image(); m.src = `../cut/${n}.webp`; return m; });
    const bub = Array.from({ length: 46 }, () => [Math.random(), Math.random(), 2 + Math.random() * 9, 0.05 + Math.random() * 0.14]);
    let ww, wh; const size = () => { const k = Math.min(devicePixelRatio, 1.5); ww = innerWidth; wh = innerHeight; wave.width = ww * k; wave.height = wh * k; c.setTransform(k, 0, 0, k, 0, 0); }; size(); addEventListener("resize", size);
    const B = [[0.25, 1.95], [1.85, 3.35], [3.3, 99]];
    scene(sec, ({ y, now }) => {
      if (calm) return;
      const p = c2.time(now), s = now / 1000;
      let i = 0; while (i < W.length - 2 && p > W[i + 1][1]) i++; const k = span(p, W[i][1], W[i + 1][1]);
      sec.style.backgroundColor = `rgb(${W[i][0].map((v, n) => Math.round(lerp(v, W[i + 1][0][n], k)))})`;
      glass.style.transform = `translate(-50%, ${clamp(-y / innerHeight) * 14}%) rotate(${Math.sin(s * 1.25) * 1.7 + clamp(vel, -40, 40) * 0.1}deg) scale(${1 + Math.sin(s * 0.8) * 0.012})`;
      steps.forEach((s2, n) => {
        const [a, b] = B[n], inn = easeOut(span(p, a, a + 0.7)), off = easeIO(span(p, b, b + 0.55)), h = s2.firstElementChild, t = s2.lastElementChild, dir = n % 2 ? -1 : 1;
        s2.style.visibility = inn > 0 && off < 1 ? "visible" : "hidden";
        h.style.transform = `translateX(${(1 - inn) * 70 * dir - off * 95 * dir + Math.sin(s + n) * 0.5}vw) rotate(${(1 - inn) * 12 * dir}deg)`;
        t.style.opacity = span(inn, 0.5, 0.95) * (1 - span(off, 0, 0.5)); t.style.transform = `translateY(${(1 - inn) * 60 - off * 40}px)`;
      });
      const rise = p > LEN / 2 ? easeIO(span(p, LEN - 1.5, LEN - 0.12)) : c2.laps ? 1 - easeIO(span(p, 0.05, 1.1)) : 0, t = s; c.clearRect(0, 0, ww, wh);
      const lv = lerp(wh * (small.matches ? 0.95 : 0.93), wh * -0.2, rise), amp = (small.matches ? 9 : 18) + 20 * Math.sin(rise * Math.PI), f = (x, o) => lv + o + Math.sin(x * 0.0052 + t * 2 + o) * amp + Math.sin(x * 0.011 - t * 1.5 + o) * amp * 0.45;
      const fill = (o, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, wh); for (let x = 0; x <= ww + 12; x += 12) c.lineTo(x, f(x, o)); c.lineTo(ww, wh); c.fill(); };
      fill(-34, "#ffc64a"); fill(-14, "#ffa531");
      imgs.forEach((m, n) => { if (!m.naturalWidth) return; const x = ww * (0.12 + n * 0.26), s = Math.min(ww, wh) * (0.15 + (n % 2) * 0.06), yy = f(x, 0) + s * 0.08; c.save(); c.translate(x + Math.sin(t + n) * 14, yy); c.rotate(Math.sin(t * 0.9 + n * 2) * 0.35 + t * (n % 2 ? 0.25 : -0.25)); c.drawImage(m, -s / 2, -s / 2, s, s); c.restore(); });
      fill(0, "#ff8a1f"); c.fillStyle = "rgba(255,226,150,.55)";
      for (const b of bub) { const x = b[0] * ww, yy = ((b[1] - t * b[3]) % 1 + 1) % 1 * wh; if (yy > f(x, 0) + 14) { c.beginPath(); c.arc(x + Math.sin(t * 2 + b[1] * 9) * 6, yy, b[2], 0, 7); c.fill(); } }
    });
    
    const rail = $(".rail"), track = $(".track-in");
    track.innerHTML = ["margarita", "negroni", "hibiscus", "garden", "espresso", "blackberry", "smoked", "sunrise"].map(drink).map((d, i) => `<a class="item" href="drink.html?id=${d.id}">${pic(d)}<img class="fruit" src="../cut/${d.fruit}.webp" alt=""><span class="item-t"><b>${d.name}</b><em>${price(d.e)}</em></span></a>`).join("") + `<a class="item-all" href="menu.html"><span>${T.allDrinks}</span></a>`;
    const items = $$(".item", track), ph = items.map((e) => $(".shape img", e)), ff = items.map((e) => $(".fruit", e));
    const native = () => small.matches || calm, arrows = $$(".arrows button");
    let rx = 0, goal2 = 0, rv = 0, pageAt = 0, pull = null, moved = false;
    const max = () => Math.max(0, track.scrollWidth - innerWidth), go = (x) => { goal2 = clamp(x, 0, max()); };
    addEventListener("resize", () => go(goal2));
    rail.addEventListener("wheel", (e) => {
      if (native() || e.ctrlKey) return;
      const side = Math.abs(e.deltaX) > Math.abs(e.deltaY), k = e.deltaMode === 1 ? 32 : 1, dx = (side ? e.deltaX : e.deltaY) * k;
      const end = dx > 0 ? goal2 >= max() - 1 : goal2 <= 1;
      if (!side && (!e.target.closest(".item, .item-all") || end || e.timeStamp - pageAt < 260)) { pageAt = e.timeStamp; return; }
      e.preventDefault(); go(goal2 + dx * 1.7);
    }, { passive: false });
    addEventListener("wheel", (e) => { if (!rail.contains(e.target)) pageAt = e.timeStamp; }, { passive: true });
    arrows.forEach((b) => { b.onclick = () => { const step = innerWidth * 0.55 * b.dataset.r; if (native()) $(".track").scrollBy({ left: step, behavior: calm ? "auto" : "smooth" }); else go(goal2 + step); }; });
    track.addEventListener("dragstart", (e) => e.preventDefault());
    track.addEventListener("pointerdown", (e) => { moved = false; if (!native() && e.button === 0) pull = { x: e.clientX, g: goal2 }; });
    addEventListener("pointermove", (e) => { if (!pull) return; const dx = pull.x - e.clientX; if (Math.abs(dx) > 6) { moved = true; rail.classList.add("drag"); } if (moved) go(pull.g + dx * 1.3); });
    for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { pull = null; rail.classList.remove("drag"); });
    track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    track.addEventListener("focusin", (e) => { const c = e.target.closest(".item, .item-all"); if (c && !native() && c.matches(":focus-visible")) go(c.offsetLeft + c.offsetWidth / 2 - innerWidth / 2); });
    const arrive = player([[0, 0], [1.4, 1]]);
    scene(rail, ({ y, now }) => {
      if (native()) { track.style.transform = ""; items.forEach((e) => { e.style.transform = ""; }); return; }
      const was = rx; rx = lerp(rx, goal2, 0.11); rv = lerp(rv, rx - was, 0.25);
      arrows[0].disabled = goal2 <= 1; arrows[1].disabled = goal2 >= max() - 1;
      const come = 1 - easeOut(arrive(y, now)), x = rx - come * innerWidth * 0.5, sk = clamp(rv * 0.22 + come * 14, -11, 14);
      track.style.transform = `translateX(${-x}px)`;
      items.forEach((e, i) => { const c0 = (e.offsetLeft + e.offsetWidth / 2 - x) / innerWidth - 0.5; if (Math.abs(c0) > 1.2) return; e.style.transform = `skewX(${-sk}deg) rotate(${c0 * (i % 2 ? 5 : -5)}deg) translateY(${c0 * (i % 2 ? 60 : -60)}px)`; ph[i].style.transform = `rotate(${c0 * -9}deg)`; ff[i].style.transform = `rotate(${c0 * -260}deg) translateX(${c0 * 40}px)`; });
    });
    
    const dial = $(".dial"), wheel = $(".dial-wheel"), slice = $("img", wheel), box = $(".dial-names"), out = $(".dial-out"), names = $$("button", box), keys = ["fresh", "sour", "bitter", "fruity", "strong", "smoky", "coffee", "zero"], who = { fresh: "garden", sour: "margarita", bitter: "negroni", fruity: "hibiscus", strong: "oldfashioned", smoky: "smoked", coffee: "espresso", zero: "basil" };
    let ang = 0, goal = 0, drag = null, cur = -1, spin = 0;
    const show = (i) => {
      if (i === cur) return; cur = i; const d = drink(who[keys[i]]); dial.style.backgroundColor = d.bg; dial.dataset.ink = d.tone === "d" ? "d" : "l"; inkHead();
      names.forEach((b, k) => { const n = Math.min((k - i + 8) % 8, (i - k + 8) % 8); b.classList.toggle("on", !n); b.classList.toggle("far", n > 1); }); wheel.setAttribute("aria-valuenow", i + 1); wheel.setAttribute("aria-valuetext", names[i].textContent);
      out.innerHTML = `<a href="drink.html?id=${d.id}">${pic(d, "pop")}</a><div><h3>${d.name}</h3><p>${esc(d.text)}</p><p class="dial-buy"><b>${price(d.e)}</b><button type="button" class="btn dark" data-save="${d.id}">${Store.list.includes(d.id) ? T.saved : T.save}</button></p></div>`;
    };
    const near = () => Math.round(-goal / 45), at = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    wheel.addEventListener("pointerdown", (e) => { drag = { a: at(e), g: goal, moved: 0, b: e.target.closest("button") }; wheel.setPointerCapture(e.pointerId); wheel.classList.add("grab"); });
    wheel.addEventListener("pointermove", (e) => { if (!drag) return; let d = at(e) - drag.a; d = ((d + 540) % 360) - 180; drag.a = at(e); goal += d; spin = d; drag.moved += Math.abs(d); });
    const up = () => { if (!drag) return; if (drag.moved < 3 && drag.b) turn(+drag.b.dataset.i); else goal = Math.round((goal + spin * 6) / 45) * 45; drag = null; wheel.classList.remove("grab"); };
    wheel.addEventListener("pointerup", up); wheel.addEventListener("pointercancel", up);
    const turn = (i) => { let d = (((-i * 45 - goal) % 360) + 540) % 360 - 180; goal = Math.round((goal + d) / 45) * 45; };
    wheel.addEventListener("keydown", (e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); goal = Math.round(goal / 45) * 45 - k * 45; } });
    let teased = calm;
    scene(dial, ({ q }) => {
      if (!teased && q > 0.42) { teased = true; goal -= 45; }
      ang = calm ? goal : lerp(ang, goal, drag ? 0.5 : 0.1); slice.style.transform = `rotate(${ang}deg)`; box.style.setProperty("--a", ang + "deg"); show(((near() % 8) + 8) % 8);
    });
    show(0);
    
    const lens = $(".lens"), lp = $(".lens-pic"), li = $("img", lp), la = $(".lens-a"), lb = $(".lens-b"), lf = $$(".lens .fruit");
    const open5 = player([[0, 0], [0.5, 0.08], [2.5, 0.7], [3.4, 1]]);
    scene(lens, ({ y, now }) => {
      if (calm) return; const p = open5(y, now), e = easeIO(span(p, 0.08, 0.7)), en = clamp(y / innerHeight + 1);
      if (e < 0.02) lp.style.clipPath = `circle(${lerp(6, small.matches ? 17 : 15, en)}vmax at 50% ${small.matches ? 62 : 64}%)`; else lp.style.clipPath = `circle(${lerp(small.matches ? 17 : 15, 75, e)}vmax at 50% ${lerp(small.matches ? 62 : 64, 50, e)}%)`;
      li.style.transform = `translate(${(1 - e) ** 2 * 3}%, ${(1 - e) ** 2 * 17}%) scale(${lerp(1.25, 1.04, e)})`; lp.style.setProperty("--d", span(p, 0.5, 0.8)); la.style.transform = `translateY(${-e * 60}vh) scale(${1 + e * 0.4})`;
      lb.style.opacity = span(p, 0.7, 0.86); lb.style.transform = `translateY(${(1 - easeOut(span(p, 0.7, 0.9))) * 90}px)`; lb.style.visibility = p > 0.7 ? "visible" : "hidden";
      lf[0].style.transform = `translate(${-e * 50}vw, ${-e * 20}vh) rotate(${p * -300}deg)`; lf[1].style.transform = `translate(${e * 50}vw, ${e * 10}vh) rotate(${p * 380}deg)`;
      const n = e > 0.5 ? "d" : "l"; if (lens.dataset.now !== n) { lens.dataset.now = n; inkHead(); }
    });
    const pl = $$(".places-row img"); scene($(".places"), ({ q }) => { if (!calm) pl.forEach((m) => { m.style.transform = `scale(1.25) translateY(${(q - 0.5) * -14}%)`; }); });
  },
  menu() {
    const ul = $("#list"), peek = $(".peek"), sec = $(".list"), base = getComputedStyle(sec).backgroundColor;
    const draw = (k) => { ul.innerHTML = DRINKS.filter((d) => !k || d.taste === k).map((d) => `<li class="in"><a href="drink.html?id=${d.id}" data-id="${d.id}">${pic(d)}<span class="nm">${d.name}</span><span class="tx">${esc(d.ing.join(", "))}</span><b>${price(d.e)}</b></a></li>`).join(""); measure(); };
    const want = new URLSearchParams(location.search).get("taste"), r = $$("[name=t]").find((x) => x.value === want) || $("[name=t]"); r.checked = true; draw(r.value);
    $(".chips").addEventListener("change", (e) => { draw(e.target.value); history.replaceState(null, "", e.target.value ? "?taste=" + e.target.value : location.pathname); });
    let px = 0, py = 0, tx = 0, ty = 0, id;
    const on = (a) => { if (id === a.dataset.id) return; id = a.dataset.id; const d = drink(id); sec.style.backgroundColor = d.bg; sec.classList.toggle("light", d.tone === "l"); sec.dataset.ink = d.tone; inkHead(); peek.innerHTML = pic(d, "pop"); peek.classList.add("on"); };
    ul.addEventListener("pointerover", (e) => { const a = e.target.closest("a"); if (a && e.pointerType === "mouse") on(a); }); ul.addEventListener("focusin", (e) => { const a = e.target.closest("a"); if (a) { on(a); peek.classList.remove("on"); } });
    ul.addEventListener("pointerleave", () => { peek.classList.remove("on"); id = null; sec.style.backgroundColor = ""; sec.classList.remove("light"); sec.dataset.ink = "d"; inkHead(); });
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const m1 = $(".m1"); scene(sec, ({ y, now }) => { const ox = px; px = lerp(px, tx, 0.13); py = lerp(py, ty, 0.13); peek.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${clamp((px - ox) * 0.7, -16, 16)}deg)`; if (!calm) m1.style.transform = `translateY(${y * -0.25}px) rotate(${now * 0.006 + y * 0.12}deg)`; });
  },
  drink() {
    const i = DRINKS.findIndex((d) => d.id === new URLSearchParams(location.search).get("id")), d = DRINKS[i], box = $("#drink");
    if (!d) { box.innerHTML = `<section class="credits" data-ink="d"><h1>${T.noDrink}</h1><a class="btn sun" href="menu.html">${T.seeDrinks}</a></section>`; return; }
    document.title = `${d.name} | Zeste`; const n = DRINKS[(i + 1) % DRINKS.length], st = T.st.split("|"), F = [d.fruit, "lemon", d.fruit];
    box.innerHTML = `<section class="one ${d.tone === "l" ? "light" : ""}" data-ink="${d.tone}" style="background:${d.bg}"><h1>${d.name.split(" ").map((w) => `<span class="w"><span>${w}</span></span>`).join(" ")}</h1><div class="one-pic">${pic(d, "pop")}${F.map((f, k) => `<img class="fruit o${k + 1}" src="../cut/${f}.webp" alt="">`).join("")}</div>
      <div class="one-t"><p class="big">${esc(d.text)}</p><h2>${T.inside}</h2><ul class="ing">${d.ing.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><h2>${T.strength}</h2><p class="st" role="img" aria-label="${st[d.st]}">${[1, 2, 3, 4].map((k) => `<i class="${k <= d.st ? "on" : ""}"></i>`).join("")}<span>${st[d.st]}</span></p><p class="one-buy"><b>${price(d.e)}</b><button type="button" class="btn sun" data-save="${d.id}">${Store.list.includes(d.id) ? T.saved : T.save}</button></p></div></section>
      <a class="nextd ${n.tone === "l" ? "light" : ""}" data-ink="${n.tone}" href="drink.html?id=${n.id}" style="background:${n.bg}"><small>${T.next}</small><b>${n.name}</b>${pic(n)}</a>`;
    const f = $$(".one .fruit"); scene($(".one"), ({ y, now }) => { if (!calm) f.forEach((e, k) => { e.style.transform = `translate(${mx * (30 + k * 30)}px, ${y * (0.25 - k * 0.32) + my * 30}px) rotate(${now * 0.005 * (k % 2 ? -1 : 1) + y * 0.15}deg)`; }); });
    inkHead();
  },
  book() {
    const f = $("#book"), q = new URLSearchParams(location.search), all = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + i); return iso(d); }), max = { counter: 2, booth: 5, garden: 8 };
    const slots = (day) => { const w = fromIso(day).getDay(), now = new Date(), from = day === iso(now) ? now.getHours() * 60 + now.getMinutes() + 20 : 0; return w === 1 ? [] : Array.from({ length: (closes(w) - 120 - OPEN) / 30 + 1 }, (_, i) => OPEN + i * 30).filter((m) => m >= from); };
    const busy = (place, day, m) => { let h = 2166136261; for (const ch of `${place}${day}${m}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; return (h >>> 0) / 4294967296 < 0.22; };
    const open = all.filter((d) => slots(d).length); let day = open[0], time, n = 2, place = max[q.get("place")] ? q.get("place") : "counter";
    f.elements.place.value = place;
    $("#days").innerHTML = all.map((d) => { const x = fromIso(d), off = !open.includes(d); return `<label><input type="radio" name="day" value="${d}"${off ? " disabled" : ""}${d === day ? " checked" : ""}><span><small>${x.toLocaleDateString(L.locale, { weekday: "short" })}</small><b>${x.getDate()}</b><small>${off ? "" : x.toLocaleDateString(L.locale, { month: "short" })}</small></span></label>`; }).join("");
    const sum = () => { $("#sum").innerHTML = `<b>${T[place]}</b>${esc(fromIso(day).toLocaleDateString(L.locale, { weekday: "long", day: "numeric", month: "long" }))}${time != null ? `, ${hm(time)}` : ""}<br>${T.guests}: ${n}`; };
    const draw = () => {
      const s = slots(day), ok = s.filter((m) => !busy(place, day, m)); if (!ok.includes(time)) time = ok.find((m) => m >= 20 * 60) ?? ok[0]; n = Math.min(n, max[place]);
      $("#times").innerHTML = s.map((m) => { const b = busy(place, day, m); return `<label><input type="radio" name="time" value="${m}"${b ? " disabled" : ""}${m === time ? " checked" : ""}><span>${hm(m)}${b ? `<small>${T.full}</small>` : ""}</span></label>`; }).join("");
      $("#g").textContent = n; $("[data-g='-1']").disabled = n <= 1; $("[data-g='1']").disabled = n >= max[place]; sum(); measure();
    };
    f.addEventListener("change", (e) => { const v = e.target.value; if (e.target.name === "place") place = v; else if (e.target.name === "day") day = v; else if (e.target.name === "time") { time = +v; sum(); return; } else return; draw(); });
    $(".count").addEventListener("click", (e) => { const b = e.target.closest("[data-g]"); if (b) { n = clamp(n + +b.dataset.g, 1, max[place]); draw(); } });
    const saved = () => { const l = Store.list; $("#saved").innerHTML = `<h3>${T.myList}</h3>${l.length ? `<ul>${l.map((id) => `<li>${drink(id).name}<button type="button" data-drop="${id}" aria-label="× ${drink(id).name}">×</button></li>`).join("")}</ul>` : `<p>${T.listHint}</p>`}`; };
    $("#saved").addEventListener("click", (e) => { const b = e.target.closest("[data-drop]"); if (b) { Store.toggle(b.dataset.drop); saved(); } });
    const card = (b) => `<article><b>${T[b.place]}, ${b.n}</b><span>${esc(fromIso(b.day).toLocaleDateString(L.locale, { weekday: "long", day: "numeric", month: "long" }))}, ${hm(b.time)}</span>${b.list.length ? `<span>${b.list.filter(drink).map((x) => drink(x).name).join(", ")}</span>` : ""}<button type="button" data-cancel="${esc(b.id)}">${T.cancel}</button></article>`;
    const mine = () => { const l = Store.read("bookings"); $("#mine").innerHTML = l.length ? `<h2 class="in">${T.yourBookings}</h2><div>${l.map(card).join("")}</div>` : ""; measure(); };
    $("#mine").addEventListener("click", (e) => { const b = e.target.closest("[data-cancel]"); if (b) { Store.write("bookings", Store.read("bookings").filter((x) => x.id !== b.dataset.cancel)); mine(); toast(T.cancelled); } });
    f.onsubmit = (e) => {
      e.preventDefault(); const err = { name: f.elements.name.value.trim().length < 2 ? T.eName : "", phone: f.elements.phone.value.replace(/\D/g, "").length < 9 ? T.ePhone : "" };
      let first; for (const k in err) { $("#e-" + k).textContent = err[k]; f.elements[k].setAttribute("aria-invalid", !!err[k]); if (err[k] && !first) first = f.elements[k]; } if (first) { first.focus(); return; }
      if (time == null) return;
      const b = { id: Date.now().toString(36), place, day, time, n, list: Store.list }; Store.write("bookings", [b, ...Store.read("bookings")]); Store.write("list", []);
      f.hidden = true; $("#mine").hidden = true; const h = $("h1"); h.textContent = T.done; fit(); const o = $("#ok"); o.hidden = false; o.innerHTML = `${card(b).replace(/<button.*<\/button>/, "")}<p>${T.demo}</p><button type="button" class="btn sun" id="ics">${T.calendar}</button>`;
      $("#ics").onclick = () => ics(b); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); burst();
    };
    saved(); mine(); if (day) draw();
  },
  bar() { const f = $(".b1"), im = $$(".rules img"); scene($(".bar-top"), ({ y, now }) => { if (!calm) f.style.transform = `translateY(${y * 0.5}px) rotate(${now * 0.006 + y * 0.2}deg)`; }); im.forEach((m) => scene(m.parentElement, ({ q }) => { if (!calm) m.style.transform = `translateY(${(q - 0.5) * -70}px) rotate(${(q - 0.5) * 8}deg)`; })); if (calm) $(".bar-top video").pause(); },
  contact() {
    const w = $(".w1"), d = new Date(), m = d.getHours() * 60 + d.getMinutes(), t = d.getDay(), y = (t + 6) % 7, on = (t !== 1 && m >= OPEN) || (y !== 1 && m < closes(y) - 1440); $("#now").textContent = on ? T.openNow : T.closedNow; $("#now").classList.toggle("on", on);
    $("#hours").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((k) => `<tr${k === t ? ' class="today"' : ""}><th scope="row">${dayName(k)}</th><td>${k === 1 ? T.closed : `${hm(OPEN)} – ${hm(closes(k))}`}</td></tr>`).join("");
    scene($(".where-page"), ({ y: s, now }) => { if (!calm) w.style.transform = `translate(${mx * 60}px, ${s * 0.3 + my * 40}px) rotate(${now * 0.005 + s * 0.2}deg)`; });
  },
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-save]"); if (b) { const on = Store.toggle(b.dataset.save); b.textContent = on ? T.saved : T.save; if (on) burst(b); } });
function burst(from) {
  if (calm) return; const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight * 0.4, width: 0, height: 0 }, n = from ? 8 : 18;
  for (let i = 0; i < n; i++) { const m = new Image(); m.src = `../cut/${["orange", "lemon", "lime", "grapefruit"][i % 4]}.webp`; m.className = "bit"; m.alt = ""; m.style.left = r.left + r.width / 2 + "px"; m.style.top = r.top + r.height / 2 + "px"; document.body.append(m); const a = (i / n) * 6.28 + Math.random(), s = (from ? 110 : 300) + Math.random() * 160, x = Math.cos(a) * s, y = Math.sin(a) * s;
    m.animate([{ transform: "translate(-50%,-50%) scale(.2)" }, { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y - 60}px)) scale(1) rotate(${x}deg)`, offset: 0.45, easing: "cubic-bezier(.4,0,1,1)" }, { transform: `translate(calc(-50% + ${x * 1.25}px), calc(-50% + ${y + innerHeight * 0.8}px)) scale(.9) rotate(${x * 3}deg)` }], { duration: 1500, easing: "cubic-bezier(.1,.8,.3,1)" }).onfinish = () => m.remove(); }
}
function ics(b) {
  const p = (m) => { const d = fromIso(b.day); d.setMinutes(m); return iso(d).replace(/-/g, "") + "T" + String(d.getHours()).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0") + "00"; };
  const s = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Zeste//EN", "BEGIN:VEVENT", `UID:${b.id}@zeste.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${p(b.time)}`, `DTEND:${p(b.time + 120)}`, `SUMMARY:Zeste (${T[b.place]} x ${b.n})`, "LOCATION:7 Lantern Street", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], { type: "text/calendar" })); a.download = "zeste.ics"; a.click();
}
fit(); Pages[document.body.dataset.page]?.(); reveal(); measure(); requestAnimationFrame(tick);
const again = () => { fit(); measure(); }; addEventListener("resize", again); addEventListener("load", again); document.fonts.ready.then(again);
