# Architecture

## Principe

Un site **100 % statique** (HTML + CSS + JavaScript, sans framework ni étape de build) qui lit un seul fichier
de données, `data/poteaux.json`. Ajouter un poteau = ajouter un objet JSON. Il n'y a ni serveur applicatif,
ni base de données : le site s'héberge n'importe où (GitHub Pages, Netlify, un simple hébergement web…).

Le site compte **trois pages**. La page d'un poteau est un modèle unique (`poteau.html`) qui se remplit
selon l'adresse (`?id=…`) : pas besoin de créer un fichier par poteau.

## Arborescence

```
poto-compiegne/
├── index.html            Page d'accueil : présentation, carrousel
├── carte.html            Page carte : liste, recherche, carte, aperçu
├── poteau.html           Page d'un poteau (modèle rempli par js/pages/poteau.js)
├── css/
│   └── style.css         Tout le style, découpé en sections numérotées
├── js/
│   ├── config.js         Réglages : fichier de données, carte, états, carrousel
│   ├── data.js           Chargement du JSON, recherche, tirage au hasard (pas de DOM)
│   ├── routes.js         Adresses des pages (poteauUrl, carteUrl…)
│   ├── dom.js            Création d'éléments HTML en sécurité (h, setChildren)
│   ├── pages/            Un fichier par page : le « chef d'orchestre »
│   │   ├── accueil.js
│   │   ├── carte.js
│   │   └── poteau.js
│   └── components/       Éléments réutilisables
│       ├── layout.js     En-tête et pied de page communs
│       ├── card.js       Carte cliquable d'un poteau
│       ├── carousel.js   Carrousel (défilement, pause, tirage)
│       ├── gallery.js    Galerie d'images + agrandissement
│       ├── map.js        Cartes Leaflet (grande carte, mini-carte)
│       ├── list.js       Liste latérale de la page carte
│       └── apercu.js     Aperçu d'un poteau sur la carte
├── data/
│   ├── poteaux.json      ★ LES DONNÉES — à compléter (vide pour l'instant)
│   ├── schema.json       Description des champs (documentation + aide à la saisie)
│   └── photos/           Photos des poteaux
├── scripts/
│   ├── serve.mjs         Serveur local sans dépendance (npm start), Node seul
│   └── validate.mjs      Vérifie poteaux.json (doublons, champs, images, coordonnées…)
├── docs/
│   └── ARCHITECTURE.md   Ce document
├── .gitignore            Fichiers à ne pas versionner
├── package.json          Raccourcis : npm start, npm run validate
└── README.md             Prise en main
```

## Qui fait quoi

Trois niveaux, chacun ne dépend que du niveau du dessous :

| Niveau | Fichiers | Rôle |
|---|---|---|
| **Pages** | `js/pages/*.js` | Une par page HTML. Chargent les données, assemblent les composants, gèrent l'état de la page |
| **Composants** | `js/components/*.js` | Éléments d'interface réutilisables, sans connaissance de la page qui les utilise |
| **Socle** | `config.js`, `data.js`, `routes.js`, `dom.js` | Réglages, données, adresses, outils DOM |

Règles simples :

- les **composants ne se connaissent pas entre eux** (sauf `card.js` qui s'appuie sur le socle) : modifier le carrousel
  ou la galerie n'affecte pas le reste ;
- les **adresses des pages** ne sont écrites qu'à un endroit, `routes.js` ;
- le **texte venant des données** est toujours inséré comme texte (`h()`, `setChildren()`), jamais comme HTML.
  Pour un champ facultatif, écrire `poteau.secteur && h('p', {}, poteau.secteur)` et utiliser `setChildren(parent, …)`
  plutôt que `parent.replaceChildren(…)`, qui afficherait « undefined ».

## Flux de données

```
                     data/poteaux.json
                            │ fetch
                            ▼
                         data.js
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
  pages/accueil.js    pages/carte.js      pages/poteau.js
        │                   │                   │
   card + carousel     map + list + apercu   gallery + map (mini)
        │                   │                   │
        └──── lien ──▶ poteau.html?id=… ◀──────┘
                            ▲
   carte.html#/poteau/<id> ─┘ (« Voir sur la carte » depuis la page d'un poteau)
```

Navigation entre pages :

- **accueil → poteau** : clic sur une carte du carrousel ;
- **carte → poteau** : clic sur un marqueur ou un élément de la liste, puis « Ouvrir la page du poteau » ;
- **poteau → carte** : bouton « Voir sur la carte », qui ouvre `carte.html#/poteau/<id>` (la carte se centre
  sur le poteau et ouvre son aperçu).

Sur la page carte, le poteau ouvert est reflété dans l'adresse (`#/poteau/<id>`) : on peut partager un lien direct
et le bouton « précédent » du navigateur ferme ou rouvre l'aperçu.

## Modèle de données

Un poteau est un objet JSON. Seul `id` est obligatoire ; le détail des champs est dans `data/schema.json` et
dans le README. Choix délibérés :

- **Un seul type de poteau** : aucun champ `type`, ni filtre par type.
- **Coordonnées facultatives** : on peut recenser un poteau avant de le géolocaliser ; il apparaît dans la liste
  et a sa page, mais n'a pas de marqueur sur la carte.
- **Images en liste** : `images: [{ src, alt, legende }]`. La première sert de vignette (accueil, aperçu de la carte) ;
  toutes apparaissent dans la galerie de la page du poteau.
- **`id` sans accent ni espace** : il sert d'adresse à la page du poteau.

## Page d'accueil : le carrousel

À chaque chargement, `accueil.js` tire au hasard `CONFIG.accueil.carrousel.nombre` poteaux (sans doublon) et
les affiche dans `carousel.js`. Le bouton « Voir d'autres poteaux » refait un tirage.

Le carrousel défile automatiquement (`defilementMs`, `0` pour désactiver) avec un bouton pause. Il s'arrête
au survol et au focus clavier, et ne se lance pas si le navigateur demande de réduire les animations. Si
tous les poteaux tiennent à l'écran, les boutons disparaissent.

## Validation

`npm run validate` (Node, sans dépendance) contrôle :

- erreurs (code de sortie 1) : JSON invalide, `id` manquant ou en double, coordonnées non numériques ou
  incomplètes, date mal formée, `images` mal formées (pas une liste, `src` manquant) ;
- avertissements : poteau sans coordonnées, coordonnées hors de la forêt (latitude/longitude inversées ?),
  état non listé, image introuvable, `alt` manquant, anciens champs (`type`, `photo`).

Pour la saisie assistée dans VS Code, associer `data/poteaux.json` à `data/schema.json`
(réglage `json.schemas`) : l'éditeur propose les champs et signale les fautes en direct.

## Déploiement

Copier le dossier tel quel sur un hébergement statique. Avec GitHub Pages : activer Pages sur la branche
`master`. Toutes les adresses internes sont relatives, le site fonctionne aussi dans un sous-dossier.
Aucun build n'est nécessaire.

## Évolutions possibles

- **Beaucoup de poteaux (plusieurs centaines)** : plugin `Leaflet.markercluster` dans `components/map.js`.
- **Saisie en masse** : un script `scripts/import-csv.mjs` qui convertit un tableur en `poteaux.json`.
- **Poteaux voisins** sur la page d'un poteau, ou liens « précédent / suivant ».
- **Export GPX** pour charger les poteaux dans une application de randonnée.
- **Pages indexables** : générer un fichier HTML par poteau au moment de la publication, si le référencement
  par les moteurs de recherche devient important.
