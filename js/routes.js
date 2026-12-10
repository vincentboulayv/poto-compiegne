// Adresses des pages du site, en un seul endroit.
// Toutes les adresses sont relatives (sans « / » initial) : le site fonctionne aussi
// s'il est publié dans un sous-dossier (GitHub Pages, par exemple).

export const PAGES = {
  accueil: 'index.html',
  carte: 'carte.html',
  poteau: 'poteau.html',
};

// Page d'un poteau : poteau.html?id=<id>
export function poteauUrl(id) {
  return `${PAGES.poteau}?id=${encodeURIComponent(id)}`;
}

// Carte, éventuellement centrée sur un poteau : carte.html#/poteau/<id>
export function carteUrl(id) {
  return id ? `${PAGES.carte}#/poteau/${encodeURIComponent(id)}` : PAGES.carte;
}

// Identifiant demandé dans l'adresse de la page poteau (null s'il n'y en a pas).
export function idFromQuery() {
  return new URLSearchParams(window.location.search).get('id');
}
