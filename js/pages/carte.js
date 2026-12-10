// Page « Carte » (carte.html) : recherche, liste, carte et aperçu d'un poteau.
// L'état de la page tient dans l'objet `state` ci-dessous.

import { CONFIG } from '../config.js';
import { loadPoteaux, filterPoteaux } from '../data.js';
import { renderLayout } from '../components/layout.js';
import { createMap } from '../components/map.js';
import { renderList } from '../components/list.js';
import { renderApercu, hideApercu } from '../components/apercu.js';

renderLayout({ page: 'carte' });

const els = {
  count: document.getElementById('count'),
  search: document.getElementById('search'),
  list: document.getElementById('list'),
  empty: document.getElementById('empty'),
  apercu: document.getElementById('apercu'),
};

const state = {
  all: [],          // tous les poteaux du fichier JSON
  query: '',        // texte de recherche
  selectedId: null, // poteau dont l'aperçu est ouvert
};

let carte;

// ---------- Rendu ----------

function visiblePoteaux() {
  return filterPoteaux(state.all, { query: state.query });
}

function refresh() {
  const poteaux = visiblePoteaux();

  carte.render(poteaux, select);
  renderList(els.list, poteaux, state.selectedId, select);

  const total = state.all.length;
  els.count.textContent =
    total === 0
      ? ''
      : poteaux.length === total
        ? `${total} poteau${total > 1 ? 'x' : ''}`
        : `${poteaux.length} sur ${total} poteaux`;

  if (total === 0) {
    showMessage('Aucun poteau recensé pour le moment. Ajoutez-les dans data/poteaux.json.');
  } else if (poteaux.length === 0) {
    showMessage('Aucun poteau ne correspond à votre recherche.');
  } else {
    els.empty.hidden = true;
  }
}

function showMessage(text, isError = false) {
  els.empty.textContent = text;
  els.empty.classList.toggle('error', isError);
  els.empty.hidden = false;
}

// ---------- Sélection (l'aperçu ouvert se retrouve dans l'adresse : #/poteau/<id>) ----------

function select(id, { push = true } = {}) {
  const poteau = state.all.find((p) => p.id === id);
  if (!poteau) return clearSelection({ push });

  state.selectedId = id;

  const hash = `#/poteau/${encodeURIComponent(id)}`;
  if (push && location.hash !== hash) history.pushState(null, '', hash);

  renderApercu(els.apercu, poteau, { onClose: () => clearSelection() });
  renderList(els.list, visiblePoteaux(), state.selectedId, select);
  carte.focus(id);
}

function clearSelection({ push = true } = {}) {
  state.selectedId = null;
  hideApercu(els.apercu);
  renderList(els.list, visiblePoteaux(), null, select);

  if (push && location.hash) history.pushState(null, '', location.pathname + location.search);
}

function selectFromHash() {
  const match = location.hash.match(/^#\/poteau\/(.+)$/);
  if (match) select(decodeURIComponent(match[1]), { push: false });
  else clearSelection({ push: false });
}

// ---------- Démarrage ----------

function bindEvents() {
  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    refresh();
  });
  window.addEventListener('popstate', selectFromHash);
}

async function init() {
  document.title = `Carte – ${CONFIG.titre}`;
  carte = createMap('map', CONFIG);

  try {
    state.all = await loadPoteaux(CONFIG.dataUrl);
  } catch (error) {
    showMessage(`Erreur : ${error.message}`, true);
    return;
  }

  bindEvents();
  refresh();
  carte.fitAll();
  selectFromHash();
}

init();
