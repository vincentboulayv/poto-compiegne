// Liste latérale des poteaux (page « Carte »).

import { nomPoteau } from '../data.js';
import { h } from '../dom.js';

export function renderList(listElement, poteaux, selectedId, onSelect) {
  const items = poteaux.map((p) => {
    const active = p.id === selectedId;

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
        h('span', { class: 'item-title' }, nomPoteau(p)),
        p.secteur && h('span', { class: 'item-meta' }, p.secteur),
      ),
    );
  });

  listElement.replaceChildren(...items);
}
