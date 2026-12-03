(() => {
  const { whatsapp, products } = window.FD || { products: [] };
  const byId = new Map(products.map((p) => [p.id, p]));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => `${new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ")} F CFA`;
  const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---------- Stockage local (panier, favoris) ----------
  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* navigation privée */ }
    },
  };
  let cart = store.get("fd-cart", []).filter((l) => byId.has(l.id));
  let favs = store.get("fd-favs", []).filter((id) => byId.has(id));
  const saveCart = () => { store.set("fd-cart", cart); renderCounts(); };
  const saveFavs = () => { store.set("fd-favs", favs); renderCounts(); renderFavButtons(); };

  function renderCounts() {
    const n = cart.reduce((s, l) => s + l.qty, 0);
    $$("[data-cart-count]").forEach((el) => { el.textContent = n; el.hidden = n === 0; });
    $$("[data-fav-count]").forEach((el) => { el.textContent = favs.length; el.hidden = favs.length === 0; });
  }
  function renderFavButtons() {
    $$("[data-fav]").forEach((b) => {
      const on = favs.includes(Number(b.dataset.fav));
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  let toastTimer;
  function toast(html) {
    const el = $("[data-toast]");
    if (!el) return;
    el.innerHTML = html;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function addToCart(id, size = "À confirmer", qty = 1) {
    const line = cart.find((l) => l.id === id && l.size === size);
    if (line) line.qty = Math.min(20, line.qty + qty);
    else cart.push({ id, size, qty });
    saveCart();
    const p = byId.get(id);
    toast(`<b>Ajouté au panier</b>${escapeHtml(p.title)} · taille ${escapeHtml(size)} <a href="/panier">Voir le panier →</a>`);
    if (window.fbq) window.fbq("track", "AddToCart", { content_ids: [String(id)], value: p.price * qty, currency: "XOF" });
  }

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { addToCart(Number(add.dataset.add)); return; }
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const id = Number(fav.dataset.fav);
      favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
      saveFavs();
      if (document.body.dataset.page === "favs") renderFavPage();
      return;
    }
  });

  // ---------- Menu mobile ----------
  const menuBtn = $("[data-menu]");
  menuBtn?.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  // ---------- Catalogue : recherche, filtres, tri ----------
  const grid = $("[data-grid]");
  if (grid) {
    const cards = $$("[data-product]", grid);
    const original = cards.slice();
    const qInput = $("[data-q]");
    const sort = $("[data-sort]");
    const params = new URLSearchParams(location.search);
    if (params.get("q")) { qInput.value = params.get("q"); const h = $("#q"); if (h) h.value = params.get("q"); }
    if (params.get("tri") && sort.querySelector(`option[value="${params.get("tri")}"]`)) sort.value = params.get("tri");
    const checked = (sel) => $$(`${sel} input:checked`).map((i) => i.value);
    const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

    function apply() {
      const q = norm(qInput.value.trim());
      const cols = checked("[data-color-filter]");
      const prices = checked("[data-price-filter]");
      let visible = 0;
      cards.forEach((c) => {
        const ok = (!q || norm(c.dataset.name).includes(q)) && (!cols.length || cols.includes(c.dataset.color)) && (!prices.length || prices.includes(c.dataset.price));
        c.hidden = !ok;
        if (ok) visible++;
      });
      const order = original.slice();
      const by = sort.value;
      if (by === "prix-asc") order.sort((a, b) => a.dataset.price - b.dataset.price);
      if (by === "prix-desc") order.sort((a, b) => b.dataset.price - a.dataset.price);
      if (by === "nom") order.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, "fr"));
      if (by === "populaires") order.sort((a, b) => b.dataset.popular - a.dataset.popular);
      order.forEach((c) => grid.appendChild(c));
      $("[data-count]").textContent = visible;
      $("[data-empty]").hidden = visible > 0;
    }
    qInput.addEventListener("input", apply);
    sort.addEventListener("change", apply);
    $$("[data-filters] input").forEach((i) => i.addEventListener("change", apply));
    apply();

    const panel = $("[data-filters]");
    $("[data-filters-open]")?.addEventListener("click", () => panel.classList.add("open"));
    $("[data-filters-close]")?.addEventListener("click", () => panel.classList.remove("open"));
  }

  // ---------- Fiche produit ----------
  const detail = $("[data-product-page]");
  if (detail) {
    const id = Number(detail.dataset.id);
    const p = byId.get(id);
    const qtyInput = $("[data-qty] input", detail);
    const size = () => $('input[name="size"]:checked', detail)?.value || "À confirmer";
    const clampQty = () => { qtyInput.value = Math.max(1, Math.min(20, Number(qtyInput.value) || 1)); return Number(qtyInput.value); };
    $("[data-qty-minus]", detail).addEventListener("click", () => { qtyInput.value = Number(qtyInput.value) - 1; clampQty(); updateWa(); });
    $("[data-qty-plus]", detail).addEventListener("click", () => { qtyInput.value = Number(qtyInput.value) + 1; clampQty(); updateWa(); });
    qtyInput.addEventListener("change", () => { clampQty(); updateWa(); });
    $$('input[name="size"]', detail).forEach((r) => r.addEventListener("change", updateWa));
    $("[data-add-detail]", detail).addEventListener("click", () => addToCart(id, size(), clampQty()));
    const direct = $("[data-wa-direct]", detail);
    function updateWa() {
      const text = `Bonjour FuyoDati, je souhaite commander : ${clampQty()} × ${p.title}, taille ${size()} (${fmt(p.price * clampQty())}). Pouvez-vous confirmer la disponibilité ?`;
      direct.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
    }
    updateWa();
    if (window.fbq) window.fbq("track", "ViewContent", { content_ids: [String(id)], value: p.price, currency: "XOF" });

    const zoom = $("[data-zoom]");
    zoom?.addEventListener("mousemove", (e) => {
      const r = zoom.getBoundingClientRect();
      zoom.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
      zoom.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }

  // ---------- Panier ----------
  function renderCart() {
    const list = $("[data-cart-list]");
    const summary = $("[data-summary]");
    if (!list) return;
    if (!cart.length) {
      list.innerHTML = '<div class="empty"><h3>Votre panier est vide</h3><p>Parcourez la boutique et ajoutez vos bonnets préférés.</p><a class="btn btn-gold" href="/boutique">Voir la boutique</a></div>';
      summary.hidden = true;
      return;
    }
    summary.hidden = false;
    list.innerHTML = cart
      .map((l, i) => {
        const p = byId.get(l.id);
        return `<div class="line"><a href="/produit/${p.slug}"><img src="${p.image}" alt="" width="96" height="96"></a><div class="line-info"><p class="card-cat">${escapeHtml(p.categoryName)}</p><a class="line-title" href="/produit/${p.slug}">${escapeHtml(p.title)}</a><label class="line-size">Taille <select data-line-size="${i}">${["56", "57", "58", "59", "60", "À confirmer"].map((s) => `<option${s === l.size ? " selected" : ""}>${s}</option>`).join("")}</select></label></div><div class="qty qty-sm"><button type="button" data-line-minus="${i}" aria-label="Diminuer">−</button><input type="number" value="${l.qty}" min="1" max="20" data-line-qty="${i}" aria-label="Quantité"><button type="button" data-line-plus="${i}" aria-label="Augmenter">+</button></div><b class="line-price">${fmt(p.price * l.qty)}</b><button class="line-remove" type="button" data-line-remove="${i}" aria-label="Retirer ${escapeHtml(p.title)}">×</button></div>`;
      })
      .join("");
    const items = cart.reduce((s, l) => s + l.qty, 0);
    const total = cart.reduce((s, l) => s + byId.get(l.id).price * l.qty, 0);
    $("[data-sum-items]").textContent = items;
    $("[data-sum-total]").textContent = fmt(total);
    $("[data-sum-total-2]").textContent = fmt(total);
  }

  if (document.body.dataset.page === "cart") {
    renderCart();
    const list = $("[data-cart-list]");
    list.addEventListener("click", (e) => {
      const t = e.target.closest("button");
      if (!t) return;
      const i = Number(t.dataset.lineMinus ?? t.dataset.linePlus ?? t.dataset.lineRemove);
      if (Number.isNaN(i)) return;
      if (t.dataset.lineRemove !== undefined) cart.splice(i, 1);
      if (t.dataset.lineMinus !== undefined) cart[i].qty = Math.max(1, cart[i].qty - 1);
      if (t.dataset.linePlus !== undefined) cart[i].qty = Math.min(20, cart[i].qty + 1);
      saveCart();
      renderCart();
    });
    list.addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.lineQty !== undefined) cart[Number(t.dataset.lineQty)].qty = Math.max(1, Math.min(20, Number(t.value) || 1));
      if (t.dataset.lineSize !== undefined) cart[Number(t.dataset.lineSize)].size = t.value;
      saveCart();
      renderCart();
    });
    $("[data-checkout]").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const lines = cart.map((l) => { const p = byId.get(l.id); return `• ${l.qty} × ${p.title} – taille ${l.size} – ${fmt(p.price * l.qty)}`; });
      const total = cart.reduce((s, l) => s + byId.get(l.id).price * l.qty, 0);
      const text = [`Bonjour FuyoDati, je souhaite passer commande :`, ...lines, `Total : ${fmt(total)}`, ``, `Nom : ${f.get("nom")}`, `Adresse : ${f.get("adresse")}`, f.get("note") ? `Remarque : ${f.get("note")}` : "", `Paiement à la livraison.`].filter((x) => x !== "").join("\n");
      if (window.fbq) window.fbq("track", "InitiateCheckout", { value: total, currency: "XOF", num_items: cart.length });
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }

  // ---------- Favoris ----------
  function renderFavPage() {
    const grid2 = $("[data-fav-grid]");
    if (!grid2) return;
    let shown = 0;
    $$("[data-product]", grid2).forEach((c) => { const on = favs.includes(Number(c.dataset.id)); c.hidden = !on; if (on) shown++; });
    $("[data-fav-empty]").hidden = shown > 0;
  }
  if (document.body.dataset.page === "favs") renderFavPage();

  renderCounts();
  renderFavButtons();
})();
