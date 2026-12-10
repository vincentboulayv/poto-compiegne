# Architecture

## Principe

Un site **100 % statique** (HTML + CSS + JavaScript, sans framework ni étape de build) qui lit un seul fichier
de données, `data/poteaux.json`. Ajouter un poteau = ajouter un objet JSON. Il n'y a ni serveur applicatif,
ni base de données : le site s'héberge n'importe où (GitHub Pages, Netlify, un simple hébergement web…).

## Arborescence

```
foret-compiegne-poteaux/
├── index.html            Structure de la page (en-tête, liste, carte, fiche)
├── css/
│   └── style.css         Apparence et affichage mobile
├── js/
│   ├── config.js         Réglages : fichier de données, centre de la carte, types, états
│   ├── app.js            Point d'entrée : état de l'application, relie les autres modules
│   ├── data.js           Chargement du JSON, recherche, filtre, tri (pas de DOM)
│   ├── map.js            Carte Leaflet : marqueurs, déplacement de la vue
│   ├── list.js           Liste latérale et menu de filtre par type
│   ├── detail.js         Fiche détail d'un poteau
│   └── dom.js            Petit utilitaire pour créer des éléments HTML en sécurité
├── data/
│   ├── poteaux.json      ★ LES DONNÉES — à compléter (vide pour l'instant)
│   ├── schema.json       Description des champs (documentation + aide à la saisie)
│   └── photos/           Photos des poteaux
├── scripts/
│   ├── serve.mjs         Serveur local sans dépendance (npm start), Node seul
│   └── validate.mjs      Vérifie poteaux.json (doublons, champs, coordonnées…)
├── docs/
│   └── ARCHITECTURE.md   Ce document
├── .gitignore            Fichiers à ne pas versionner (système, éditeur, secrets…)
├── package.json          Raccourcis : npm start, npm run validate
└── README.md             Prise en main
```

## Qui fait quoi

| Module | Responsabilité | Dépend de |
|---|---|---|
| `config.js` | Valeurs réglables, un seul endroit | — |
| `data.js` | Tout ce qui touche aux données | — |
| `dom.js` | Création d'éléments (texte toujours échappé) | — |
| `map.js` | Carte et marqueurs | `data.js` |
| `list.js` | Liste et filtre de type | `config.js`, `dom.js` |
| `detail.js` | Fiche d'un poteau | `config.js`, `data.js`, `dom.js` |
| `app.js` | Orchestration et état | tous les autres |

Règle simple : **seul `app.js` connaît tous les modules**. Les autres ne se connaissent pas entre eux, ce qui
permet de modifier la carte, la liste ou la fiche indépendamment.

## Flux de données

```
poteaux.json ──fetch──▶ data.js ──▶ app.js (state.all)
                                      │
            recherche / filtre ──────▶ filterPoteaux()
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
                 map.js            list.js          detail.js
              (marqueurs)     (liste cliquable)   (fiche du poteau
                                                   sélectionné)
```

Un clic sur un marqueur **ou** sur un élément de la liste appelle la même fonction `select(id)` dans `app.js` :
la fiche s'ouvre, la liste met l'élément en évidence et la carte se centre dessus.

La fiche ouverte est reflétée dans l'adresse (`#/poteau/<id>`) : on peut partager un lien direct vers un poteau,
et le bouton « précédent » du navigateur ferme ou change la fiche.

## Modèle de données

Un poteau est un objet JSON. Seuls `id` et `type` sont obligatoires ; le détail des champs est dans
`data/schema.json` et dans le README. Choix délibérés :

- **Coordonnées facultatives** : on peut recenser un poteau avant de le géolocaliser ; il apparaît dans la liste
  mais pas sur la carte.
- **`type` piloté par `config.js`** : un seul endroit à modifier pour ajouter ou renommer une catégorie.
- **`id` sans accent ni espace** : il sert d'adresse à la fiche.

## Validation

`npm run validate` (Node, sans dépendance) contrôle :

- erreurs (code de sortie 1) : JSON invalide, `id` manquant/en double, `type` inconnu, coordonnées non numériques
  ou incomplètes, date mal formée ;
- avertissements : poteau sans coordonnées, coordonnées hors de la forêt (latitude/longitude inversées ?),
  état non listé, photo introuvable.

Pour la saisie assistée dans VS Code, associer `data/poteaux.json` à `data/schema.json`
(réglage `json.schemas`) : l'éditeur propose les champs et signale les fautes en direct.

## Déploiement

Copier le dossier tel quel sur un hébergement statique. Avec GitHub Pages : pousser le dépôt, puis activer
Pages sur la branche principale. Aucun build n'est nécessaire.

## Évolutions possibles

- **Beaucoup de poteaux (plusieurs centaines)** : ajouter le plugin `Leaflet.markercluster` dans `map.js`
  pour regrouper les marqueurs.
- **Saisie en masse** : écrire un script `scripts/import-csv.mjs` qui convertit un tableur en `poteaux.json`
  (un relevé GPS exporté en CSV, par exemple).
- **Marqueurs par type** : une icône ou une couleur différente par type, dans `map.js`.
- **Export GPX** pour charger les poteaux dans une application de randonnée.
- **Contributions** : un formulaire envoyant une proposition (par e-mail ou ticket) à valider avant ajout.
