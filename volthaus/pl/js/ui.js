
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rub = (n, cur = SHOP.currency) => n.toLocaleString("pl-PL", { style: "currency", currency: cur, minimumFractionDigits: Number.isInteger(+n.toFixed(2)) ? 0 : 2, maximumFractionDigits: 2 });
function setLang(l) { try { localStorage.setItem("lang", l); } catch {} location.href = "../" + l + "/" + (location.pathname.split("/").pop() || "index.html") + location.search + location.hash; }
const num = (n, digits = 1) => n.toLocaleString("pl-PL", { maximumFractionDigits: digits });
const plural = (n, one, few, many) => {
  const a = n % 10, b = n % 100;
  return n === 1 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};
const goods = (n) => `${n} ${plural(n, "produkt", "produkty", "produktów")}`;
const day = (s) => new Date(`${s}T12:00`).toLocaleDateString("pl-PL", { day: "numeric", month: "long", weekday: "short" });
const param = (name) => new URLSearchParams(location.search).get(name);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  search: svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
  cart: svg('<path d="M2 4h3l2.5 11h10.5L20.5 7H6"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>'),
  compare: svg('<path d="M12 4v16M5 7h14M7 20h10M5 7l-3 7h6L5 7ZM19 7l-3 7h6l-3-7Z"/>'),
  menu: svg('<path d="M3 7h18M3 12h18M3 17h18"/>'),
  close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
};
const MARK = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path class="plate" d="M8 0h24l8 8v24l-8 8H8l-8-8V8z"/><path class="lever" d="M20 32V9M12 9h16"/><circle cx="20" cy="31" r="4"/></svg>';

const page = document.body.dataset.page || "";
const link = (href, text, key) => `<a href="${href}"${key === page ? ' aria-current="page"' : ""}>${text}</a>`;
const img = (p) => p.cut ? `../cut/${p.img || p.id}.png` : `../photos/${p.img || p.id}.jpg`;
const pic = (p, attrs = "") => `<img class="${p.cut ? "is-cut" : "is-photo"}" src="${img(p)}" alt="" ${attrs}>`;

function layout() {
  const here = page === "catalog" ? param("cat") : page === "product" ? (Store.product(param("id")) || {}).cat : "";
  const cats = CATEGORIES.map((c) => `<a href="catalog.html?cat=${c.id}"${c.id === here ? ` aria-current="${page === "catalog" ? "page" : "true"}"` : ""}>${c.name}</a>`).join("");
  const tools = link("calc.html", "Dobór kabla", "calc") + link("panel.html", "Rozdzielnica", "panel");
  const info = link("delivery.html", "Dostawa i płatność", "delivery") + link("about.html", "O nas", "about") + link("contacts.html", "Kontakt", "contacts");
  const mine = link("orders.html", "Moje zamówienia", "orders") + link("compare.html", "Porównanie", "compare");
  const tel = `tel:${SHOP.phone.replace(/[^+\d]/g, "")}`;
  const find = (id) => `<form class="find" action="catalog.html" role="search"><input id="${id}" name="q" type="search" placeholder="Wyłącznik 16 A, NYM…" aria-label="Szukaj w katalogu" value="${esc(param("q") || "")}"><button aria-label="Szukaj">${ICON.search}</button></form>`;

  $("#header").innerHTML = `
    <a class="skip" href="#main">Przejdź do treści</a>
    <div class="bar wrap">
      <a class="logo" href="index.html" aria-label="${SHOP.name}, strona główna">${MARK}${SHOP.name}</a>
      <nav class="main-nav" aria-label="Menu główne">
        <a href="catalog.html"${page === "catalog" && !here ? ' aria-current="page"' : ""}>Katalog</a>${tools}${link("delivery.html", "Dostawa", "delivery")}${link("contacts.html", "Kontakt", "contacts")}
      </nav>
      ${find("find-top")}
      <a class="round" id="cmp-link" href="compare.html">${ICON.compare}<b></b></a>
      <a class="round" id="cart-link" href="cart.html">${ICON.cart}<b></b></a>
      <div class="lang"><button type="button" class="lang-btn" aria-expanded="false" aria-controls="langs" aria-label="Language: Polski">PL</button><div class="lang-pop"><ul id="langs"><li><a href="../en/index.html" lang="en" data-lang="en"><i></i>English</a></li><li><a href="../de/index.html" lang="de" data-lang="de"><i></i>Deutsch</a></li><li><a href="../fr/index.html" lang="fr" data-lang="fr"><i></i>Français</a></li><li><a href="../es/index.html" lang="es" data-lang="es"><i></i>Español</a></li><li><a href="../it/index.html" lang="it" data-lang="it"><i></i>Italiano</a></li><li><a href="../pl/index.html" lang="pl" data-lang="pl" aria-current="true"><i></i>Polski</a></li></ul></div></div><button class="round menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu">${ICON.menu}</button>
    </div>
    <nav class="cats" aria-label="Działy katalogu"><div class="wrap">${cats}</div></nav>
    <div id="menu" hidden><nav class="wrap" aria-label="Menu">${find("find-menu")}<div class="big">${cats}</div><div class="rest">${tools}${mine}${info}<a href="${tel}">${SHOP.phone}</a></div></nav></div>`;

  $("#footer").innerHTML = `<div class="wrap">
      <div><a class="logo" href="index.html">${MARK}${SHOP.name}</a><p>Osprzęt elektryczny do mieszkania, domu i warsztatu. Pomożemy obliczyć linię i złożyć rozdzielnicę.</p></div>
      <nav aria-label="Katalog, stopka"><h2>Katalog</h2>${cats}</nav>
      <nav aria-label="Dla klientów"><h2>Dla klientów</h2>${tools}${mine}${info}</nav>
      <div><h2>Kontakt</h2><a href="${tel}">${SHOP.phone}</a><a href="mailto:${SHOP.email}">${SHOP.email}</a>${SHOP.shops.map((s) => `<p>${s.address}<br>${s.hours}</p>`).join("")}</div>
      <p class="fine">Zdjęcia: Wikimedia Commons, <a href="photos.html">autorzy i licencje</a>.</p>
    </div>`;

  const btn = $(".menu-btn"), menu = $("#menu");
  const toggle = (open) => {
    menu.hidden = !open; btn.setAttribute("aria-expanded", open); btn.innerHTML = open ? ICON.close : ICON.menu;
    document.documentElement.classList.toggle("locked", open);
  };
  btn.onclick = () => toggle(menu.hidden);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { toggle(false); btn.focus(); } });
  matchMedia("(min-width: 1180px)").addEventListener("change", () => toggle(false));
  const strip = $(".cats .wrap"), cur = $("[aria-current]", strip);
  if (cur) strip.scrollLeft = cur.offsetLeft - 20;

  const badge = (sel, n, some, none) => {
    const a = $(sel), b = $("b", a);
    if (b.textContent && b.textContent !== String(n) && !calm) b.animate([{ transform: "scale(1.5)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.8,.3,1)" });
    b.textContent = n; b.hidden = !n; a.setAttribute("aria-label", n ? some : none);
  };
  const cart = () => { const n = Store.count(); badge("#cart-link", n, `Koszyk, ${goods(n)}`, "Koszyk jest pusty"); };
  const cmp = () => { const n = Store.compared().length; badge("#cmp-link", n, `Porównanie, ${goods(n)}`, "Porównanie produktów"); };
  document.addEventListener("cart", cart); document.addEventListener("compare", cmp); document.addEventListener("compare", paintCompare);
  cart(); cmp();
}

const per = (p) => p.unit === "m" ? " za metr" : "";
const url = (p, opt = 0) => `product.html?id=${p.id}${opt ? `&opt=${opt}` : ""}`;

function card(p, opt) {
  const many = p.opts.length > 1 && opt === undefined, o = p.opts[opt || 0];
  const low = Math.min(...p.opts.map((x) => x.price));
  return `<article class="card" data-in>
    <a class="pic" href="${url(p, opt)}" tabindex="-1" aria-hidden="true">${pic(p, 'loading="lazy"')}</a>
    <h3><a href="${url(p, opt)}">${p.name}</a></h3>
    <p>${many || p.opts.length === 1 ? p.short : `${p.optName}: ${o.label}`}</p>
    <div class="buy"><b>${many ? "od " : ""}${rub(many ? low : o.price)}<small>${per(p)}</small></b>
      <button class="round cmp" data-cmp="${p.id}" aria-label="Porównaj: ${esc(p.name)}">${ICON.compare}</button>
      ${many ? `<a class="btn small" href="${url(p)}" aria-label="Wybierz: ${esc(p.name)}">Wybierz</a>`
        : `<button class="btn small" data-add="${p.id}" data-opt="${opt || 0}" aria-label="Do koszyka: ${esc(p.name)}">Do koszyka</button>`}</div>
  </article>`;
}
function paintCompare() {
  const list = Store.compared();
  $$("[data-cmp]").forEach((b) => b.setAttribute("aria-pressed", list.includes(b.dataset.cmp)));
}

let toastTimer;
function toast(title, text, href, label) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.innerHTML = `<div><b>${esc(title)}</b><span>${esc(text)}</span></div>${href ? `<a class="btn small" href="${href}">${label}</a>` : ""}`;
  requestAnimationFrame(() => t.classList.add("on"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 5000);
}
const added = (title, text = "Dodano do koszyka") => toast(title, text, "cart.html", "Koszyk");

document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]"), cmp = e.target.closest("[data-cmp]");
  if (add) {
    const p = Store.product(add.dataset.add), o = +add.dataset.opt || 0;
    Store.add(p.id, o); added(p.opts.length > 1 ? `${p.name}, ${p.opts[o].label}` : p.name);
  }
  if (cmp) {
    const p = Store.product(cmp.dataset.cmp), r = Store.toggleCompare(p.id);
    if (r === null) toast("Lista porównania jest pełna", `Maksymalnie: ${Store.COMPARE_MAX} produkty. Najpierw usuń jeden.`, "compare.html", "Otwórz");
    else if (r) toast(p.name, "Dodano do porównania", "compare.html", "Porównaj");
    else toast(p.name, "Usunięto z porównania");
  }
});

const qtyBox = (n, name, unit = "szt.") => `<div class="qty"><button type="button" data-step="-1" aria-label="Mniej">−</button><input inputmode="numeric" value="${n}" aria-label="Ilość: ${esc(name)}, ${unit}" maxlength="3"><span>${unit}</span><button type="button" data-step="1" aria-label="Więcej">+</button></div>`;
function qtyWatch(box, min, onchange) {
  const input = $("input", box);
  const set = (n) => { n = Math.max(min, Math.min(Store.MAX, n)); input.value = n; onchange(n); };
  const value = () => parseInt(input.value.replace(/\D/g, ""), 10) || 0;
  $$("[data-step]", box).forEach((b) => { b.onclick = () => set(value() + +b.dataset.step); });
  input.onchange = () => set(Math.max(1, value()));
}

const Motion = (() => {
  function split(el) {
    if (calm || el.dataset.done) return;
    el.dataset.done = 1;
    const text = el.textContent.trim().replace(/[ \n\t]+/g, " ");
    let i = 0;
    el.innerHTML = `<span class="vh">${esc(text)}</span>` + text.split(" ").map((w) =>
      `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="c" style="--i:${i++}">${esc(c)}</span>`).join("")}</span>`).join(" ");
  }
  const seen = new IntersectionObserver((list) => {
    let k = 0;
    list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.style.setProperty("--d", `${Math.min(k++, 5) * 60}ms`);
      e.target.classList.add("in"); seen.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -6% 0px" });

  let items = [], y = scrollY, busy = false;
  function measure() {
    items = $$("[data-speed],[data-wire]").map((el) => {
      if (el.dataset.speed) el.style.translate = "";
      const r = el.getBoundingClientRect();
      return { el, top: r.top + scrollY, mid: r.top + scrollY + r.height / 2, h: r.height, speed: +el.dataset.speed || 0, wire: "wire" in el.dataset };
    });
    paint();
  }
  function paint() {
    const half = innerHeight / 2;
    for (const it of items) {
      if (it.wire) {
        const p = Math.max(0, Math.min(1, (y + innerHeight * 0.8 - it.top) / it.h));
        it.el.style.setProperty("--p", p.toFixed(4));
        continue;
      }
      const start = Math.min(it.mid, half);
      const off = y + half - it.mid - (half - start);
      if (Math.abs(off) > innerHeight + it.h) continue;
      it.el.style.translate = `0 ${(-off * it.speed).toFixed(1)}px`;
    }
  }
  function tick() {
    y += (scrollY - y) * 0.14;
    if (Math.abs(scrollY - y) < 0.3) { y = scrollY; busy = false; }
    paint();
    if (busy) requestAnimationFrame(tick);
  }
  function scan(root = document) {
    $$("[data-split]", root).forEach(split);
    $$("[data-in],[data-split]", root).forEach((el) => (calm ? el.classList.add("in") : seen.observe(el)));
    paintCompare();
  }
  function start() {
    scan();
    if (calm) return;
    measure();
    addEventListener("load", measure);
    new ResizeObserver(measure).observe(document.body);
    addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(tick); } }, { passive: true });
  }
  return { scan, start };
})();

layout();
addEventListener("DOMContentLoaded", Motion.start);

{
  const box = $(".lang"), btn = $(".lang-btn");
  const open = (on) => { box.classList.toggle("open", on); btn.setAttribute("aria-expanded", on); };
  btn.onclick = () => open(!box.classList.contains("open"));
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) open(false); });
  box.addEventListener("focusout", (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && box.classList.contains("open")) { e.stopPropagation(); open(false); btn.focus(); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault(); open(true);
    const list = $$("[data-lang]", box), i = list.indexOf(document.activeElement);
    list[(i + (e.key === "ArrowDown" ? 1 : i < 0 ? 0 : -1) + list.length) % list.length].focus();
  });
  $$("[data-lang]", box).forEach((a) => a.addEventListener("click", (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); setLang(a.dataset.lang); }));
}
