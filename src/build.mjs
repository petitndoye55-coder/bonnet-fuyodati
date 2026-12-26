// Génère le site statique dans dist/ à partir de src/data.mjs.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { categories, colors, faq, formatPrice, posts, products, site } from "./data.mjs";

const OUT = "dist";
const version = createHash("sha1").update(readFileSync("public/styles.css")).update(readFileSync("public/app.js")).digest("hex").slice(0, 8);
const fit = (p) => (p.category === "haoussa" ? ' class="contain"' : "");
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
const dateFr = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const icon = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1-1.2 1.8.8-.5 1.6c-3.5.2-7.2-3.5-7-7l1.6-.5.8 1.8z"/></svg>',
  truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16 16 3l5 5L8 21z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/></svg>',
  cash: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
};

function write(path, html) {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

function analytics() {
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${site.googleAnalyticsId}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.googleAnalyticsId}');
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${site.metaPixelId}');fbq('track','PageView');</script>`;
}

function layout({ path, title, description, image = "/assets/og.jpg", body, schema, noindex = false, page = "" }) {
  const canonical = `${site.url}${path}`;
  const nav = [
    ["/", "Accueil"],
    ["/boutique", "Boutique"],
    ...categories.map((c) => [`/boutique/${c.slug}`, c.short]),
    ["/lavage-bonnet-haoussa-dakar", "Lavage"],
    ["/blog", "Conseils"],
    ["/contact", "Contact"],
  ];
  const isActive = (href) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  return `<!doctype html>
<html lang="fr-SN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="google-site-verification" content="${site.googleVerification}">
<meta name="theme-color" content="#16130f">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_SN">
<meta property="og:site_name" content="FuyoDati">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css?v=${version}">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
${analytics()}
</head>
<body data-page="${page}">
<a class="skip" href="#contenu">Aller au contenu</a>
<div class="topbar">
  <div class="wrap topbar-in">
    <ul class="topbar-info">
      <li><a href="tel:${site.phone}">${icon.phone}${site.phoneDisplay}</a></li>
      <li class="hide-sm">${icon.truck}Livraison à Dakar en 24–48h</li>
      <li class="hide-md">${icon.cash}Paiement à la livraison</li>
    </ul>
    <a class="topbar-wa" href="${wa("Bonjour FuyoDati, j’ai une question sur vos bonnets.")}" target="_blank" rel="noopener">${icon.wa}Conseil WhatsApp</a>
  </div>
</div>
<header class="header">
  <div class="wrap header-in">
    <button class="icon-btn menu-btn" type="button" aria-label="Ouvrir le menu" aria-expanded="false" data-menu>${icon.menu}</button>
    <a class="brand" href="/" aria-label="FuyoDati, accueil">
      <img src="/assets/fuyodati-logo-cropped.jpeg" alt="" width="46" height="46">
      <span><b>FUYODATI</b><small>Bonnets · Dakar</small></span>
    </a>
    <form class="search" action="/boutique" role="search">
      <label class="sr" for="q">Rechercher un bonnet</label>
      <input id="q" name="q" type="search" placeholder="Rechercher un bonnet, une couleur…" autocomplete="off">
      <button type="submit" aria-label="Rechercher">${icon.search}</button>
    </form>
    <div class="header-actions">
      <a class="icon-btn" href="/favoris" aria-label="Mes favoris">${icon.heart}<span class="count" data-fav-count hidden>0</span></a>
      <a class="icon-btn" href="/panier" aria-label="Mon panier">${icon.bag}<span class="count" data-cart-count hidden>0</span></a>
      <a class="btn btn-gold hide-sm" href="/boutique">Commander ${icon.arrow}</a>
    </div>
  </div>
  <nav class="nav" aria-label="Navigation principale" data-nav>
    <div class="wrap nav-in">
      ${nav.map(([href, label]) => `<a href="${href}"${isActive(href) ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </div>
  </nav>
</header>
<main id="contenu">
${body}
</main>
<section class="reassure">
  <div class="wrap reassure-in">
    <div>${icon.truck}<span><b>Livraison rapide</b>Partout à Dakar en 24–48h</span></div>
    <div>${icon.cash}<span><b>Paiement à la livraison</b>Vous payez à réception</span></div>
    <div>${icon.ruler}<span><b>Tailles 56 à 60</b>Conseil taille offert</span></div>
    <div>${icon.shield}<span><b>Sélection soignée</b>Chaque bonnet est contrôlé</span></div>
  </div>
</section>
<footer class="footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand brand-light" href="/"><img src="/assets/fuyodati-logo-cropped.jpeg" alt="" width="46" height="46"><span><b>FUYODATI</b><small>${site.tagline}</small></span></a>
      <p>Bonnets togolais, carrés et haoussa sélectionnés à Dakar, et service de lavage soigné pour vos bonnets haoussa.</p>
      <a class="btn btn-wa" href="${wa("Bonjour FuyoDati, je souhaite commander un bonnet.")}" target="_blank" rel="noopener">${icon.wa}Écrire sur WhatsApp</a>
    </div>
    <div>
      <h2>Boutique</h2>
      <ul>${categories.map((c) => `<li><a href="/boutique/${c.slug}">${c.name}</a></li>`).join("")}<li><a href="/boutique">Tous les bonnets</a></li></ul>
    </div>
    <div>
      <h2>Services</h2>
      <ul><li><a href="/lavage-bonnet-haoussa-dakar">Lavage de bonnet haoussa</a></li><li><a href="/blog/mesurer-taille-bonnet">Guide des tailles</a></li><li><a href="/blog">Conseils & entretien</a></li><li><a href="/contact">Contact</a></li></ul>
    </div>
    <div>
      <h2>Nous joindre</h2>
      <ul><li><a href="tel:${site.phone}">${site.phoneDisplay}</a></li><li>Dakar, Sénégal</li><li><a href="${site.groupUrl}" target="_blank" rel="noopener">Groupe FuyoDati ↗</a></li></ul>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>© 2026 FuyoDati · Bonnets à Dakar</span>
    <span>Site entièrement réalisé par <a href="https://www.debery-tech.com" target="_blank" rel="noopener">Debery Tech</a></span>
  </div>
</footer>
<a class="wa-float" href="${wa("Bonjour FuyoDati, je souhaite commander un bonnet.")}" target="_blank" rel="noopener" aria-label="Commander sur WhatsApp">${icon.wa}</a>
<div class="toast" role="status" aria-live="polite" data-toast></div>
<script>window.FD=${JSON.stringify({ whatsapp: site.whatsapp, products: products.map(({ id, slug, title, price, image, categoryName }) => ({ id, slug, title, price, image, categoryName })) })};</script>
<script src="/app.js?v=${version}" defer></script>
</body>
</html>`;
}

const breadcrumb = (items) =>
  `<nav class="crumbs" aria-label="Fil d’Ariane"><ol>${items
    .map(([href, label], i) => (i === items.length - 1 ? `<li aria-current="page">${label}</li>` : `<li><a href="${href}">${label}</a></li>`))
    .join("")}</ol></nav>`;

const crumbSchema = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([href, label], i) => ({ "@type": "ListItem", position: i + 1, name: label, item: `${site.url}${href}` })),
});

const pageHero = (eyebrow, title, lead, crumbs) => `<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow">${eyebrow}</p>
    <h1>${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ""}
    ${breadcrumb(crumbs)}
  </div>
</section>`;

function card(p) {
  return `<article class="card" data-product data-id="${p.id}" data-cat="${p.category}" data-color="${p.family}" data-price="${p.price}" data-name="${esc(`${p.title} ${p.color} ${colors[p.family]}`.toLowerCase())}" data-popular="${p.popular ? 1 : 0}">
  <a class="card-media" href="/produit/${p.slug}">
    <img${fit(p)} src="${p.image}" alt="${esc(`${p.title}, ${p.color}`)}" loading="lazy" width="600" height="600">
    ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
  </a>
  <button class="fav" type="button" data-fav="${p.id}" aria-label="Ajouter ${esc(p.title)} aux favoris" aria-pressed="false">${icon.heart}</button>
  <div class="card-body">
    <p class="card-cat">${p.categoryName}</p>
    <h3><a href="/produit/${p.slug}">${esc(p.title)}</a></h3>
    <p class="card-meta">${esc(p.color)} · Réf. ${p.ref}</p>
    <div class="card-foot">
      <span class="price">${formatPrice(p.price)}</span>
      <span class="stock">En stock</span>
    </div>
    <button class="btn btn-dark btn-block" type="button" data-add="${p.id}">${icon.bag}Ajouter au panier</button>
  </div>
</article>`;
}

// ---------- Accueil ----------
function home() {
  const featured = products.find((p) => p.id === 1);
  const popular = products.filter((p) => p.popular);
  const body = `
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="eyebrow on-dark">Boutique de bonnets · Dakar, Sénégal</p>
      <h1>Le bonnet africain qui <em>signe votre tenue.</em></h1>
      <p class="lead">Bonnets togolais, carrés et haoussa sélectionnés pour leurs motifs, leur confort et leurs finitions. Commandez en ligne, recevez à Dakar en 24 à 48 heures et payez à la livraison.</p>
      <ul class="hero-points">
        <li>${icon.shield}Modèles contrôlés un par un</li>
        <li>${icon.ruler}Tailles 56 à 60 et conseil taille</li>
      </ul>
      <dl class="hero-stats">
        <div><dt>21</dt><dd>modèles en stock</dd></div>
        <div><dt>15 000</dt><dd>F CFA, prix d’entrée</dd></div>
        <div><dt>24–48h</dt><dd>livraison à Dakar</dd></div>
      </dl>
      <div class="hero-cta">
        <a class="btn btn-gold btn-lg" href="/boutique">Voir la boutique ${icon.arrow}</a>
        <a class="btn btn-ghost btn-lg" href="${wa("Bonjour FuyoDati, pouvez-vous me conseiller un bonnet ?")}" target="_blank" rel="noopener">${icon.wa}Conseil WhatsApp</a>
      </div>
    </div>
    <aside class="spotlight" aria-label="Modèle à la une">
      <div class="spotlight-head"><span class="pill">Modèle phare</span><span class="pill pill-ok">En stock à Dakar</span></div>
      <a class="spotlight-media" href="/produit/${featured.slug}"><img src="${featured.image}" alt="${esc(featured.title)}" width="540" height="600" fetchpriority="high"></a>
      <div class="spotlight-body">
        <h2>${featured.title}</h2>
        <dl class="specs">
          <div><dt>Couleur</dt><dd>${featured.color}</dd></div>
          <div><dt>Tailles</dt><dd>56 à 60</dd></div>
          <div><dt>Livraison</dt><dd>24–48h Dakar</dd></div>
          <div><dt>Paiement</dt><dd>À la livraison</dd></div>
        </dl>
        <div class="spotlight-foot"><span class="price price-lg">${formatPrice(featured.price)}</span><button class="btn btn-gold" type="button" data-add="${featured.id}">${icon.bag}Ajouter</button></div>
      </div>
    </aside>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Nos collections</p><h2>Trois styles, une même exigence</h2></div>
      <a class="link-arrow" href="/boutique">Tout le catalogue ${icon.arrow}</a>
    </div>
    <div class="cats">
      ${categories
        .map((c) => {
          const first = products.find((p) => p.category === c.slug);
          const count = products.filter((p) => p.category === c.slug).length;
          return `<a class="cat" href="/boutique/${c.slug}"><img src="${first.image}" alt="" loading="lazy"><div><span class="cat-count">${count} modèles</span><h3>${c.name}</h3><p>${c.lead}</p><span class="cat-price">${formatPrice(c.price)} ${icon.arrow}</span></div></a>`;
        })
        .join("")}
    </div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Meilleures ventes</p><h2>Les bonnets les plus demandés</h2></div>
      <a class="link-arrow" href="/boutique?tri=populaires">Voir les populaires ${icon.arrow}</a>
    </div>
    <div class="grid">${popular.map(card).join("")}</div>
  </div>
</section>

<section class="section">
  <div class="wrap split">
    <div class="split-media"><img src="/assets/lavage-bonnet-haoussa-dakar.jpg" alt="Lavage professionnel de bonnet haoussa à Dakar" loading="lazy"></div>
    <div>
      <p class="eyebrow">Service FuyoDati</p>
      <h2>Votre bonnet haoussa lavé, <em>sans être abîmé.</em></h2>
      <p class="price-line"><b>${formatPrice(site.washPrice)}</b> par bonnet</p>
      <p>Lavage à la main, séchage à l’ombre et remise en forme : nous préservons les couleurs, la structure et les broderies de votre bonnet.</p>
      <ul class="checks"><li>Lavage soigneux à la main</li><li>Respect des motifs et des finitions</li><li>Prise en charge sur demande à Dakar</li></ul>
      <div class="row-btns"><a class="btn btn-dark" href="/lavage-bonnet-haoussa-dakar">Découvrir le service</a><a class="btn btn-outline" href="${wa("Bonjour FuyoDati, je souhaite faire laver mon bonnet haoussa à 2 000 F CFA.")}" target="_blank" rel="noopener">${icon.wa}Réserver</a></div>
    </div>
  </div>
</section>

<section class="section section-dark">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow on-dark">Commander en 3 étapes</p><h2>Du choix à la livraison, en toute simplicité</h2></div></div>
    <ol class="steps">
      <li><span>01</span><h3>Choisissez</h3><p>Parcourez la boutique, filtrez par collection ou couleur et ajoutez vos modèles au panier avec votre taille.</p></li>
      <li><span>02</span><h3>Confirmez</h3><p>Envoyez votre panier sur WhatsApp. Nous confirmons la disponibilité, le total et l’heure de passage.</p></li>
      <li><span>03</span><h3>Recevez</h3><p>Livraison partout à Dakar en 24 à 48 heures. Vous payez à la réception de votre bonnet.</p></li>
    </ol>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow">Le guide FuyoDati</p><h2>Conseils autour du bonnet</h2></div>
      <a class="link-arrow" href="/blog">Tous les articles ${icon.arrow}</a>
    </div>
    <div class="posts">${posts.map(postCard).join("")}</div>
  </div>
</section>

<section class="section section-tint">
  <div class="wrap faq-wrap">
    <div><p class="eyebrow">Questions fréquentes</p><h2>Tout savoir avant de commander</h2><p>Une autre question ? Nous répondons rapidement sur WhatsApp.</p><a class="btn btn-wa" href="${wa("Bonjour FuyoDati, j’ai une question.")}" target="_blank" rel="noopener">${icon.wa}Poser ma question</a></div>
    <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
  </div>
</section>`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Store", "@id": `${site.url}/#store`, name: "FuyoDati", description: "Vente de bonnets togolais, carrés et haoussa et lavage de bonnet haoussa à Dakar.", url: `${site.url}/`, telephone: site.phone, image: `${site.url}/assets/og.jpg`, logo: `${site.url}/assets/fuyodati-logo-cropped.jpeg`, priceRange: "2 000 – 25 000 F CFA", address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" }, areaServed: { "@type": "City", name: "Dakar" }, sameAs: [site.groupUrl, `https://wa.me/${site.whatsapp}`] },
      { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
  write("index.html", layout({ path: "/", page: "home", title: "Bonnets à Dakar dès 15 000 F CFA | FuyoDati", description: "Boutique en ligne de bonnets togolais, carrés et haoussa à Dakar. Tailles 56 à 60, livraison 24–48h, paiement à la livraison et commande sur WhatsApp.", body, schema }));
}

// ---------- Catalogue ----------
function catalog(cat) {
  const list = cat ? products.filter((p) => p.category === cat.slug) : products;
  const path = cat ? `/boutique/${cat.slug}` : "/boutique";
  const crumbs = cat ? [["/", "Accueil"], ["/boutique", "Boutique"], [path, cat.name]] : [["/", "Accueil"], ["/boutique", "Boutique"]];
  const familiesHere = Object.entries(colors).filter(([k]) => list.some((p) => p.family === k));
  const body = `
${pageHero("Catalogue", cat ? cat.name : "Tous nos bonnets", cat ? cat.lead : "Bonnets togolais, carrés et haoussa en stock à Dakar. Prix affichés, commande en ligne et livraison en 24–48h.", crumbs)}
<section class="section shop">
  <div class="wrap shop-in">
    <aside class="filters" aria-label="Catégories et filtres" data-filters>
      <div class="filters-head"><h2>Catégories & filtres</h2><button class="icon-btn filters-close" type="button" data-filters-close aria-label="Fermer les filtres">×</button></div>
      <p class="filters-label">Catégories</p>
      <ul class="cat-list">
        <li><a href="/boutique"${!cat ? ' aria-current="page"' : ""}>Tous les bonnets <span>${products.length}</span></a></li>
        ${categories.map((c) => `<li><a href="/boutique/${c.slug}"${cat?.slug === c.slug ? ' aria-current="page"' : ""}>${c.name} <span>${products.filter((p) => p.category === c.slug).length}</span></a></li>`).join("")}
      </ul>
      <p class="filters-label">Couleur</p>
      <div class="chips" data-color-filter>
        ${familiesHere.map(([k, label]) => `<label class="chip"><input type="checkbox" value="${k}"><span><i class="swatch sw-${k}"></i>${label}</span></label>`).join("")}
      </div>
      <p class="filters-label">Prix</p>
      <div class="chips" data-price-filter>
        ${categories.filter((c) => list.some((p) => p.price === c.price)).map((c) => `<label class="chip"><input type="checkbox" value="${c.price}"><span>${formatPrice(c.price)}</span></label>`).join("")}
      </div>
      <div class="filters-box">
        <b>Une commande groupée ?</b>
        <p>Mariage, baptême, association : demandez un prix pour plusieurs bonnets.</p>
        <a class="btn btn-dark btn-block" href="${wa("Bonjour FuyoDati, je souhaite un prix pour plusieurs bonnets (commande groupée).")}" target="_blank" rel="noopener">${icon.wa}Demander un prix</a>
      </div>
    </aside>
    <div class="shop-main">
      <div class="toolbar">
        <div class="toolbar-search">${icon.search}<input type="search" placeholder="Rechercher un modèle, une couleur…" aria-label="Rechercher dans le catalogue" data-q></div>
        <div class="toolbar-row">
          <button class="btn btn-outline filters-open" type="button" data-filters-open>Filtres</button>
          <p class="result-count"><b data-count>${list.length}</b> bonnets</p>
          <label class="sort">Trier par
            <select data-sort>
              <option value="pertinence">Pertinence</option>
              <option value="populaires">Populaires</option>
              <option value="prix-asc">Prix croissant</option>
              <option value="prix-desc">Prix décroissant</option>
              <option value="nom">Nom (A → Z)</option>
            </select>
          </label>
        </div>
      </div>
      <div class="grid grid-shop" data-grid>${list.map(card).join("")}</div>
      <div class="empty" data-empty hidden><h3>Aucun bonnet ne correspond</h3><p>Essayez une autre couleur ou demandez-nous directement le modèle recherché.</p><a class="btn btn-dark" href="${wa("Bonjour FuyoDati, je cherche un bonnet précis.")}" target="_blank" rel="noopener">${icon.wa}Nous demander</a></div>
    </div>
  </div>
</section>`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      crumbSchema(crumbs),
      { "@type": "ItemList", itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/produit/${p.slug}`, name: p.title })) },
    ],
  };
  const title = cat ? `${cat.name} à Dakar – ${formatPrice(cat.price)} | FuyoDati` : "Boutique de bonnets à Dakar | FuyoDati";
  const description = cat ? `${cat.lead} ${list.length} modèles à ${formatPrice(cat.price)}, livraison à Dakar en 24–48h.` : `${products.length} bonnets togolais, carrés et haoussa en stock à Dakar, de 15 000 à 25 000 F CFA. Livraison 24–48h et paiement à la livraison.`;
  write(cat ? `boutique/${cat.slug}/index.html` : "boutique/index.html", layout({ path, page: "shop", title, description, body, schema }));
}

// ---------- Fiche produit ----------
function productPage(p) {
  const cat = categories.find((c) => c.slug === p.category);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const crumbs = [["/", "Accueil"], ["/boutique", "Boutique"], [`/boutique/${cat.slug}`, cat.name], [`/produit/${p.slug}`, p.name]];
  const body = `
<section class="section product">
  <div class="wrap">
    ${breadcrumb(crumbs)}
    <div class="product-in">
      <div class="product-media">
        <div class="zoom" data-zoom><img${fit(p)} src="${p.image}" alt="${esc(`${p.title}, ${p.color}`)}" width="700" height="700" fetchpriority="high"></div>
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        <p class="hint">Survolez la photo pour zoomer</p>
      </div>
      <div class="product-info" data-product-page data-id="${p.id}">
        <p class="eyebrow">${cat.name}</p>
        <h1>${esc(p.title)}</h1>
        <p class="product-ref">Réf. ${p.ref} · <span class="stock">En stock à Dakar</span></p>
        <p class="price price-xl">${formatPrice(p.price)}</p>
        <p class="product-desc">${esc(p.description)}</p>
        <div class="size-pick">
          <div class="size-head"><span>Taille (tour de tête en cm)</span><a href="/blog/mesurer-taille-bonnet">Guide des tailles</a></div>
          <div class="sizes" role="radiogroup" aria-label="Choisir la taille">
            ${site.sizes.map((s) => `<label><input type="radio" name="size" value="${s}"${s === "58" ? " checked" : ""}><span>${s}</span></label>`).join("")}
            <label class="size-unsure"><input type="radio" name="size" value="À confirmer"><span>Je ne sais pas</span></label>
          </div>
        </div>
        <div class="buy-row">
          <div class="qty" data-qty><button type="button" data-qty-minus aria-label="Diminuer la quantité">−</button><input type="number" min="1" max="20" value="1" aria-label="Quantité"><button type="button" data-qty-plus aria-label="Augmenter la quantité">+</button></div>
          <button class="btn btn-gold btn-lg grow" type="button" data-add-detail="${p.id}">${icon.bag}Ajouter au panier</button>
          <button class="icon-btn fav fav-lg" type="button" data-fav="${p.id}" aria-label="Ajouter aux favoris" aria-pressed="false">${icon.heart}</button>
        </div>
        <a class="btn btn-wa btn-lg btn-block" data-wa-direct href="${wa(`Bonjour FuyoDati, je souhaite commander : ${p.title} (réf. ${p.ref}), taille 58. Pouvez-vous confirmer la disponibilité ?`)}" target="_blank" rel="noopener">${icon.wa}Commander directement sur WhatsApp</a>
        <ul class="perks">
          <li>${icon.truck}<span><b>Livraison à Dakar</b>24 à 48h après confirmation</span></li>
          <li>${icon.cash}<span><b>Paiement à la livraison</b>Aucun paiement en ligne</span></li>
          <li>${icon.ruler}<span><b>Taille à confirmer</b>Nous vérifions avec vous avant l’envoi</span></li>
        </ul>
        <details class="spec-table" open>
          <summary>Caractéristiques</summary>
          <dl>
            <div><dt>Collection</dt><dd>${cat.name}</dd></div>
            <div><dt>Couleur</dt><dd>${esc(p.color)}</dd></div>
            <div><dt>Matière & finition</dt><dd>${cat.material}</dd></div>
            <div><dt>Tailles</dt><dd>56, 57, 58, 59, 60</dd></div>
            <div><dt>Entretien</dt><dd>Lavage doux à la main, séchage à l’ombre</dd></div>
            <div><dt>Référence</dt><dd>${p.ref}</dd></div>
          </dl>
        </details>
      </div>
    </div>
  </div>
</section>
${related.length ? `<section class="section section-tint"><div class="wrap"><div class="section-head"><div><p class="eyebrow">Dans la même collection</p><h2>Vous aimerez aussi</h2></div><a class="link-arrow" href="/boutique/${cat.slug}">Voir les ${cat.short.toLowerCase()} ${icon.arrow}</a></div><div class="grid">${related.map(card).join("")}</div></div></section>` : ""}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      crumbSchema(crumbs),
      {
        "@type": "Product",
        name: p.title,
        sku: p.ref,
        image: `${site.url}${p.image}`,
        description: p.description,
        color: p.color,
        category: cat.name,
        brand: { "@type": "Brand", name: "FuyoDati" },
        offers: { "@type": "Offer", url: `${site.url}/produit/${p.slug}`, price: p.price, priceCurrency: "XOF", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", seller: { "@id": `${site.url}/#store` } },
      },
    ],
  };
  write(`produit/${p.slug}/index.html`, layout({ path: `/produit/${p.slug}`, page: "product", image: p.image, title: `${p.title} – ${formatPrice(p.price)} | FuyoDati Dakar`, description: `${p.title}, ${p.color.toLowerCase()} : ${formatPrice(p.price)}. Tailles 56 à 60, livraison à Dakar en 24–48h et paiement à la livraison.`, body, schema }));
}

// ---------- Panier & favoris ----------
function cartPage() {
  const body = `
${pageHero("Commande", "Mon panier", "Vérifiez vos modèles et vos tailles, puis envoyez la commande sur WhatsApp. Nous confirmons avant toute livraison.", [["/", "Accueil"], ["/panier", "Panier"]])}
<section class="section">
  <div class="wrap cart-in">
    <div class="cart-list" data-cart-list><p class="muted">Chargement du panier…</p></div>
    <aside class="summary" data-summary hidden>
      <h2>Récapitulatif</h2>
      <dl><div><dt>Articles</dt><dd data-sum-items>0</dd></div><div><dt>Sous-total</dt><dd data-sum-total>0 F CFA</dd></div><div><dt>Livraison Dakar</dt><dd>Confirmée sur WhatsApp</dd></div></dl>
      <p class="summary-total"><span>Total estimé</span><b data-sum-total-2>0 F CFA</b></p>
      <form class="checkout" data-checkout>
        <label>Votre nom<input name="nom" autocomplete="name" required></label>
        <label>Quartier / adresse à Dakar<input name="adresse" autocomplete="street-address" required></label>
        <label>Remarque (facultatif)<textarea name="note" rows="2" placeholder="Créneau, couleur alternative…"></textarea></label>
        <button class="btn btn-wa btn-lg btn-block" type="submit">${icon.wa}Envoyer ma commande sur WhatsApp</button>
      </form>
      <p class="muted small">Paiement à la livraison. Aucune donnée n’est enregistrée sur ce site : votre commande part directement dans WhatsApp.</p>
    </aside>
  </div>
</section>`;
  write("panier/index.html", layout({ path: "/panier", page: "cart", noindex: true, title: "Mon panier | FuyoDati", description: "Votre panier de bonnets FuyoDati.", body }));
}

function favPage() {
  const body = `
${pageHero("Sélection", "Mes favoris", "Les bonnets que vous avez gardés de côté. Ajoutez-les au panier quand vous êtes prêt.", [["/", "Accueil"], ["/favoris", "Favoris"]])}
<section class="section"><div class="wrap"><div class="grid" data-fav-grid>${products.map(card).join("")}</div><div class="empty" data-fav-empty hidden><h3>Aucun favori pour l’instant</h3><p>Touchez le cœur d’un bonnet pour le retrouver ici.</p><a class="btn btn-dark" href="/boutique">Parcourir la boutique</a></div></div></section>`;
  write("favoris/index.html", layout({ path: "/favoris", page: "favs", noindex: true, title: "Mes favoris | FuyoDati", description: "Vos bonnets favoris FuyoDati.", body }));
}

// ---------- Lavage ----------
function washPage() {
  const msg = wa("Bonjour FuyoDati, je souhaite faire laver mon bonnet haoussa à 2 000 F CFA. Comment vous le déposer ?");
  const body = `
${pageHero("Service à Dakar", "Lavage de bonnet haoussa", "Un nettoyage à la main qui respecte la forme, les couleurs et les broderies de votre bonnet, pour 2 000 F CFA l’unité.", [["/", "Accueil"], ["/lavage-bonnet-haoussa-dakar", "Lavage"]])}
<section class="section">
  <div class="wrap split">
    <div class="split-media"><img src="/assets/lavage-bonnet-haoussa-dakar.jpg" alt="Bonnets haoussa lavés par FuyoDati à Dakar" loading="lazy"></div>
    <div>
      <p class="price-line"><b>${formatPrice(site.washPrice)}</b> par bonnet</p>
      <h2>Ce que comprend le lavage</h2>
      <ul class="checks"><li>Dépoussiérage à la brosse souple</li><li>Lavage court à la main, eau fraîche et savon doux</li><li>Séchage à plat et à l’ombre</li><li>Remise en forme du bonnet</li><li>Prise en charge sur demande à Dakar</li></ul>
      <a class="btn btn-wa btn-lg" href="${msg}" target="_blank" rel="noopener">${icon.wa}Réserver un lavage</a>
    </div>
  </div>
</section>
<section class="section section-dark">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow on-dark">Comment ça marche</p><h2>Trois étapes, sans vous déplacer</h2></div></div>
    <ol class="steps">
      <li><span>01</span><h3>Réservez</h3><p>Écrivez-nous sur WhatsApp en indiquant le nombre de bonnets et votre quartier.</p></li>
      <li><span>02</span><h3>Confiez-le</h3><p>Nous organisons la prise en charge de votre bonnet haoussa à Dakar.</p></li>
      <li><span>03</span><h3>Récupérez-le</h3><p>Votre bonnet vous revient propre, sec et remis en forme.</p></li>
    </ol>
  </div>
</section>
<section class="section"><div class="wrap narrow"><h2>Vous préférez le laver vous-même ?</h2><p>Suivez notre méthode pas à pas pour un lavage sans risque.</p><a class="link-arrow" href="/blog/laver-bonnet-haoussa-dakar">Lire le guide d’entretien ${icon.arrow}</a></div></section>`;
  const schema = { "@context": "https://schema.org", "@type": "Service", name: "Lavage de bonnet haoussa à Dakar", provider: { "@id": `${site.url}/#store` }, areaServed: { "@type": "City", name: "Dakar" }, offers: { "@type": "Offer", price: site.washPrice, priceCurrency: "XOF" } };
  write("lavage-bonnet-haoussa-dakar/index.html", layout({ path: "/lavage-bonnet-haoussa-dakar", page: "wash", title: "Lavage de bonnet haoussa à Dakar – 2 000 F CFA | FuyoDati", description: "Lavage soigné de bonnet haoussa à Dakar : à la main, séchage à l’ombre, remise en forme. 2 000 F CFA par bonnet, réservation sur WhatsApp.", image: "/assets/lavage-bonnet-haoussa-dakar.jpg", body, schema }));
}

// ---------- Blog ----------
function postCard(post) {
  return `<a class="post" href="/blog/${post.slug}"><img src="${post.image}" alt="" loading="lazy"><div><span class="post-tag">${post.eyebrow} · ${post.readTime}</span><h3>${post.title}</h3><p>${post.description}</p><span class="link-arrow">Lire l’article ${icon.arrow}</span></div></a>`;
}

function blogIndex() {
  const body = `
${pageHero("Le guide FuyoDati", "Conseils & entretien", "Bien choisir, mesurer et entretenir votre bonnet africain.", [["/", "Accueil"], ["/blog", "Conseils"]])}
<section class="section"><div class="wrap"><div class="posts">${posts.map(postCard).join("")}</div></div></section>`;
  write("blog/index.html", layout({ path: "/blog", page: "blog", title: "Conseils bonnets : tailles, entretien, style | FuyoDati", description: "Guides FuyoDati pour choisir, mesurer et entretenir votre bonnet togolais, carré ou haoussa à Dakar.", body }));
}

function blogPost(post) {
  const crumbs = [["/", "Accueil"], ["/blog", "Conseils"], [`/blog/${post.slug}`, post.eyebrow]];
  const suggestions = products.filter((p) => p.popular).slice(0, 4);
  const body = `
<article class="section article">
  <div class="wrap narrow">
    ${breadcrumb(crumbs)}
    <p class="eyebrow">${post.eyebrow} · ${post.readTime} de lecture</p>
    <h1>${post.title}</h1>
    <p class="muted">Publié le ${dateFr(post.date)}</p>
    <img class="article-img" src="${post.image}" alt="${esc(post.imageAlt)}">
    <p class="lead">${post.intro}</p>
    ${post.sections.map((s) => `<h2>${s.title}</h2>${s.paragraphs.map((t) => `<p>${t}</p>`).join("")}${s.bullets ? `<ul>${s.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>` : ""}`).join("")}
    <div class="article-cta"><div><b>Besoin d’un conseil personnalisé ?</b><p>Envoyez-nous votre question ou votre mesure, nous répondons rapidement.</p></div><a class="btn btn-wa" href="${wa(`Bonjour FuyoDati, j’ai lu votre article « ${post.title} » et j’ai une question.`)}" target="_blank" rel="noopener">${icon.wa}Écrire sur WhatsApp</a></div>
  </div>
</article>
<section class="section section-tint"><div class="wrap"><div class="section-head"><div><p class="eyebrow">À découvrir</p><h2>Nos bonnets les plus demandés</h2></div><a class="link-arrow" href="/boutique">Voir la boutique ${icon.arrow}</a></div><div class="grid">${suggestions.map(card).join("")}</div></div></section>`;
  const schema = { "@context": "https://schema.org", "@graph": [crumbSchema(crumbs), { "@type": "BlogPosting", headline: post.title, description: post.description, image: `${site.url}${post.image}`, datePublished: post.date, author: { "@type": "Organization", name: "FuyoDati" }, publisher: { "@id": `${site.url}/#store` }, mainEntityOfPage: `${site.url}/blog/${post.slug}` }] };
  write(`blog/${post.slug}/index.html`, layout({ path: `/blog/${post.slug}`, page: "post", image: post.image, title: `${post.title} | FuyoDati`, description: post.description, body, schema }));
}

// ---------- Contact & 404 ----------
function contactPage() {
  const body = `
${pageHero("Contact", "Parlons de votre bonnet", "Conseil taille, disponibilité, commande groupée ou lavage : nous répondons rapidement sur WhatsApp.", [["/", "Accueil"], ["/contact", "Contact"]])}
<section class="section">
  <div class="wrap contact-grid">
    <a class="contact-card" href="${wa("Bonjour FuyoDati, j’ai une question.")}" target="_blank" rel="noopener">${icon.wa}<h2>WhatsApp</h2><p>Le plus rapide pour commander et demander conseil.</p><b>${site.phoneDisplay}</b></a>
    <a class="contact-card" href="tel:${site.phone}">${icon.phone}<h2>Téléphone</h2><p>Appelez-nous pour toute question sur une commande.</p><b>${site.phoneDisplay}</b></a>
    <div class="contact-card">${icon.truck}<h2>Livraison</h2><p>Partout à Dakar en 24 à 48 heures, paiement à la livraison.</p><b>Dakar, Sénégal</b></div>
  </div>
</section>`;
  write("contact/index.html", layout({ path: "/contact", page: "contact", title: "Contact FuyoDati – Bonnets à Dakar", description: "Contactez FuyoDati sur WhatsApp ou par téléphone au +221 75 906 70 55 pour commander un bonnet ou réserver un lavage à Dakar.", body }));
}

function notFound() {
  const body = `<section class="section"><div class="wrap narrow center"><p class="eyebrow">Erreur 404</p><h1>Cette page n’existe pas</h1><p>Le lien est peut-être ancien. Retrouvez tous nos bonnets dans la boutique.</p><div class="row-btns center"><a class="btn btn-gold" href="/boutique">Voir la boutique</a><a class="btn btn-outline" href="/">Accueil</a></div></div></section>`;
  write("404.html", layout({ path: "/404", page: "404", noindex: true, title: "Page introuvable | FuyoDati", description: "Page introuvable.", body }));
}

function seoFiles() {
  const urls = ["/", "/boutique", ...categories.map((c) => `/boutique/${c.slug}`), ...products.map((p) => `/produit/${p.slug}`), "/lavage-bonnet-haoussa-dakar", "/blog", ...posts.map((p) => `/blog/${p.slug}`), "/contact"];
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
  write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /panier\nDisallow: /favoris\n\nSitemap: ${site.url}/sitemap.xml\n`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync("public", OUT, { recursive: true });
home();
catalog();
categories.forEach(catalog);
products.forEach(productPage);
cartPage();
favPage();
washPage();
blogIndex();
posts.forEach(blogPost);
contactPage();
notFound();
seoFiles();
console.log(`Site généré dans ${OUT}/ : ${products.length} produits, ${posts.length} articles.`);
