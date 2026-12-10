// Liste latérale des poteaux et menu de filtre par type.

import { CONFIG } from './config.js';
import { h } from './dom.js';

export function fillTypeFilter(select, types) {
  for (const [value, label] of Object.entries(types)) {
    select.append(h('option', { value }, label));
  }
}

export function renderList(listElement, poteaux, selectedId, onSelect) {
  const items = poteaux.map((p) => {
    const active = p.id === selectedId;
    const meta = [CONFIG.types[p.type] || p.type, p.secteur].filter(Boolean).join(' · ');

    return h(
      'li',
      {},
      h(
        'button',
        {
          type: 'button',
          class: active ? 'item is-active' : 'item',
          'aria-current': active ? 'true' : null,
          onclick: () => onSelect(p.id),
        },
        h('span', { class: 'item-title' }, p.nom || p.id),
        h('span', { class: 'item-meta' }, meta),
      ),
    );
  });

  listElement.replaceChildren(...items);
}
