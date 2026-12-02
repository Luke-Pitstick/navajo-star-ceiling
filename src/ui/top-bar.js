// Top bar: the title mark on the left, inked tabs on the right.

import { h, tab } from './dom.js';
import { cross, icon } from './icons.js';

export function createTopBar(ctx) {
  const { store, content, actions } = ctx;

  const walk = tab(
    { class: 'top-bar__tab', 'data-action': 'walk', onClick: () => actions.startTour(0) },
    icon('walk'),
    h('span', { class: 'top-bar__label', text: 'Guided walk' }),
  );
  const sources = tab(
    { class: 'top-bar__tab', onClick: (e) => actions.openSources(e.currentTarget) },
    icon('sources'),
    h('span', { class: 'top-bar__label', text: 'Sources' }),
  );
  const about = tab(
    { class: 'top-bar__tab', onClick: (e) => actions.openAbout(e.currentTarget) },
    icon('about'),
    h('span', { class: 'top-bar__label', text: 'About' }),
  );

  const bar = h(
    'header',
    { class: 'top-bar' },
    h(
      'p',
      { class: 'top-bar__mark' },
      cross(2, 'cross top-bar__cross'),
      h('span', { class: 'top-bar__title', text: content.meta?.title || '' }),
    ),
    h('nav', { class: 'top-bar__tabs', 'aria-label': 'Site' }, walk, sources, about),
  );
  ctx.layer.append(bar);

  store.subscribe((s) => {
    bar.hidden = s.phase === 'intro';
    walk.hidden = s.phase === 'failed';
    walk.querySelector('.top-bar__label').textContent = s.tourIndex >= 0 ? 'Restart the walk' : 'Guided walk';
  });

  return { el: bar };
}
