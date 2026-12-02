// Sky controls (bottom right): the time at the site, on the one night the sky is drawn for, and the
// open sky / painted ceiling toggle.

import { h, tab } from './dom.js';
import { attachPaper } from './paper.js';
import { formatEvening, formatSiteTime, nightPosition, toDate } from './time.js';

export function createSkyControls(ctx) {
  const { store, xp } = ctx;

  const time = h('span', { class: 'sky__time' });
  const date = h('span', { class: 'sky__date' });
  const clock = h(
    'p',
    { class: 'sky__clock' },
    h('span', { class: 'sr-only', text: 'The sky as it looks at ' }),
    time,
    h('span', { class: 'sky__date-line' }, date, h('span', { class: 'sky__zone', text: 'local time' })),
  );

  const ceilingButton = tab({ tone: 'paper', class: 'sky__ceiling', onClick: toggleCeiling }, h('span', {}));

  const bar = h('div', { class: 'sky__bar' }, clock, ceilingButton);
  const el = h('section', { class: 'sky', 'aria-label': 'Sky' }, bar);
  ctx.dock.append(el);
  attachPaper(bar, { seed: 43, shadow: 5 });

  let pendingCeiling = null;

  function toggleCeiling() {
    const showing = pendingCeiling ?? (store.get().ceiling >= 0.5 ? 1 : 0);
    pendingCeiling = showing ? 0 : 1;
    xp.call('setCeilingVisibility', pendingCeiling);
    render(store.get());
  }

  function render(s) {
    el.hidden = s.phase !== 'explore';

    const t = s.time ? toDate(s.time) : null;
    if (t && !Number.isNaN(t.getTime())) {
      time.textContent = formatSiteTime(t);
      date.textContent = `Night of ${formatEvening(nightPosition(t).evening)}`;
    } else {
      time.textContent = 'Night';
      date.textContent = '';
    }

    if (pendingCeiling !== null && Math.abs(s.ceiling - pendingCeiling) < 0.02) pendingCeiling = null;
    const rockShown = (pendingCeiling ?? (s.ceiling >= 0.5 ? 1 : 0)) === 1;
    ceilingButton.firstElementChild.textContent = rockShown ? 'Show the open sky' : 'Show the painted ceiling';
  }

  store.subscribe(render);
  return { el };
}
