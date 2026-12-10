// Carrousel horizontal : défilement par CSS (scroll-snap), boutons précédent/suivant et
// défilement automatique facultatif.
//
// Accessibilité : le défilement automatique s'arrête au survol et au focus, peut être mis
// en pause avec un bouton, et n'est jamais lancé si l'utilisateur a demandé moins d'animations.

import { h } from '../dom.js';

// root    : élément qui reçoit le carrousel (son contenu est remplacé)
// slides  : tableau d'éléments DOM, un par diapositive
// Retourne { destroy() } pour nettoyer avant de recréer le carrousel.
export function createCarousel(root, slides, { autoplayMs = 0, label = 'Carrousel' } = {}) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduceMotion ? 'auto' : 'smooth';
  const canAutoplay = autoplayMs > 0 && !reduceMotion;

  let paused = !canAutoplay;
  let timer = null;
  const abort = new AbortController();
  const { signal } = abort;

  const track = h(
    'ul',
    { class: 'carousel-track', tabindex: '0', 'aria-label': label },
    slides.map((slide, i) =>
      h(
        'li',
        {
          class: 'carousel-slide',
          role: 'group',
          'aria-roledescription': 'diapositive',
          'aria-label': `${i + 1} sur ${slides.length}`,
        },
        slide,
      ),
    ),
  );

  const prev = h('button', { type: 'button', class: 'carousel-btn', 'aria-label': 'Poteaux précédents', onclick: () => move(-1) }, '‹');
  const next = h('button', { type: 'button', class: 'carousel-btn', 'aria-label': 'Poteaux suivants', onclick: () => move(1) }, '›');
  const toggle = h('button', {
    type: 'button',
    class: 'carousel-btn',
    onclick: () => {
      paused = !paused;
      syncToggle();
      if (paused) stop();
      else play();
    },
  });
  const controls = h('div', { class: 'carousel-controls' }, prev, toggle, next);
  toggle.hidden = !canAutoplay;

  function syncToggle() {
    toggle.textContent = paused ? '▶' : '⏸';
    toggle.setAttribute(
      'aria-label',
      paused ? 'Reprendre le défilement automatique' : 'Mettre le défilement automatique en pause',
    );
  }

  // Avance d'une carte ; revient au début (ou à la fin) quand on arrive au bout.
  function move(direction) {
    const first = track.children[0];
    if (!first) return;
    const second = track.children[1];
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;

    if (direction > 0 && atEnd) track.scrollTo({ left: 0, behavior });
    else if (direction < 0 && atStart) track.scrollTo({ left: track.scrollWidth, behavior });
    else track.scrollBy({ left: direction * step, behavior });
  }

  function play() {
    stop();
    if (paused || controls.hidden) return;
    timer = setInterval(() => move(1), autoplayMs);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  // Pas de boutons ni de défilement automatique si toutes les cartes tiennent à l'écran.
  function updateControls() {
    controls.hidden = track.scrollWidth <= track.clientWidth + 2;
    if (controls.hidden) stop();
    else if (timer === null) play();
  }

  root.replaceChildren(track, controls);
  syncToggle();

  root.addEventListener('mouseenter', stop, { signal });
  root.addEventListener('mouseleave', play, { signal });
  root.addEventListener('focusin', stop, { signal });
  root.addEventListener('focusout', play, { signal });
  window.addEventListener('resize', updateControls, { signal });
  requestAnimationFrame(updateControls);

  return {
    destroy() {
      stop();
      abort.abort();
    },
  };
}
