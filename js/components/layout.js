// En-tête et pied de page communs à toutes les pages.
// Chaque page contient <header id="site-header"> et, si besoin, <footer id="site-footer"> vides.

import { CONFIG } from '../config.js';
import { h } from '../dom.js';
import { PAGES } from '../routes.js';

const LIENS = [
  { page: 'accueil', libelle: 'Accueil', href: PAGES.accueil },
  { page: 'carte', libelle: 'Carte', href: PAGES.carte },
];

// `page` : 'accueil', 'carte' ou 'poteau' (met en évidence le lien de la page courante).
export function renderLayout({ page } = {}) {
  const header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.replaceChildren(
      h('a', { class: 'brand', href: PAGES.accueil }, CONFIG.titre),
      h(
        'nav',
        { 'aria-label': 'Navigation principale' },
        LIENS.map((lien) =>
          h('a', { href: lien.href, 'aria-current': lien.page === page ? 'page' : null }, lien.libelle),
        ),
      ),
    );
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.replaceChildren(
      h(
        'p',
        {},
        `${CONFIG.titre} · Fond de carte © `,
        h('a', { href: 'https://www.openstreetmap.org/copyright', rel: 'noopener noreferrer' }, 'contributeurs OpenStreetMap'),
      ),
    );
  }
}
