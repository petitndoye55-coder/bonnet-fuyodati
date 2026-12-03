# Boutique FuyoDati — bonnet.fuyodati.com

Boutique en ligne de bonnets togolais, carrés et haoussa à Dakar, avec panier et commande sur WhatsApp.

## Structure

- `src/data.mjs` : produits, prix, catégories, articles et FAQ. **C'est le seul fichier à modifier pour changer le catalogue.**
- `src/build.mjs` : génère toutes les pages HTML dans `dist/`.
- `public/` : feuille de style, script du panier, images (`public/assets/`).

## Commandes

```bash
npm install
npm run build    # génère dist/
npm run deploy   # génère puis publie sur Cloudflare (Worker bonnet-fuyodati)
```

Ajouter un bonnet : déposer la photo dans `public/assets/`, ajouter une ligne dans `src/data.mjs`, puis `npm run deploy`.
