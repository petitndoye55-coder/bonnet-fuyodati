// Catalogue FuyoDati : source unique des produits, catégories et articles.

export const site = {
  name: "FuyoDati",
  tagline: "La marque panafricaine",
  url: "https://bonnet.fuyodati.com",
  phone: "+221759067055",
  phoneDisplay: "+221 75 906 70 55",
  whatsapp: "221759067055",
  city: "Dakar",
  hours: "Commande & conseil sur WhatsApp",
  groupUrl: "https://fuyodati.com",
  googleAnalyticsId: "G-BKVJBJ4YRV",
  metaPixelId: "2191447368459614",
  googleVerification: "0iXPpU4GIcxr89vG_ZeCCA1X5wmCd44fW2hJ9iG1Lno",
  sizes: ["56", "57", "58", "59", "60"],
  washPrice: 2000,
};

export const categories = [
  {
    slug: "togolais",
    name: "Bonnets togolais",
    short: "Togolais",
    price: 15000,
    lead: "La collection phare : motifs tissés, broderies et couleurs franches, pour la cérémonie comme pour le quotidien.",
    material: "Tissage brodé, bandeau intérieur confortable",
  },
  {
    slug: "carres",
    name: "Bonnets carrés",
    short: "Carrés",
    price: 20000,
    lead: "Une silhouette nette et structurée, en quatre couleurs sobres faciles à associer.",
    material: "Forme carrée structurée, finition lisse",
  },
  {
    slug: "haoussa",
    name: "Bonnets haoussa",
    short: "Haoussa",
    price: 25000,
    lead: "Des pièces graphiques sélectionnées au Nigeria, aux motifs riches et aux finitions précises.",
    material: "Broderie haoussa dense, motifs géométriques",
  },
];

export const colors = {
  noir: "Noir",
  gris: "Gris",
  bleu: "Bleu",
  brun: "Brun & sable",
  ivoire: "Blanc & ivoire",
  jaune: "Jaune",
  vert: "Vert",
  violet: "Violet",
  rouge: "Bordeaux",
  rose: "Rose",
};

// [id, nom, couleur détaillée, famille de couleur, image, badge]
const raw = {
  togolais: [
    [1, "Noir solaire", "Noir & or", "noir", "togolais-01.jpeg", "Nouveau"],
    [2, "Violet royal", "Violet & argent", "violet", "togolais-02.jpeg", "Coup de cœur"],
    [3, "Gris or", "Gris & doré", "gris", "togolais-03.jpeg"],
    [4, "Gris signature", "Gris clair", "gris", "togolais-04.jpeg"],
    [5, "Chocolat tissé", "Brun profond", "brun", "togolais-05.jpeg"],
    [6, "Jaune soleil", "Jaune éclat", "jaune", "togolais-06.jpeg", "Éclat"],
    [7, "Vert lagon", "Vert turquoise", "vert", "togolais-07.jpeg"],
    [8, "Ivoire doré", "Ivoire & or", "ivoire", "togolais-08.jpeg"],
    [9, "Terre géométrique", "Brun & sable", "brun", "togolais-09.jpeg"],
    [10, "Gris zébré", "Gris & noir", "gris", "togolais-10.jpeg"],
    [11, "Bleu nuit", "Bleu profond", "bleu", "togolais-11.jpeg"],
    [12, "Sable tissé", "Sable & brun", "brun", "togolais-12.jpeg"],
    [13, "Marine graphique", "Marine & blanc", "bleu", "togolais-13.jpeg"],
  ],
  carres: [
    [201, "Carré noir", "Noir profond", "noir", "bonnet-carre-noir.jpg", "Nouveau"],
    [202, "Carré blanc", "Blanc ivoire", "ivoire", "bonnet-carre-blanc.jpg", "Nouveau"],
    [203, "Carré bleu royal", "Bleu royal", "bleu", "bonnet-carre-bleu.jpg", "Nouveau"],
    [204, "Carré bordeaux", "Bordeaux profond", "rouge", "bonnet-carre-bordeaux.jpg", "Nouveau"],
  ],
  haoussa: [
    [101, "Émeraude tissée", "Vert, bleu & doré", "vert", "bonnet-01-white.jpg", "Pièce rare"],
    [102, "Azur graphique", "Bleu géométrique", "bleu", "bonnet-02-white.jpg"],
    [103, "Ivoire solaire", "Ivoire & vert", "ivoire", "bonnet-03-white.jpg"],
    [104, "Sable rosé", "Rose sable", "rose", "bonnet-04-white.jpg"],
  ],
};

const slugify = (text) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const refPrefix = { togolais: "TG", carres: "CR", haoussa: "HA" };
const singular = { togolais: "Bonnet togolais", carres: "Bonnet carré", haoussa: "Bonnet haoussa" };

export const products = Object.entries(raw).flatMap(([cat, rows]) => {
  const category = categories.find((c) => c.slug === cat);
  return rows.map(([id, name, color, family, image, badge], index) => {
    const title = cat === "carres" ? `Bonnet ${name.toLowerCase()}` : `${singular[cat]} ${name}`;
    return {
      id,
      ref: `FD-${refPrefix[cat]}-${String(index + 1).padStart(2, "0")}`,
      slug: slugify(title),
      name,
      title,
      color,
      family,
      category: cat,
      categoryName: category.name,
      price: category.price,
      image: `/assets/${image}`,
      badge,
      popular: [1, 2, 6, 201, 101, 11, 203, 102].includes(id),
      description: `${title} (${color.toLowerCase()}), sélectionné par FuyoDati à Dakar. ${category.lead} Disponible en tailles 56 à 60, livré à Dakar sous 24 à 48 heures après confirmation sur WhatsApp.`,
      material: category.material,
    };
  });
});

export const formatPrice = (amount) =>
  `${new Intl.NumberFormat("fr-FR").format(amount).replace(/ | /g, " ")} F CFA`;

export const posts = [
  {
    slug: "laver-bonnet-haoussa-dakar",
    title: "Comment laver un bonnet haoussa à Dakar sans l’abîmer",
    description: "Méthode douce pour nettoyer, sécher et conserver la forme d’un bonnet haoussa à Dakar malgré la chaleur, la poussière et l’humidité.",
    eyebrow: "Entretien",
    date: "2026-08-30",
    readTime: "5 min",
    image: "/assets/lavage-bonnet-haoussa-dakar.jpg",
    imageAlt: "Service de lavage de bonnets haoussa à Dakar",
    intro: "Un bonnet haoussa possède souvent une structure précise et des broderies qui méritent un entretien délicat. À Dakar, la transpiration, la poussière et l’air marin peuvent marquer le tissu : un nettoyage doux aide à préserver les couleurs et la tenue du bonnet.",
    sections: [
      { title: "Avant le lavage : identifier la matière", paragraphs: ["Commencez toujours par vérifier l’étiquette ou demander au vendeur la composition du bonnet. La laine, le coton et les fibres mélangées ne réagissent pas de la même manière. En cas de doute, privilégiez un nettoyage localisé et testez l’eau sur une zone peu visible."], bullets: ["Retirez la poussière avec une brosse très souple.", "Testez la tenue des couleurs avec un linge blanc humide.", "Évitez l’eau de Javel, les détachants agressifs et l’eau chaude."] },
      { title: "La méthode douce recommandée", paragraphs: ["Remplissez une bassine d’eau fraîche ou légèrement tiède et ajoutez une petite quantité de savon doux. Nettoyez le bonnet à la main sans le tordre, en insistant délicatement sur le bandeau intérieur. Un rinçage rapide limite la déformation et la migration des couleurs.", "Pour une petite tache, tamponnez au lieu de frotter. Cette précaution protège les fils décoratifs et les broderies du bonnet haoussa."], bullets: ["Lavage court à la main.", "Pression légère avec une serviette pour retirer l’excès d’eau.", "Aucun essorage mécanique."] },
      { title: "Bien sécher son bonnet sous le climat de Dakar", paragraphs: ["Redonnez immédiatement sa forme au bonnet, puis laissez-le sécher à plat dans un endroit ventilé. Le soleil direct de Dakar peut ternir certaines couleurs ; choisissez donc l’ombre et évitez le sèche-linge. Rangez ensuite le bonnet au sec, sans poser d’objet lourd dessus.", "Pas le temps ? Confiez-le à notre service de lavage à 2 000 F CFA."] },
    ],
  },
  {
    slug: "mesurer-taille-bonnet",
    title: "Comment prendre ses mesures pour choisir la taille de son bonnet",
    description: "Mesurez correctement votre tour de tête et choisissez entre les tailles 56, 57, 58, 59 et 60 pour commander un bonnet à Dakar.",
    eyebrow: "Guide des tailles",
    date: "2026-08-30",
    readTime: "4 min",
    image: "/assets/comment-mesurer-taille-bonnet.jpg",
    imageAlt: "Homme mesurant son tour de tête avec un mètre ruban pour choisir la taille d’un bonnet",
    intro: "Une bonne mesure évite un bonnet trop serré, qui laisse une marque sur le front, ou trop large, qui bouge pendant la journée. Il suffit d’un mètre ruban souple et de moins d’une minute pour trouver votre taille.",
    sections: [
      { title: "Mesurer le tour de tête en trois étapes", paragraphs: ["Placez le mètre ruban au milieu du front, légèrement au-dessus des sourcils. Faites-le passer au-dessus des oreilles puis autour de la partie la plus large de l’arrière du crâne. Gardez le ruban horizontal, ajusté mais sans le serrer."], bullets: ["Mesurez deux fois pour confirmer le résultat.", "Notez la valeur en centimètres.", "Si vous utilisez une ficelle, mesurez ensuite sa longueur avec une règle."] },
      { title: "Transformer la mesure en taille de bonnet", paragraphs: ["Chez FuyoDati, les tailles 56 à 60 correspondent au tour de tête en centimètres. Une mesure de 58 cm indique donc généralement une taille 58. Si votre résultat se situe entre deux tailles, choisissez la taille supérieure pour plus de confort."], bullets: ["55,5 à 56 cm : taille 56.", "56,5 à 57 cm : taille 57.", "57,5 à 58 cm : taille 58.", "58,5 à 59 cm : taille 59.", "59,5 à 60 cm : taille 60."] },
      { title: "Tenir compte de la forme et de la coiffure", paragraphs: ["La coupe d’un bonnet togolais, carré ou haoussa peut influencer la sensation de maintien. Mesurez votre tête avec la coiffure que vous porterez le jour de la cérémonie. En cas d’hésitation, envoyez votre mesure sur WhatsApp avant de commander."] },
    ],
  },
  {
    slug: "choisir-bonnet-ceremonie-dakar",
    title: "Quel bonnet choisir pour une cérémonie à Dakar ?",
    description: "Guide pour choisir un bonnet togolais, carré ou haoussa à Dakar selon votre tenue, l’occasion, la couleur et votre style.",
    eyebrow: "Style",
    date: "2026-08-30",
    readTime: "6 min",
    image: "/assets/bonnet-mariage-ceremonie-dakar.jpg",
    imageAlt: "Homme en grand boubou blanc portant un bonnet haoussa pour un mariage à Dakar",
    intro: "Mariage, baptême, Korité, Tabaski, Gamou ou réception : le bonnet termine la silhouette et fait le lien entre le boubou, les chaussures et les accessoires. Le bon choix dépend d’abord du niveau de formalité et de l’équilibre des couleurs.",
    sections: [
      { title: "Bonnet togolais : une élégance facile à associer", paragraphs: ["Le bonnet togolais convient aussi bien à une cérémonie qu’à une tenue habillée du quotidien. Un modèle noir, gris ou bleu nuit accompagne facilement un grand boubou riche en détails. Les tons or, ivoire ou jaune apportent davantage de lumière aux photos."] },
      { title: "Bonnet haoussa : pour une présence plus graphique", paragraphs: ["Le bonnet haoussa se distingue par ses motifs, ses contrastes et ses broderies. Il fonctionne particulièrement bien avec une tenue unie ou composée de deux couleurs principales. Pour éviter de surcharger l’ensemble, reprenez une couleur du bonnet dans le boubou ou les chaussures."], bullets: ["Tenue très brodée : bonnet sobre ou ton sur ton.", "Tenue unie : bonnet haoussa graphique ou couleur contrastante.", "Cérémonie en journée : ivoire, sable, bleu ou vert lumineux.", "Soirée : noir, bordeaux, bleu nuit ou doré."] },
      { title: "Bonnet carré : une silhouette nette et contemporaine", paragraphs: ["Le bonnet carré crée une ligne structurée qui s’accorde bien avec les coupes modernes. Noir pour la polyvalence, blanc ivoire pour les célébrations, bleu royal pour affirmer la couleur ou bordeaux pour une allure profonde."] },
      { title: "Les trois vérifications avant de commander", paragraphs: ["Vérifiez votre tour de tête, observez la couleur de votre tenue à la lumière du jour et confirmez la disponibilité du modèle. FuyoDati vous conseille sur WhatsApp et livre à Dakar sous 24 à 48 heures après confirmation."] },
    ],
  },
];

export const faq = [
  ["Quel est le prix d’un bonnet chez FuyoDati ?", "Les bonnets togolais coûtent 15 000 F CFA, les bonnets carrés 20 000 F CFA et les bonnets haoussa 25 000 F CFA, sous réserve de disponibilité."],
  ["Quelles tailles sont disponibles ?", "Les tailles 56, 57, 58, 59 et 60 (tour de tête en cm). Si vous hésitez, suivez notre guide des tailles ou demandez conseil sur WhatsApp."],
  ["Comment se passe la commande ?", "Ajoutez vos modèles au panier, choisissez la taille puis envoyez la commande sur WhatsApp. Nous confirmons la disponibilité, le prix total et l’heure de livraison."],
  ["Livrez-vous partout à Dakar ?", "Oui, la livraison est assurée dans tout Dakar sous 24 à 48 heures après confirmation. Pour les régions, contactez-nous sur WhatsApp."],
  ["Comment payer ?", "Le paiement se fait à la livraison, une fois le bonnet entre vos mains."],
  ["Proposez-vous le lavage de bonnet haoussa ?", "Oui, nous lavons votre bonnet haoussa à la main pour 2 000 F CFA l’unité, en préservant sa forme, ses couleurs et ses broderies."],
];
