const hero = $("#hero"), lever = $("#lever");
const power = (on) => { hero.dataset.on = on; lever.setAttribute("aria-checked", on); };
lever.onclick = () => power(hero.dataset.on !== "true");
if (calm) power(true);
else { let touched = false; lever.addEventListener("click", () => { touched = true; }, { once: true }); setTimeout(() => { if (!touched) power(true); }, 1100); }

$("#popular").innerHTML = POPULAR.map((id) => card(Store.product(id))).join("");
$$("[data-count]").forEach((el) => { el.textContent = goods(PRODUCTS.filter((p) => p.cat === el.dataset.count).length); });