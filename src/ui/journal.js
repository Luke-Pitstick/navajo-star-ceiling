// Journal: an index of everything clickable, as a strip of paper tabs on the right edge
// (a drawer opened from the top bar on narrow screens).

import { h, tab, nv, focusableIn } from './dom.js';
import { cross, icon } from './icons.js';
import { rng } from './ink.js';

const GROUPS = [
  { layer: 'ceiling', title: 'Painted ceiling' },
  { layer: 'sky', title: 'Night sky' },
  { layer: 'ground', title: 'By the fire' },
];

/**
 * Grouped list of POI entries. Shared with the no-WebGL fallback page.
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

export function createJournal(ctx) {
  const { store, xp, actions } = ctx;

  const hover = (id) => {
    if (store.get().phase !== 'explore') return;
    xp.call('setHighlighted', id ? [id] : store.get().baseHighlight);
  };

  const list = buildPoiList(ctx, {
    idPrefix: 'journal',
    onHover: hover,
    onPick: (id, button) => {
      const narrow = store.get().narrow;
      if (narrow) setJournalOpen(false);
      actions.openPoi(id, { opener: narrow ? document.querySelector('.top-bar__journal') : button });
    },
  });

  const heading = h('h2', { class: 'journal__title', id: 'journal-title', tabindex: '-1', text: 'Journal' });
  const fold = tab(
    {
      tone: 'paper',
      class: 'journal__fold',
      'aria-label': 'Fold the journal away',
      'aria-controls': 'ui-journal-panel',
      'aria-expanded': 'true',
      onClick: () => setJournalOpen(false, { restoreFocus: true }),
    },
    icon('fold', 'icon journal__fold-icon--fold'),
    icon('close', 'icon journal__fold-icon--close'),
  );
  const panel = h(
    'div',
    { class: 'journal__panel', id: 'ui-journal-panel' },
    h('div', { class: 'journal__head' }, heading, fold),
    h('p', { class: 'journal__hint', text: 'Everything you can open, by where it is.' }),
    list,
  );
  const spine = tab(
    {
      tone: 'paper',
      class: 'journal__spine',
      'aria-label': 'Open the journal',
      'aria-controls': 'ui-journal-panel',
      'aria-expanded': 'false',
      onClick: () => setJournalOpen(true, { focus: true }),
    },
    icon('journal'),
    h('span', { text: 'Journal' }),
  );
  const scrim = h('div', { class: 'journal__scrim', onClick: () => setJournalOpen(false, { restoreFocus: true }) });
  const el = h('nav', { class: 'journal', id: 'ui-journal', 'aria-labelledby': 'journal-title' }, spine, panel);
  ctx.layer.append(scrim, el);

  let lastOpener = null;

  // Scroll cue for long lists.
  const updateScrollCue = () => {
    const scrollable = panel.scrollHeight > panel.clientHeight + 2;
    panel.classList.toggle('is-scrollable', scrollable);
    panel.classList.toggle('is-at-end', panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 4);
  };
  panel.addEventListener('scroll', updateScrollCue, { passive: true });
  new ResizeObserver(updateScrollCue).observe(panel);

  function setJournalOpen(open, { focus = false, restoreFocus = false } = {}) {
    if (open) lastOpener = document.activeElement;
    store.set({ journalOpen: open });
    if (open && (focus || store.get().narrow)) {
      requestAnimationFrame(() => heading.focus({ preventScroll: true }));
    }
    if (!open && restoreFocus) {
      const target = store.get().narrow ? document.querySelector('.top-bar__journal') : spine;
      requestAnimationFrame(() => target?.focus({ preventScroll: true }));
    }
  }
  actions.setJournalOpen = setJournalOpen;

  // In the narrow drawer, Tab stays inside.
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !(store.get().narrow && store.get().journalOpen)) return;
    const items = focusableIn(panel);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === heading)) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  });

  store.subscribe((s) => {
    const visible = s.phase === 'explore';
    el.hidden = !visible;
    el.classList.toggle('is-open', s.journalOpen);
    el.classList.toggle('is-drawer', s.narrow);
    scrim.hidden = !(visible && s.narrow && s.journalOpen);
    spine.setAttribute('aria-expanded', String(s.journalOpen));
    fold.setAttribute('aria-expanded', String(s.journalOpen));
    fold.setAttribute('aria-label', s.narrow ? 'Close the journal' : 'Fold the journal away');
    panel.inert = !s.journalOpen;
    if (s.narrow) {
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', String(s.journalOpen));
    } else {
      el.removeAttribute('role');
      el.removeAttribute('aria-modal');
    }
    const current = s.openPoi || s.focusedPoi;
    for (const b of list.querySelectorAll('.poi-entry')) {
      if (b.dataset.poi === current) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    }
  });

  return { el };
}
