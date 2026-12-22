$("#amount").textContent = PRODUCTS.length;
$("#amount-word").textContent = plural(PRODUCTS.length, "Dessert", "Desserts", "Desserts");
$("#first").innerHTML = PRODUCTS.filter((p) => p.first).slice(0, 8).map(card).join("");
$("#places").innerHTML = SHOP.shops.map((s) => `<div class="place" data-in><h3>${s.name}</h3><p>${s.address}</p><p class="muted">${s.hours}</p></div>`).join("");

const shots = $$(".steps .frame img");
const steps = new IntersectionObserver((list) => list.forEach((e) => {
  if (e.isIntersecting) shots.forEach((img, i) => img.classList.toggle("on", i === +e.target.dataset.step));
}), { rootMargin: "-50% 0px -50% 0px" });
$$("[data-step]").forEach((li) => steps.observe(li));
