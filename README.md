# Poteaux de la forêt de Compiègne

Site web statique qui recense les poteaux de la forêt de Compiègne : une carte, une liste
avec recherche et filtre par type, et une fiche détail pour chaque poteau.

Le projet est **prêt à recevoir les données** : `data/poteaux.json` est vide pour l'instant.

## Lancer le site

Le site charge un fichier JSON : il faut le servir en HTTP (un double-clic sur `index.html` ne suffit pas).
Seul [Node.js](https://nodejs.org) (version 18 ou plus, npm inclus) est nécessaire.

```bash
npm start
# puis ouvrir http://localhost:8080
```

Pour changer de port : `node scripts/serve.mjs 3000`. Arrêt du serveur : `Ctrl+C`.

Aucune installation de dépendances (pas de `npm install`) : le petit serveur est dans `scripts/serve.mjs`,
Leaflet (la carte) est chargé depuis un CDN et le fond de carte vient d'OpenStreetMap.

## Ajouter des poteaux

1. Ouvrir `data/poteaux.json` et ajouter un objet dans le tableau :

```json
[
  {
    "id": "carrefour-exemple-01",
    "nom": "Carrefour d'exemple",
    "type": "carrefour",
    "latitude": 49.3512,
    "longitude": 2.9034,
    "secteur": "Nord de la forêt",
    "description": "Poteau en bois, flèches vers trois directions.",
    "etat": "bon",
    "date_releve": "2026-12-10",
    "photo": "data/photos/carrefour-exemple-01.jpg",
    "source": "Relevé personnel"
  }
]
```

2. Vérifier le fichier : `npm run validate`
3. Recharger la page.

Seuls `id` et `type` sont obligatoires. Un poteau sans coordonnées apparaît dans la liste mais pas sur la carte
(pratique pour inventorier d'abord, géolocaliser ensuite).

| Champ | Rôle |
|---|---|
| `id` | Identifiant unique, sans espace ni accent |
| `nom` | Nom affiché (sinon l'identifiant) |
| `type` | Clé d'un type de `js/config.js` |
| `latitude`, `longitude` | Degrés décimaux, ensemble |
| `secteur`, `description`, `etat` | Informations libres |
| `date_releve` | `AAAA-MM-JJ` |
| `photo`, `photo_alt` | Image dans `data/photos/` (ou lien https) et son texte alternatif |
| `source` | Origine de l'information (texte ou lien) |

Les types (`carrefour`, `indicateur`, `balisage`, `limite`, `autre`) sont **des propositions** :
modifiez-les dans `js/config.js` selon ce que vous recensez.

## Architecture

Voir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
