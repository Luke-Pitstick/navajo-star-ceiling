// One-time hint shown after the intro closes. Dismissed by the first look-around or a timeout.

import { h } from './dom.js';
import { cross } from './icons.js';

const SHOW_MS = 9000;

export function createHints(ctx) {
  const { store, xp } = ctx;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const text = coarse
    ? 'Drag to look around. Pinch to zoom. Tap a star or a name.'
    : 'Drag to look around. Scroll to zoom. Click a star or a name.';
  const el = h('p', { class: 'hint', role: 'status', hidden: true }, cross(6, 'cross hint__cross'), h('span', { text }));
  ctx.layer.append(el);

  let shown = false;
  let timer = 0;
  let unsubscribeLook = () => {};

  const dismiss = () => {
    clearTimeout(timer);
    unsubscribeLook();
    el.classList.add('is-leaving');
    setTimeout(() => {
      el.hidden = true;
    }, 400);
  };

  store.subscribe((phase) => {
    if (phase !== 'explore' || shown) return;
    shown = true;
    el.hidden = false;
    timer = setTimeout(dismiss, SHOW_MS);
    unsubscribeLook = xp.on('user:look', dismiss);
  }, (s) => s.phase);
}
