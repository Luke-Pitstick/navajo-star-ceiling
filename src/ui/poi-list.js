// Grouped list of every note, used by the no-WebGL fallback page.

import { h, nv } from './dom.js';
import { cross } from './icons.js';
import { rng } from './ink.js';

const GROUPS = [
  { layer: 'ceiling', title: 'Painted ceiling' },
  { layer: 'sky', title: 'Night sky' },
];

/**
 * Grouped list of POI entries.
 * @param {object} ctx
 * @param {{onPick:(id:string, button:HTMLElement)=>void, onHover?:(id:string|null)=>void, idPrefix:string}} opts
 */
export function buildPoiList(ctx, { onPick, onHover, idPrefix }) {
  const rand = rng(77);
  let n = 0;
  const wrap = h('div', { class: 'poi-list' });
  for (const group of GROUPS) {
    const pois = ctx.model.pois.filter((p) => p.layer === group.layer);
    if (!pois.length) continue;
    const headingId = `${idPrefix}-${group.layer}`;
    const list = h('ul', { class: 'poi-list__items', 'aria-labelledby': headingId });
    for (const poi of pois) {
      n += 1;
      const button = h(
        'button',
        {
          type: 'button',
          class: 'poi-entry',
          'data-poi': poi.id,
          style: { '--jx': `${(rand() * 10).toFixed(1)}px`, '--jr': `${(rand() * 1.4 - 0.7).toFixed(2)}deg` },
          onClick: (e) => onPick(poi.id, e.currentTarget),
          onMouseenter: () => onHover?.(poi.id),
          onMouseleave: () => onHover?.(null),
          onFocus: () => onHover?.(poi.id),
          onBlur: () => onHover?.(null),
        },
        cross(n, 'cross poi-entry__cross'),
        h(
          'span',
          { class: 'poi-entry__names' },
          poi.navajoName ? nv(poi.navajoName, 'poi-entry__navajo') : null,
          h('span', { class: poi.navajoName ? 'poi-entry__english' : 'poi-entry__navajo', text: poi.englishName }),
        ),
      );
      list.append(h('li', {}, button));
    }
    wrap.append(h('h3', { class: 'poi-list__heading', id: headingId, text: group.title }), list);
  }
  return wrap;
}
