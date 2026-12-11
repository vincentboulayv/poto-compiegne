# Poteaux de la forêt de Compiègne

Site web statique qui recense les poteaux de la forêt de Compiègne :

- une **page d'accueil** qui présente le projet, avec un carrousel de poteaux tirés au hasard ;
- une **carte** de tous les poteaux, avec recherche ;
- une **page par poteau** : informations, photos pour l'identifier, emplacement sur une carte.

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

## Les pages

| Page | Adresse | Rôle |
|---|---|---|
| Accueil | `index.html` | Présentation du projet, accès à la carte, carrousel |
| Carte | `carte.html` | Tous les poteaux sur une carte, recherche, aperçu |
| Poteau | `poteau.html?id=<identifiant>` | Fiche complète d'un poteau |

Pour modifier le texte de présentation, éditez directement `index.html`.

## Ajouter des poteaux

1. Ouvrir `data/poteaux.json` et ajouter un objet dans le tableau :

```json
[
  {
    "id": "carrefour-exemple-01",
    "nom": "Carrefour d'exemple",
    "latitude": 49.3512,
    "longitude": 2.9034,
    "secteur": "Nord de la forêt",
    "description": "Poteau en bois, flèches vers trois directions.",
    "etat": "bon",
    "date_releve": "2026-12-10",
    "images": [
      {
        "src": "data/photos/carrefour-exemple-01-1.jpg",
        "alt": "Poteau vu de face, flèches vers trois directions",
        "legende": "Vue de face"
      },
      {
        "src": "data/photos/carrefour-exemple-01-2.jpg",
        "alt": "Gros plan sur l'inscription"
      }
    ],
    "source": "Relevé personnel"
  }
]
```

2. Déposer les photos dans `data/photos/`.
3. Vérifier le fichier : `npm run validate`
4. Recharger la page.

Seul `id` est obligatoire. Un poteau sans coordonnées apparaît dans la liste mais pas sur la carte
(pratique pour inventorier d'abord, géolocaliser ensuite). Il n'y a qu'un seul type de poteau : aucun champ `type`.

| Champ | Rôle |
|---|---|
| `id` | Identifiant unique, sans espace ni accent (il sert d'adresse à la page du poteau) |
| `nom` | Nom affiché (sinon l'identifiant) |
| `latitude`, `longitude` | Degrés décimaux, ensemble |
| `secteur`, `description`, `etat` | Informations libres |
| `date_releve` | `AAAA-MM-JJ` |
| `images` | Liste de photos `{ "src", "alt", "legende" }`. La première sert de vignette |
| `source` | Origine de l'information (texte ou lien) |

Pour chaque image, `src` est obligatoire ; `alt` (description) est fortement conseillé pour l'accessibilité ;
`legende` est facultative.

## Accents et encodage

Tous les fichiers (surtout `data/poteaux.json`) doivent être enregistrés en **UTF-8**. Le fichier `.editorconfig`
le demande aux éditeurs compatibles. Si le JSON est enregistré en « ANSI » (Windows-1252), le site affiche quand même
les accents correctement, mais `npm run validate` signale le problème : réenregistrez alors le fichier en UTF-8
(VS Code : barre d'état en bas > encodage > « Enregistrer avec l'encodage » > UTF-8).

## Architecture

Voir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
