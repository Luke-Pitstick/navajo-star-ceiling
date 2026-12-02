// Sky controls (bottom right): the simulated date and time at the site, a slider over one night,
// season jumps, a time-lapse toggle and the open sky / painted ceiling toggle.

import { h, tab, uniqueId } from './dom.js';
import { icon } from './icons.js';
import { attachPaper } from './paper.js';
import {
  NIGHT_LENGTH_MINUTES,
  atNightMinutes,
  formatMonthDay,
  formatNightMinutes,
  formatSiteDate,
  formatSiteTime,
  nightPosition,
  toDate,
} from './time.js';

const SEASONS = [
  { name: 'Winter', month: 12, day: 21 },
  { name: 'Spring', month: 3, day: 21 },
  { name: 'Summer', month: 6, day: 21 },
  { name: 'Fall', month: 9, day: 21 },
];
const TIME_LAPSE_RATE = 900;

export function createSkyControls(ctx) {
  const { store, xp, content, actions } = ctx;
  const sliderId = uniqueId('sky-slider');
  const panelId = 'ui-sky-panel';

  // Readout (also the button that opens the panel).
  const time = h('span', { class: 'sky__time' });
  const date = h('span', { class: 'sky__date' });
  const clock = h(
    'button',
    {
      type: 'button',
      class: 'sky__clock',
      'aria-expanded': 'false',
      'aria-controls': panelId,
      onClick: () => setSkyOpen(!store.get().skyOpen),
    },
    h('span', { class: 'sr-only', text: 'Sky and time controls. Now showing ' }),
    time,
    h('span', { class: 'sky__date-line' }, date, h('span', { class: 'sky__zone', text: 'local time' })),
  );

  const ceilingButton = tab({ tone: 'paper', class: 'sky__ceiling', onClick: toggleCeiling }, h('span', {}));

  // Panel.
  const slider = h('input', {
    type: 'range',
    id: sliderId,
    class: 'sky__slider',
    min: '0',
    max: String(NIGHT_LENGTH_MINUTES),
    step: '5',
    value: '180',
  });
  const seasonButtons = SEASONS.map((season) =>
    tab(
      {
        tone: 'light',
        class: 'sky__season',
        'aria-pressed': 'false',
        title: `${formatMonthDay(season.month, season.day)}, at the hour shown`,
        onClick: () => jumpToSeason(season),
      },
      season.name,
    ),
  );
  const lapse = tab({ tone: 'light', class: 'sky__lapse', onClick: toggleLapse }, icon('hourglass'), h('span', {}));
  const closePanel = tab(
    { tone: 'light', class: 'sky__close', 'aria-label': 'Close sky and time', onClick: () => setSkyOpen(false, { restoreFocus: true }) },
    icon('close'),
  );
  const panelHeading = h('h2', { class: 'sky__title', id: 'sky-title', tabindex: '-1', text: 'Sky and time' });
  const panel = h(
    'div',
    { class: 'sky__panel', id: panelId, role: 'group', 'aria-labelledby': 'sky-title' },
    h('div', { class: 'sky__head' }, panelHeading, closePanel),
    h('label', { class: 'sky__label', for: sliderId, text: 'Turn the sky' }),
    slider,
    h(
      'div',
      { class: 'sky__ticks', 'aria-hidden': 'true' },
      h('span', { text: '6 pm' }),
      h('span', { text: 'midnight' }),
      h('span', { text: '6 am' }),
    ),
    h(
      'fieldset',
      { class: 'sky__seasons' },
      h('legend', { text: 'Evenings in each season' }),
      h('div', { class: 'sky__season-row' }, seasonButtons),
    ),
    lapse,
    h('p', {
      class: 'sky__note',
      text: content.site?.name
        ? `Drawn for one place: ${content.site.name}. The sky is always shown dark, even during the day.`
        : 'The sky is always shown dark, even during the day.',
    }),
  );
  const panelWrap = h('div', { class: 'sky__panel-wrap' }, panel);

  const bar = h('div', { class: 'sky__bar' }, clock, ceilingButton);
  const el = h('section', { class: 'sky', 'aria-label': 'Sky and time' }, panelWrap, bar);
  ctx.dock.append(el);
  attachPaper(panel, { seed: 41, shadow: 6 });
  attachPaper(bar, { seed: 43, shadow: 5 });

  let dragging = false;
  let dragEvening = null;
  let pendingFrame = 0;
  let pendingCeiling = null;

  function setSkyOpen(open, { restoreFocus = false } = {}) {
    store.set({ skyOpen: open });
    if (open) requestAnimationFrame(() => panelHeading.focus({ preventScroll: true }));
    else if (restoreFocus) clock.focus({ preventScroll: true });
  }
  actions.setSkyOpen = setSkyOpen;

  function currentTime() {
    return store.get().time || xp.get('getTime', null) || toDate(content.site?.initialTime || Date.now());
  }

  slider.addEventListener('pointerdown', () => {
    dragging = true;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
    dragEvening = null;
  });
  slider.addEventListener('input', () => {
    if (!dragEvening) dragEvening = nightPosition(currentTime()).evening;
    const minutes = Number(slider.value);
    slider.setAttribute('aria-valuetext', formatNightMinutes(minutes));
    if (pendingFrame) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = 0;
      const target = atNightMinutes(dragEvening, Number(slider.value));
      store.set({ time: target });
      xp.call('setTime', target, { durationMs: 0 });
    });
  });
  slider.addEventListener('change', () => {
    if (!dragging) dragEvening = null;
  });

  function jumpToSeason(season) {
    const now = nightPosition(currentTime());
    const minutes = now.isNight ? now.minutes : 180;
    const year = now.evening.year;
    const target = atNightMinutes({ year, month: season.month, day: season.day }, minutes);
    xp.call('setTime', target);
  }

  function toggleLapse() {
    const on = !store.get().timeLapse;
    store.set({ timeLapse: on });
    xp.call('setTimeRate', on ? TIME_LAPSE_RATE : 1);
  }

  function toggleCeiling() {
    const showing = pendingCeiling ?? (store.get().ceiling >= 0.5 ? 1 : 0);
    pendingCeiling = showing ? 0 : 1;
    xp.call('setCeilingVisibility', pendingCeiling);
    render(store.get());
  }

  function render(s) {
    el.hidden = s.phase !== 'explore';
    el.classList.toggle('is-open', s.skyOpen);
    clock.setAttribute('aria-expanded', String(s.skyOpen));
    panelWrap.hidden = !s.skyOpen;

    const t = s.time ? toDate(s.time) : null;
    if (t && !Number.isNaN(t.getTime())) {
      time.textContent = formatSiteTime(t);
      date.textContent = formatSiteDate(t);
      const pos = nightPosition(t);
      if (!dragging && document.activeElement !== slider) {
        slider.value = String(pos.minutes);
      }
      slider.setAttribute('aria-valuetext', `${formatNightMinutes(Number(slider.value))}`);
      seasonButtons.forEach((b, i) => {
        const on = pos.evening.month === SEASONS[i].month && pos.evening.day === SEASONS[i].day;
        b.setAttribute('aria-pressed', String(on));
      });
    } else {
      time.textContent = 'Night';
      date.textContent = '';
    }

    if (pendingCeiling !== null && Math.abs(s.ceiling - pendingCeiling) < 0.02) pendingCeiling = null;
    const rockShown = (pendingCeiling ?? (s.ceiling >= 0.5 ? 1 : 0)) === 1;
    ceilingButton.firstElementChild.textContent = rockShown ? 'Show the open sky' : 'Show the painted ceiling';
    lapse.lastElementChild.textContent = s.timeLapse ? 'Stop the time-lapse' : 'Run a time-lapse';
  }

  // Keep the slider in sync while it has focus but is not being dragged (keyboard users).
  slider.addEventListener('blur', () => render(store.get()));

  store.subscribe(render);
  return { el };
}
