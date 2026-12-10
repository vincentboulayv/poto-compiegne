// Galerie d'images d'un poteau : vignettes, et agrandissement dans une boîte de dialogue
// (<dialog>) avec navigation précédent/suivant, flèches du clavier et touche Échap.

import { h } from '../dom.js';

// container : élément qui reçoit la galerie
// images    : liste d'objets { src, alt?, legende? } (voir imagesOf dans data.js)
export function renderGallery(container, images, nom) {
  if (images.length === 0) {
    container.replaceChildren(h('p', { class: 'muted' }, 'Pas encore de photo pour ce poteau.'));
    return;
  }

  let index = 0;

  const image = h('img', { class: 'lightbox-image', alt: '' });
  const caption = h('p', { class: 'lightbox-caption' });
  const close = h('button', { type: 'button', class: 'lightbox-close', 'aria-label': 'Fermer', onclick: () => dialog.close() }, '×');
  const prev = h('button', { type: 'button', class: 'lightbox-nav lightbox-prev', 'aria-label': 'Photo précédente', onclick: () => show(index - 1) }, '‹');
  const next = h('button', { type: 'button', class: 'lightbox-nav lightbox-next', 'aria-label': 'Photo suivante', onclick: () => show(index + 1) }, '›');
  const dialog = h(
    'dialog',
    { class: 'lightbox', 'aria-label': `Photos : ${nom}` },
    close,
    prev,
    h('figure', { class: 'lightbox-figure' }, image, caption),
    next,
  );

  prev.hidden = next.hidden = images.length < 2;

  function show(i) {
    index = (i + images.length) % images.length;
    const current = images[index];
    image.src = current.src;
    image.alt = current.alt || '';
    caption.textContent = [current.legende, `${index + 1} / ${images.length}`].filter(Boolean).join(' — ');
  }

  // Clic sur le fond sombre : fermeture.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    else if (event.key === 'ArrowRight') show(index + 1);
  });

  const items = images.map((current, i) =>
    h(
      'li',
      {},
      h(
        'figure',
        { class: 'gallery-item' },
        h(
          'button',
          {
            type: 'button',
            class: 'thumb',
            'aria-label': `Agrandir la photo ${i + 1} sur ${images.length}${current.alt ? ` : ${current.alt}` : ''}`,
            onclick: () => {
              show(i);
              dialog.showModal();
            },
          },
          h('img', { src: current.src, alt: '', loading: 'lazy' }),
        ),
        current.legende && h('figcaption', {}, current.legende),
      ),
    ),
  );

  container.replaceChildren(h('ul', { class: 'gallery' }, items), dialog);
}
