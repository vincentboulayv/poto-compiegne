// Fiche détail d'un poteau (panneau en surimpression sur la carte).

import { CONFIG } from './config.js';
import { hasCoords } from './data.js';
import { h } from './dom.js';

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

function mapLinks(p) {
  if (!hasCoords(p)) return null;
  const { latitude: lat, longitude: lon } = p;
  return h(
    'div',
    { class: 'links' },
    h(
      'a',
      {
        href: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      'OpenStreetMap',
    ),
    h(
      'a',
      {
        href: `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      'Itinéraire',
    ),
  );
}

export function hideDetail(panel) {
  panel.hidden = true;
  panel.replaceChildren();
}

export function renderDetail(panel, p, { onClose }) {
  const rows = [
    ['Identifiant', p.id],
    ['Type', CONFIG.types[p.type] || p.type],
    ['Secteur', p.secteur],
    ['État', p.etat],
    ['Relevé le', formatDate(p.date_releve)],
    ['Coordonnées', hasCoords(p) ? `${p.latitude}, ${p.longitude}` : null],
    ['Source', sourceNode(p.source)],
  ].filter(([, value]) => value);

  panel.replaceChildren(
    h('button', { type: 'button', class: 'close', 'aria-label': 'Fermer la fiche', onclick: onClose }, '×'),
    h('h2', {}, p.nom || p.id),
    p.photo &&
      h('img', {
        class: 'photo',
        src: p.photo,
        alt: p.photo_alt || `Photo : ${p.nom || p.id}`,
        loading: 'lazy',
      }),
    p.description && h('p', { class: 'description' }, p.description),
    h('dl', {}, rows.flatMap(([label, value]) => [h('dt', {}, label), h('dd', {}, value)])),
    mapLinks(p),
  );

  panel.hidden = false;
  panel.scrollTop = 0;
}
