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
  limites: { sud: 49.25, nord: 49.45, ouest: 2.70, est: 3.10 },

  tiles: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; contributeurs <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },

  // Types de poteaux : clé stockée dans poteaux.json → libellé affiché.
  // À adapter librement ; la validation et le filtre s'appuient sur cette liste.
  types: {
    carrefour: 'Poteau de carrefour',
    indicateur: 'Poteau indicateur',
    balisage: 'Poteau de balisage',
    limite: 'Poteau de limite / borne',
    autre: 'Autre',
  },

  // États suggérés (champ facultatif « etat »). Une valeur inconnue donne un avertissement.
  etats: ['bon', 'abîmé', 'à vérifier', 'disparu'],
};
