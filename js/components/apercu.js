// Aperçu d'un poteau, en surimpression sur la carte (page « Carte »).
// Le détail complet se trouve sur la page du poteau (poteau.html).

import { imagesOf, nomPoteau } from '../data.js';
import { h, setChildren } from '../dom.js';
import { poteauUrl } from '../routes.js';

export function hideApercu(panel) {
  panel.hidden = true;
  panel.replaceChildren();
}

export function renderApercu(panel, poteau, { onClose }) {
  const nom = nomPoteau(poteau);
  const image = imagesOf(poteau)[0];

  setChildren(
    panel,
    h('button', { type: 'button', class: 'close', 'aria-label': "Fermer l'aperçu", onclick: onClose }, '×'),
    image && h('img', { class: 'photo', src: image.src, alt: image.alt || `Photo : ${nom}`, loading: 'lazy' }),
    h('h2', {}, nom),
    poteau.secteur && h('p', { class: 'apercu-meta' }, poteau.secteur),
    poteau.description && h('p', { class: 'description' }, poteau.description),
    h('div', { class: 'links' }, h('a', { class: 'btn btn-primary', href: poteauUrl(poteau.id) }, 'Ouvrir la page du poteau')),
  );

  panel.hidden = false;
  panel.scrollTop = 0;
}
