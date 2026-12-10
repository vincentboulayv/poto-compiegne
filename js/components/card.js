// Carte cliquable d'un poteau (utilisée dans le carrousel de l'accueil).

import { imagesOf, nomPoteau } from '../data.js';
import { h } from '../dom.js';
import { poteauUrl } from '../routes.js';

export function poteauCard(poteau) {
  const image = imagesOf(poteau)[0];

  return h(
    'a',
    { class: 'card', href: poteauUrl(poteau.id) },
    image
      ? // alt vide : le titre de la carte nomme déjà le poteau
        h('img', { class: 'card-image', src: image.src, alt: '', loading: 'lazy' })
      : h('div', { class: 'card-image card-placeholder', 'aria-hidden': 'true' }, 'Pas encore de photo'),
    h(
      'div',
      { class: 'card-body' },
      h('h3', { class: 'card-title' }, nomPoteau(poteau)),
      poteau.secteur && h('p', { class: 'card-meta' }, poteau.secteur),
    ),
  );
}
