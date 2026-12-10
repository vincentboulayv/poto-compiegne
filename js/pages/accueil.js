// Page d'accueil (index.html) : nombre de poteaux recensés et carrousel de poteaux au hasard.

import { CONFIG } from '../config.js';
import { loadPoteaux, pickRandom } from '../data.js';
import { renderLayout } from '../components/layout.js';
import { poteauCard } from '../components/card.js';
import { createCarousel } from '../components/carousel.js';

renderLayout({ page: 'accueil' });
document.title = CONFIG.titre;

const els = {
  count: document.getElementById('poteaux-count'),
  carousel: document.getElementById('carousel'),
  message: document.getElementById('carousel-message'),
  shuffle: document.getElementById('shuffle'),
};

let poteaux = [];
let carousel = null;

function showMessage(text, isError = false) {
  els.message.textContent = text;
  els.message.classList.toggle('error', isError);
  els.message.hidden = false;
}

// (Re)tire des poteaux au hasard et reconstruit le carrousel.
function showCarousel() {
  const { nombre, defilementMs } = CONFIG.accueil.carrousel;

  carousel?.destroy();
  carousel = createCarousel(els.carousel, pickRandom(poteaux, nombre).map(poteauCard), {
    autoplayMs: defilementMs,
    label: 'Poteaux tirés au hasard',
  });
}

async function init() {
  try {
    poteaux = await loadPoteaux(CONFIG.dataUrl);
  } catch (error) {
    showMessage(`Impossible de charger les poteaux : ${error.message}`, true);
    return;
  }

  if (poteaux.length === 0) {
    showMessage('Les poteaux seront bientôt recensés ici.');
    return;
  }

  els.count.textContent = `${poteaux.length} poteau${poteaux.length > 1 ? 'x' : ''} recensé${poteaux.length > 1 ? 's' : ''}`;
  els.message.hidden = true;
  showCarousel();

  els.shuffle.hidden = poteaux.length < 2;
  els.shuffle.addEventListener('click', showCarousel);
}

init();
