
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rub = (n, cur = SHOP.currency) => n.toLocaleString("fr-FR", { style: "currency", currency: cur, minimumFractionDigits: Number.isInteger(+n.toFixed(2)) ? 0 : 2, maximumFractionDigits: 2 });
function setLang(l) { try { localStorage.setItem("lang", l); } catch {} location.href = "../" + l + "/" + (location.pathname.split("/").pop() || "index.html") + location.search + location.hash; }
const plural = (n, one, few, many) => n < 2 ? one : many;
const day = (s) => new Date(`${s}T12:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", weekday: "short" });
const param = (name) => new URLSearchParams(location.search).get(name);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const ICON = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  cart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
};

const pie = (cx, cy, r, turn = 0, cls = "") =>
  `<path class="${cls}" style="transform-origin:${cx}px ${cy}px;--a:${turn}deg" d="M${cx} ${cy}V${cy - r}A${r} ${r} 0 1 0 ${cx + r} ${cy}Z"/>`;

function piePattern(cols, rows) {
  let out = "";
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    out += pie(50 + x * 104, 50 + y * 104, 48, ((x * 3 + y * 5) % 4) * 90, (x + y) % 2 ? "back" : "");
  }
  return `<svg class="pies" viewBox="0 0 ${cols * 104 - 4} ${rows * 104 - 4}" aria-hidden="true">${out}</svg>`;
}

const page = document.body.dataset.page || "";
const link = (href, text, key) => `<a href="${href}"${key === page ? ' aria-current="page"' : ""}>${text}</a>`;

function layout() {
  const here = page === "catalog" ? param("cat") : page === "product" ? (Store.product(param("id")) || {}).cat : "";
  const cats = CATEGORIES.map((c) => `<a href="catalog.html?cat=${c.id}"${c.id === here ? ` aria-current="${page === "catalog" ? "page" : "true"}"` : ""}>${c.name}</a>`).join("");
  const info = link("delivery.html", "Livraison et paiement", "delivery") + link("about.html", "À propos", "about") +
    link("contacts.html", "Contact", "contacts") + link("orders.html", "Mes commandes", "orders");
  const tel = `tel:${SHOP.phone.replace(/[^+\d]/g, "")}`;

  $("#header").innerHTML = `
    <a class="skip" href="#main">Aller au contenu</a>
    <div class="top wrap"><a class="tel" href="${tel}">${SHOP.phone}</a><span>${SHOP.shops[0].hours}</span><nav aria-label="Informations">${info}</nav></div>
    <div class="bar"><div class="wrap">
      <a class="logo" href="index.html" aria-label="${SHOP.name}, accueil"><svg viewBox="0 0 100 100" aria-hidden="true">${pie(46, 54, 44)}<path class="bit" d="M56 44V2A42 42 0 0 1 98 44Z"/></svg>${SHOP.name}</a>
      <nav class="cats" aria-label="Catalogue">${cats}${link("custom.html", "Sur mesure", "custom")}</nav>
      <form class="find" action="catalog.html" role="search"><input name="q" type="search" placeholder="Chercher un dessert" aria-label="Chercher un dessert" value="${esc(param("q") || "")}"><button aria-label="Rechercher">${ICON.search}</button></form>
      <a class="cart-link" href="cart.html" aria-label="Panier">${ICON.cart}<b id="count"></b></a>
      <div class="lang"><button type="button" class="lang-btn" aria-expanded="false" aria-controls="langs" aria-label="Language: Français">FR</button><div class="lang-pop"><ul id="langs"><li><a href="../en/index.html" lang="en" data-lang="en"><i></i>English</a></li><li><a href="../de/index.html" lang="de" data-lang="de"><i></i>Deutsch</a></li><li><a href="../fr/index.html" lang="fr" data-lang="fr" aria-current="true"><i></i>Français</a></li><li><a href="../es/index.html" lang="es" data-lang="es"><i></i>Español</a></li><li><a href="../it/index.html" lang="it" data-lang="it"><i></i>Italiano</a></li><li><a href="../pl/index.html" lang="pl" data-lang="pl"><i></i>Polski</a></li></ul></div></div><button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu">${ICON.menu}</button>
    </div></div>
    <div id="menu" hidden><nav class="wrap" aria-label="Menu"><form class="find" action="catalog.html" role="search"><input name="q" type="search" placeholder="Chercher un dessert" aria-label="Chercher un dessert"><button aria-label="Rechercher">${ICON.search}</button></form><div class="big">${cats}${link("custom.html", "Sur mesure", "custom")}</div>${info}<a href="${tel}">${SHOP.phone}</a></nav></div>`;

  $("#footer").innerHTML = `<div class="wrap">
      <div><a class="logo" href="index.html">${SHOP.name}</a><p>Pâtisserie. Gâteaux et desserts pour votre date, livrés ou à retirer.</p></div>
      <nav aria-label="Catalogue, pied de page"><h2>Catalogue</h2>${cats}</nav>
      <nav aria-label="Pour les clients"><h2>Pour les clients</h2>${info}${link("custom.html", "Gâteau sur mesure", "custom")}</nav>
      <div><h2>Nous joindre</h2><a href="${tel}">${SHOP.phone}</a><a href="mailto:${SHOP.email}">${SHOP.email}</a>${SHOP.shops.map((s) => `<p>${s.address}<br>${s.hours}</p>`).join("")}</div>
    </div>`;

  const btn = $(".menu-btn"), menu = $("#menu");
  const toggle = (open) => {
    menu.hidden = !open; btn.setAttribute("aria-expanded", open); btn.innerHTML = open ? ICON.close : ICON.menu;
    document.documentElement.classList.toggle("locked", open);
  };
  btn.onclick = () => toggle(menu.hidden);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { toggle(false); btn.focus(); } });
  matchMedia("(min-width: 1100px)").addEventListener("change", () => toggle(false));

  const badge = () => {
    const n = Store.count(), b = $("#count");
    if (b.textContent && b.textContent !== String(n) && !calm) b.animate([{ transform: "scale(1.5)" }, { transform: "none" }], { duration: 350, easing: "cubic-bezier(.2,.9,.3,1.4)" });
    b.textContent = n; b.hidden = !n;
    $(".cart-link").setAttribute("aria-label", n ? `Panier, ${n} ${plural(n, "article", "articles", "articles")}` : "Panier vide");
  };
  document.addEventListener("cart", badge); badge();
}

const price = (p) => (p.opts.length > 1 ? "dès " : "") + rub(p.opts[0].price);

const card = (p) => `<article class="card" data-in>
    <a class="pic" href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="../photos/small/${p.id}.jpg" alt="" width="640" height="640" loading="lazy"${p.pos ? ` style="object-position:${p.pos}"` : ""}></a>
    <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
    <p>${p.short}</p>
    <div class="buy"><b>${price(p)}</b>${p.opts.length > 1
      ? `<a class="btn small" href="product.html?id=${p.id}" aria-label="Choisir ${p.name}">Choisir</a>`
      : `<button class="btn small" data-add="${p.id}" aria-label="Ajouter au panier : ${p.name}">Ajouter au panier</button>`}</div>
  </article>`;

let toastTimer;
function toast(p, text) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.innerHTML = `<img src="../photos/small/${p.id}.jpg" alt=""><div><b>${p.name}</b><span>${esc(text)}</span></div><a class="btn small" href="cart.html">Panier</a>`;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 5000);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add]");
  if (!b) return;
  const p = Store.product(b.dataset.add);
  Store.add(p.id); toast(p, "Ajouté au panier");
});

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
      e.target.style.setProperty("--d", `${Math.min(k++, 5) * 70}ms`);
      e.target.classList.add("in"); seen.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  let items = [], y = scrollY, busy = false;
  function measure() {
    items = $$("[data-speed],[data-spin],.pies").map((el) => {
      el.style.translate = ""; const r = el.getBoundingClientRect();
      return { el, mid: r.top + scrollY + r.height / 2, h: r.height, speed: +el.dataset.speed || 0, spin: +el.dataset.spin || 0, pies: el.classList.contains("pies") };
    });
    paint();
  }
  function paint() {
    const half = innerHeight / 2;
    for (const it of items) {
      const start = Math.min(it.mid, half);
      const off = y + half - it.mid - (half - start);
      if (Math.abs(off) > innerHeight + it.h) continue;
      if (it.pies) it.el.style.setProperty("--s", `${off * 0.12}deg`);
      else {
        if (it.speed) it.el.style.translate = `0 ${(-off * it.speed).toFixed(1)}px`;
        if (it.spin) it.el.style.rotate = `${(off * it.spin).toFixed(2)}deg`;
      }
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
  }
  function start() {
    $$("[data-pies]").forEach((el) => { el.innerHTML = piePattern(...el.dataset.pies.split("x")); });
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
