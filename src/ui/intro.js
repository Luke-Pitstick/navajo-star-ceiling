// Title screen over the dimmed scene: title, what the project is, the acknowledgment and two ways
// in. Shows a loading state until experience.ready, and a no-WebGL fallback if it rejects.

import { h, tab, replace, prefersReducedMotion, withEmailLinks } from './dom.js';
import { cross, rule } from './icons.js';
import { attachPaper } from './paper.js';
import { buildPoiList } from './poi-list.js';

const FONT_WAIT_MS = 900;

export function createIntro(ctx) {
  const { store, content, model, actions } = ctx;
  const meta = content.meta || {};
  const season = meta.storySeason;

  const title = h('h1', { class: 'intro__title', id: 'intro-title', tabindex: '-1', text: meta.title || '' });
  const masthead = h(
    'header',
    { class: 'intro__masthead' },
    h(
      'div',
      { class: 'intro__stars', 'aria-hidden': 'true' },
      cross(1, 'cross intro__star intro__star--clay'),
      cross(4, 'cross intro__star intro__star--iron'),
      cross(7, 'cross intro__star intro__star--clay'),
    ),
    title,
    meta.subtitle ? h('p', { class: 'intro__subtitle', text: meta.subtitle }) : null,
  );

  const seasonBlock = model.inSeason
    ? null
    : season?.notice?.length
      ? h('div', { class: 'ack__notice' }, season.notice.map((p) => h('p', { text: p })))
      : null;
  const ack = h(
    'aside',
    { class: 'ack intro__ack', 'aria-labelledby': 'intro-ack-title' },
    rule(12, true),
    rule(13),
    h('h2', { class: 'ack__title', id: 'intro-ack-title' }, cross(8, 'cross ack__cross'), h('span', { text: 'About this project' })),
    (meta.about || []).map((p) => h('p', {}, withEmailLinks(p))),
    meta.acknowledgment?.length
      ? h('h3', { class: 'ack__title ack__title--sub' }, cross(9, 'cross ack__cross'), h('span', { text: 'Acknowledgment' }))
      : null,
    meta.acknowledgment?.length
      ? h('div', { class: 'intro__ack-text' }, meta.acknowledgment.map((p) => h('p', { text: p })))
      : null,
    seasonBlock,
  );

  const begin = tab({ tone: 'red', class: 'intro__begin', disabled: true, onClick: () => enter(true) }, 'Begin the guided walk');
  const explore = tab({ tone: 'light', class: 'intro__explore', disabled: true, onClick: () => enter(false) }, 'Explore on my own');
  const statusText = h('span', { text: 'Loading the scene' });
  const statusPct = h('span', { class: 'intro__pct', 'aria-hidden': 'true' });
  const status = h(
    'p',
    { class: 'intro__status', role: 'status' },
    cross(3, 'cross intro__spinner'),
    statusText,
    statusPct,
  );
  const actionsRow = h('div', { class: 'intro__actions' }, begin, explore, status);

  // On a short desktop window only the about note scrolls; the title and the ways in stay put.
  const scroll = h('div', { class: 'intro__scroll' }, ack);
  const leaf = h('div', { class: 'intro__leaf' }, scroll, actionsRow);
  const inner = h('div', { class: 'intro__inner' }, masthead, leaf);
  const el = h('section', { class: 'intro is-fonts-pending', 'aria-labelledby': 'intro-title' }, inner);
  ctx.layer.append(el);
  attachPaper(leaf, { seed: 3, shadow: 9 });

  // Reveal once the faces are in, so nothing reflows in front of the visitor.
  const reveal = () => el.classList.remove('is-fonts-pending');
  Promise.race([
    Promise.all([
      document.fonts.load('500 1em "Playpen Sans"', meta.title || 'A'),
      document.fonts.load('1em "Gentium Book Plus"'),
      document.fonts.load('italic 1em "Gentium Book Plus"'),
    ]),
    new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
  ]).then(reveal, reveal);
  requestAnimationFrame(() => title.focus({ preventScroll: true }));

  function enter(walk) {
    if (!store.get().ready) return;
    const leave = () => {
      el.hidden = true;
    };
    el.classList.add('is-leaving');
    if (prefersReducedMotion()) leave();
    else setTimeout(leave, 650);
    store.set({ phase: 'explore' });
    if (walk) actions.startTour(0);
    else {
      requestAnimationFrame(() => {
        document.querySelector('.top-bar__tab')?.focus({ preventScroll: true });
      });
    }
  }

  function showFailure() {
    el.classList.add('is-failed');
    const list = buildPoiList(ctx, {
      idPrefix: 'fallback',
      onPick: (id, button) => actions.openPoi(id, { opener: button }),
    });
    replace(
      leaf,
      h(
        'div',
        { class: 'intro__failure', role: 'alert' },
        h('h2', { class: 'intro__failure-title', text: 'The 3D view could not start' }),
        h('p', {
          text:
            'This site draws the shelter and the sky with WebGL, and this browser or device has it turned off or does not support it. Turning on hardware acceleration, or opening the page in a current version of Chrome, Firefox, Edge or Safari, usually fixes this.',
        }),
        h('p', { text: 'You can still read every note below, with its picture and sources.' }),
        rule(21),
      ),
      ack,
      h('div', { class: 'intro__fallback' }, h('h2', { class: 'intro__fallback-title', text: 'All the notes' }), list),
    );
  }

  store.subscribe((s) => {
    if (s.phase === 'failed') {
      if (!el.classList.contains('is-failed')) showFailure();
      return;
    }
    if (s.phase !== 'intro') return;
    begin.disabled = !s.ready;
    explore.disabled = !s.ready;
    status.classList.toggle('is-ready', s.ready);
    if (s.ready) {
      statusText.textContent = 'Ready';
      statusPct.textContent = '';
    } else {
      const pct = Math.round((s.loadProgress || 0) * 100);
      statusPct.textContent = pct > 0 && pct < 100 ? ` ${pct}%` : '';
    }
  });
}

