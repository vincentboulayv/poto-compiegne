// Configuration unique du site.
// Aucun accès au navigateur ici : ce fichier est aussi importé par scripts/validate.mjs (Node).

export const CONFIG = {
  titre: 'Poteaux de la forêt de Compiègne',

  // Fichier de données (chemin relatif à la racine du site)
  dataUrl: 'data/poteaux.json',

  // Vue initiale de la carte : centre approximatif de la forêt de Compiègne
  centre: [49.35, 2.90],
  zoom: 12,

  // Rectangle englobant la forêt (large). Sert uniquement à repérer les coordonnées
  // aberrantes lors de la validation (simple avertissement).
  limites: { sud: 49.25, nord: 49.50, ouest: 2.70, est: 3.10 },

  tiles: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; contributeurs <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },

  // États suggérés (champ facultatif « etat »). Une valeur inconnue donne un avertissement.
  etats: ['bon', 'abîmé', 'à vérifier', 'disparu'],

  // Page d'accueil : carrousel de poteaux tirés au hasard.
  accueil: {
    carrousel: {
      nombre: 6, // nombre de poteaux affichés
      defilementMs: 6000, // défilement automatique ; 0 pour le désactiver
    },
  },
};
