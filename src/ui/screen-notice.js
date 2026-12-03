// On a phone-sized screen, a short note before the title screen that the site is best on a
// computer or tablet. Shown once per visit; tablets and larger screens never see it.

import { h, tab } from './dom.js';
import { createModal } from './modal.js';

const SMALL_SCREEN = '(max-width: 719px)';
const SEEN_KEY = 'screen-notice-seen';

export function createScreenNotice(ctx) {
  if (!window.matchMedia(SMALL_SCREEN).matches) return;
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return;
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Storage blocked: show the note anyway.
  }

  const modal = createModal(ctx, {
    name: 'screen-notice',
    title: 'Best on a bigger screen',
    className: 'dialog--notice',
    seed: 37,
    closeLabel: 'Close',
  });
  modal.body.append(
    h('p', {
      text: 'This site is best on a computer or tablet. On a phone the 3D view and the notes are small and crowded, but everything still works.',
    }),
    tab({ tone: 'red', class: 'dialog__continue', onClick: () => modal.close() }, 'Continue'),
  );

  // Open after the title screen has taken focus, so closing returns focus to it.
  requestAnimationFrame(() => requestAnimationFrame(() => modal.open(document.getElementById('intro-title'))));
}
