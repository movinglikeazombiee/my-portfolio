
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(max-width: 820px)");
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), span = (p, a, b) => clamp((p - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (x) => 1 - (1 - x) ** 3, easeIO = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
if (!calm) document.documentElement.classList.add("motion");
const price = (e) => { const n = L.cur === "GBP" ? Math.round(e * 1.72) / 2 : L.cur === "PLN" ? Math.round(e * 4.3) : e; return n.toLocaleString(L.locale, { style: "currency", currency: L.cur, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }); };
const drink = (id) => DRINKS.find((d) => d.id === id);
const pic = (d, cls = "") => `<span class="shape ${cls}" style="--bg:${d.bg}"><img src="../cut/${d.id === "fizz" || d.id === "margarita" ? d.id + "-ring" : d.id}.webp" alt="${esc(d.name)}"></span>`;
const Store = {
  read(k) { try { return JSON.parse(localStorage.getItem("zeste-" + k)) || []; } catch { return []; } },
  write(k, v) { try { localStorage.setItem("zeste-" + k, JSON.stringify(v)); } catch {} badge(); },
  get list() { return this.read("list").filter(drink); },
  toggle(id) { const l = this.list, on = !l.includes(id); this.write("list", on ? [...l, id] : l.filter((x) => x !== id)); return on; },
};
function badge() { const n = Store.list.length, b = $(".top-book .n"); b.hidden = !n; b.textContent = n; }
let tt; function toast(s) { const e = $("#toast"); e.textContent = s; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 3000); }
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s) => { const [y, m, d] = s.split("-"); return new Date(y, m - 1, d); };
const hm = (m) => new Date(2026, 0, 1, 0, m).toLocaleTimeString(L.locale, { hour: "2-digit", minute: "2-digit" });
const closes = (day) => (day === 5 || day === 6 ? 26 * 60 : 25 * 60), OPEN = 18 * 60;
const dayName = (d, f = "long") => new Date(2024, 0, 7 + d).toLocaleDateString(L.locale, { weekday: f });
const scenes = []; let sy = scrollY, vel = 0, mx = 0, my = 0, tmx = 0, tmy = 0;
const scene = (el, fn) => { const s = { el, fn, top: 0, h: 0 }; scenes.push(s); return s; };
function measure() { for (const s of scenes) { const r = s.el.getBoundingClientRect(); s.top = r.top + scrollY; s.h = r.height; } }
function tick(now) {
  const was = sy; sy = calm || Math.abs(scrollY - sy) > innerHeight * 3 ? scrollY : lerp(sy, scrollY, 0.16);
  if (Math.abs(scrollY - sy) < 0.1) sy = scrollY;
  vel = lerp(vel, sy - was, 0.2); mx = lerp(mx, tmx, 0.07); my = lerp(my, tmy, 0.07);
  for (const s of scenes) { const y = sy - s.top; if (y > -innerHeight * 1.3 && y < s.h + innerHeight * 0.3) s.fn({ y, p: clamp(y / Math.max(1, s.h - innerHeight)), q: (y + innerHeight) / (s.h + innerHeight), now }); }
  requestAnimationFrame(tick);
}
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; } }, { passive: true });
function fit() {
  $$("[data-fit]").forEach((e) => {
    const [w, h] = e.dataset.fit.split(",").map(Number);
    e.style.cssText += ";font-size:100px;white-space:nowrap;display:inline-block;right:auto";
    const r = e.offsetWidth; e.style.display = e.style.right = "";
    e.style.fontSize = Math.min(innerWidth * w / r, innerHeight * h / 100) + "px";
  });
}
class Reel {
  constructor(cv, dir, n, step = 1) {
    this.c = cv.getContext("2d"); this.cv = cv; this.n = n; this.im = []; this.at = -1; this.want = 0;
    const order = calm ? [n - 1] : [0, n - 1]; for (const k of [16, 8, 4, 2, 1]) if (k >= step) for (let i = 0; i < n; i += k) if (!order.includes(i)) order.push(i);
    const next = () => { const i = order.shift(); if (i == null) return; const m = new Image(); m.src = `../${dir}/${i}.avif`; m.decode().then(() => { this.im[i] = m; this.draw(this.want, true); }, () => {}).then(next); };
    for (let k = 0; k < 6; k++) next();
    this.total = order.length + 6;
  }
  get ready() { return Object.keys(this.im).length / this.total; }
  draw(i, force) {
    this.want = i = Math.round(clamp(i, 0, this.n - 1));
    let b = -1; for (let k = 0; k < this.n; k++) { if (this.im[i - k]) { b = i - k; break; } if (this.im[i + k]) { b = i + k; break; } }
    if (b < 0 || (b === this.at && !force)) return; this.at = b;
    this.c.clearRect(0, 0, this.cv.width, this.cv.height); this.c.drawImage(this.im[b], 0, 0, this.cv.width, this.cv.height);
  }
}
const ua = navigator.userAgent, safari = /iP(hone|ad|od)/.test(ua) || (/Safari/.test(ua) && !/Chrom|Android|CriOS|FxiOS/.test(ua));
class Clip {
  constructor(box, { video, dir, n, w, h, len, loop, still }) {
    Object.assign(this, { len, loop, laps: 0, last: 0, clock: 0, on: false });
    if (calm) { box.innerHTML = `<img src="../cut/${still}.webp" alt="">`; return; }
    if (safari) { const c = document.createElement("canvas"); c.width = w; c.height = h; box.prepend(c); this.reel = new Reel(c, dir, n); }
    else {
      const v = this.v = document.createElement("video"); v.muted = true; v.loop = loop; v.playsInline = true; v.preload = "auto"; v.disablePictureInPicture = true; v.src = `../video/${video}.webm`; box.prepend(v);
      addEventListener("pointerdown", () => { if (this.on && v.paused && !v.ended) v.play().catch(() => {}); });
    }
    new IntersectionObserver(([e]) => { this.on = e.isIntersecting; if (!this.v) return; if (this.on && !this.v.ended) this.v.play().catch(() => {}); else this.v.pause(); }).observe(box);
  }
  time(now) {
    if (this.reel) { const dt = Math.min(100, now - (this.was || now)); this.was = now; if (this.on && this.reel.ready > 0.4) this.clock += dt / 1000; if (this.clock >= this.len) { this.clock = this.loop ? 0 : this.len; if (this.loop) this.laps++; } this.reel.draw(this.clock * 12); return this.clock; }
    const t = this.v ? this.v.currentTime : this.len; if (t < this.last - 1) this.laps++; return (this.last = t);
  }
}
function player(keys) {
  let t = 0, last = 0, on = false;
  return (y, now, ok = true) => {
    const dt = Math.min(50, now - last), v = Math.abs(y) / innerHeight; last = now;
    if (v >= 0.98) { t = 0; on = false; } else if (v < 0.5) on = true;
    if (on && ok) t += dt / 1000;
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    return lerp(keys[i][1], keys[i + 1][1], span(t, keys[i][0], keys[i + 1][0]));
  };
}
{
  const box = $(".lang"), btn = $(".lang-btn"), open = (on) => { box.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); };
  btn.onclick = () => open(!box.classList.contains("open"));
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) open(false); });
  $$("[data-lang]").forEach((a) => { a.href = `../${a.dataset.lang}/${document.body.dataset.page}.html${location.search}`; a.addEventListener("click", () => { try { localStorage.setItem("lang", a.dataset.lang); } catch {} }); });
  const root = document.documentElement, burger = $(".burger"), nav = (on) => { root.classList.toggle("nav-open", on); burger.setAttribute("aria-expanded", on); };
  burger.onclick = () => nav(!root.classList.contains("nav-open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (box.classList.contains("open")) { open(false); btn.focus(); } if (root.classList.contains("nav-open")) { nav(false); burger.focus(); } } });
  $("#fh").innerHTML = `${dayName(2, "short")} – ${dayName(4, "short")}, ${dayName(0, "short")}: ${hm(OPEN)} – ${hm(25 * 60)}<br>${dayName(5, "short")} – ${dayName(6, "short")}: ${hm(OPEN)} – ${hm(26 * 60)}<br>${dayName(1, "short")}: ${T.closed.toLowerCase()}`;
  badge();
  let lastY = scrollY;
  const head = () => { const s = $$("[data-ink]").filter((e) => e.getBoundingClientRect().top <= 40).pop(); $(".top").dataset.on = s ? s.dataset.now || s.dataset.ink : "d"; $(".top").classList.toggle("up", scrollY > lastY && scrollY > 300 && !root.classList.contains("nav-open")); $(".top").classList.toggle("solid", scrollY > 80); if (Math.abs(scrollY - lastY) > 4) lastY = scrollY; };
  addEventListener("scroll", head, { passive: true }); head(); window.inkHead = head;
  if (!calm) document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]"); if (!a || a.target || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !/\.html/.test(a.getAttribute("href"))) return;
    e.preventDefault(); root.classList.add("leave"); setTimeout(() => { location.href = a.href; }, 420);
  });
  addEventListener("pageshow", () => root.classList.remove("leave"));
  requestAnimationFrame(() => root.classList.add("here"));
}
window.reveal = () => { const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -12% 0px" }); $$("h1, h2, .rules article, .where-grid > div, #list li").forEach((e) => io.observe(e)); };
{ const v = $(".foot video"); new IntersectionObserver(([x]) => { if (x.isIntersecting && !calm) v.play().catch(() => {}); else v.pause(); }).observe(v);
  const w = $(".foot-word"); const ft = $(".foot"); scene(ft, ({ y }) => { const k = 1 - easeOut(clamp((y + innerHeight) / ft.offsetHeight)); if (!calm) w.style.transform = `translateY(${k * 90}%) rotate(${k * -14}deg)`; }); }
