// Page d'un poteau (poteau.html?id=<id>) : informations, photos et emplacement sur la carte.

import { CONFIG } from '../config.js';
import { loadPoteaux, findPoteau, hasCoords, imagesOf, nomPoteau } from '../data.js';
import { h, setChildren } from '../dom.js';
import { PAGES, carteUrl, idFromQuery } from '../routes.js';
import { renderLayout } from '../components/layout.js';
import { renderGallery } from '../components/gallery.js';
import { createLocationMap } from '../components/map.js';

renderLayout({ page: 'poteau' });

const main = document.getElementById('poteau');

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
}

// Une source qui est une adresse web devient un lien ; sinon, simple texte.
function sourceNode(source) {
  if (!source) return null;
  if (/^https?:\/\//i.test(source)) {
    return h('a', { href: source, target: '_blank', rel: 'noopener noreferrer' }, source);
  }
  return source;
}

function showMessage(titre, texte) {
  document.title = `${titre} – ${CONFIG.titre}`;
  main.replaceChildren(
    h('h1', {}, titre),
    h('p', {}, texte),
    h(
      'p',
      { class: 'links' },
      h('a', { class: 'btn btn-primary', href: PAGES.carte }, 'Voir la carte'),
      h('a', { class: 'btn btn-secondary', href: PAGES.accueil }, "Retour à l'accueil"),
    ),
  );
}

function informations(poteau) {
  const lignes = [
    ['Identifiant', poteau.id],
    ['Secteur', poteau.secteur],
    ['État', poteau.etat],
    ['Relevé le', formatDate(poteau.date_releve)],
    ['Coordonnées', hasCoords(poteau) ? `${poteau.latitude}, ${poteau.longitude}` : null],
    ['Source', sourceNode(poteau.source)],
  ].filter(([, valeur]) => valeur);

  return h('dl', { class: 'infos' }, lignes.flatMap(([libelle, valeur]) => [h('dt', {}, libelle), h('dd', {}, valeur)]));
}

function emplacement(poteau) {
  if (!hasCoords(poteau)) {
    return h(
      'section',
      { class: 'bloc' },
      h('h2', {}, 'Emplacement'),
      h('p', { class: 'muted' }, "L'emplacement de ce poteau n'est pas encore renseigné."),
    );
  }

  const { latitude: lat, longitude: lon } = poteau;
  return h(
    'section',
    { class: 'bloc' },
    h('h2', {}, 'Emplacement'),
    h('div', { id: 'location-map', class: 'location-map', role: 'region', 'aria-label': 'Carte de situation du poteau' }),
    h(
      'div',
      { class: 'links' },
      h('a', { class: 'btn btn-primary', href: carteUrl(poteau.id) }, 'Voir sur la carte'),
      h(
        'a',
        {
          class: 'btn btn-secondary',
          href: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`,
          target: '_blank',
          rel: 'noopener noreferrer',
        },
        'Itinéraire',
      ),
    ),
  );
}

function render(poteau) {
  const nom = nomPoteau(poteau);
  document.title = `${nom} – ${CONFIG.titre}`;

  setChildren(
    main,
    h(
      'nav',
      { class: 'breadcrumb', 'aria-label': "Fil d'Ariane" },
      h('a', { href: PAGES.accueil }, 'Accueil'),
      ' › ',
      h('a', { href: PAGES.carte }, 'Carte'),
      ' › ',
      nom,
    ),
    h('h1', {}, nom),
    poteau.secteur && h('p', { class: 'lead' }, poteau.secteur),
    h(
      'div',
      { class: 'poteau-grid' },
      h(
        'div',
        {},
        poteau.description && h('p', { class: 'description' }, poteau.description),
        h('section', { class: 'bloc' }, h('h2', {}, 'Photos pour identifier le poteau'), h('div', { id: 'gallery' })),
      ),
      h('aside', {}, h('section', { class: 'bloc' }, h('h2', {}, 'Informations'), informations(poteau)), emplacement(poteau)),
    ),
  );

  renderGallery(document.getElementById('gallery'), imagesOf(poteau), nom);

  if (hasCoords(poteau)) {
    // Leaflet vient d'un CDN : s'il n'est pas disponible (hors ligne), on garde les liens.
    if (typeof L === 'undefined') {
      document.getElementById('location-map').replaceWith(h('p', { class: 'muted' }, "La carte n'a pas pu être chargée."));
    } else {
      createLocationMap('location-map', CONFIG, poteau);
    }
  }
}

async function init() {
  const id = idFromQuery();
  if (!id) return showMessage('Poteau non précisé', "Aucun poteau n'est indiqué dans l'adresse de cette page.");

  let poteaux;
  try {
    poteaux = await loadPoteaux(CONFIG.dataUrl);
  } catch (error) {
    return showMessage('Erreur de chargement', `Impossible de charger les poteaux : ${error.message}`);
  }

  const poteau = findPoteau(poteaux, id);
  if (!poteau) return showMessage('Poteau introuvable', `Aucun poteau ne porte l'identifiant « ${id} ».`);

  render(poteau);
}

init();
