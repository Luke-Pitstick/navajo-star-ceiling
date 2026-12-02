// Guided walk: a card docked at the bottom that steps through content.tour.

import { h, tab, replace, isTextControl } from './dom.js';
import { cross } from './icons.js';
import { attachPaper } from './paper.js';
import { stepBody } from './season.js';

// Where a tour step's subject should sit: in the open part of the screen. On desktop the walk
// card is docked bottom-left, so the subject goes right of centre; on a phone the card is a
// bottom sheet, so the subject goes above centre.
const FRAMING_DESKTOP = { x: 0.64, y: 0.5 };
const FRAMING_NARROW = { x: 0.5, y: 0.24 };
const FRAMING_CENTER = { x: 0.5, y: 0.5 };

export function createTour(ctx) {
  const { store, xp, content, model, actions, announce } = ctx;
  const steps = content.tour || [];

  const pips = h('ol', { class: 'tour__pips', 'aria-hidden': 'true' });
  const counter = h('p', { class: 'tour__count' });
  const leave = h('button', { type: 'button', class: 'link-button tour__leave', onClick: () => leaveTour() }, 'Leave the walk');
  const title = h('h2', { class: 'tour__title', id: 'tour-title', tabindex: '-1' });
  const body = h('div', { class: 'tour__body' });

  const back = tab({ tone: 'light', class: 'tour__back', onClick: () => go(-1) }, 'Back');
  const next = tab({ tone: 'red', class: 'tour__next', onClick: () => go(1) }, h('span', {}));
  const prompt = h('p', { class: 'tour__prompt' }, cross(5, 'cross tour__prompt-cross'), h('span', {}));
  const skip = h('button', { type: 'button', class: 'link-button tour__skip', onClick: () => go(1) }, 'Skip this step');
  const found = h('p', { class: 'tour__found', role: 'status' });
  const actionsRow = h('div', { class: 'tour__actions' }, back, h('div', { class: 'tour__forward' }, prompt, found, next, skip));

  const sheet = h(
    'div',
    { class: 'tour__sheet' },
    h('div', { class: 'tour__top' }, pips, counter, leave),
    title,
    body,
    actionsRow,
  );
  const el = h('section', { class: 'tour', 'aria-labelledby': 'tour-title', hidden: true }, sheet);
  ctx.dock.append(el);
  attachPaper(sheet, { seed: 7, shadow: 6 });

  steps.forEach((_, i) => pips.append(h('li', { class: 'tour__pip' }, cross(i + 2, 'cross tour__pip-cross'))));

  function framing() {
    return store.get().narrow ? FRAMING_NARROW : FRAMING_DESKTOP;
  }

  function enterStep(index) {
    const step = steps[index];
    if (!step) return;
    store.set({ tourIndex: index, tourStepDone: false, baseHighlight: step.highlight ?? null });

    xp.call('setHighlighted', step.highlight ?? null);
    if (step.ceiling !== undefined && step.ceiling !== null) xp.call('setCeilingVisibility', step.ceiling);
    if (step.time) xp.call('setTime', step.time);
    if (step.poiId) {
      if (step.openPopup) {
        actions.openPoi(step.poiId, { moveFocus: false, opener: next });
      } else {
        if (store.get().openPoi) actions.closePoi({ clearFocus: false, restoreFocus: false });
        xp.call('setFraming', framing());
        xp.call('focusPoi', step.poiId);
      }
    } else {
      if (store.get().openPoi) actions.closePoi({ clearFocus: false, restoreFocus: false });
      xp.call('setFraming', framing());
      if (step.view) xp.call('lookAt', step.view);
    }
    // The last step hands over to the journal, so it comes back where there is room for it.
    if (index === steps.length - 1 && !store.get().narrow && window.innerWidth >= 1200) {
      store.set({ journalOpen: true });
    }
    announce(`Step ${index + 1} of ${steps.length}: ${step.title}`);
  }

  function go(delta) {
    const i = store.get().tourIndex;
    if (i < 0) return;
    const target = i + delta;
    if (target < 0) return;
    if (target >= steps.length) {
      leaveTour({ finished: true });
      return;
    }
    enterStep(target);
  }

  function startTour(index = 0) {
    if (!steps.length || store.get().phase !== 'explore') return;
    // The walk has the floor: the journal folds away until the walk ends.
    store.set(store.get().narrow ? { journalOpen: false, skyOpen: false } : { journalOpen: false });
    enterStep(index);
    requestAnimationFrame(() => title.focus({ preventScroll: true }));
  }

  function leaveTour({ finished = false } = {}) {
    if (store.get().tourIndex < 0) return;
    store.set({ tourIndex: -1, tourStepDone: false, baseHighlight: null });
    xp.call('setHighlighted', null);
    if (!store.get().openPoi) xp.call('setFraming', FRAMING_CENTER);
    // Hand over to free exploring with the list of notes open, where there is room for it.
    if (!store.get().narrow && window.innerWidth >= 1200) store.set({ journalOpen: true });
    announce(finished ? 'Walk finished. The sky is yours to explore.' : 'You left the walk.');
    requestAnimationFrame(() => document.querySelector('.top-bar [data-action="walk"]')?.focus({ preventScroll: true }));
  }

  actions.startTour = startTour;
  actions.leaveTour = leaveTour;

  // waitForPoi: opening the asked-for POI (by clicking it in the scene, its label, or the
  // journal) completes the step; the visitor continues when they have read the note.
  store.subscribe(
    (openId) => {
      const s = store.get();
      const step = steps[s.tourIndex];
      if (!step || !step.waitForPoi || s.tourStepDone) return;
      if (openId === step.waitForPoi) store.set({ tourStepDone: true });
    },
    (s) => s.openPoi,
  );

  // Arrow keys move between steps when focus is not in a control that uses them.
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const s = store.get();
    if (s.tourIndex < 0 || s.modal || s.phase !== 'explore' || isTextControl(document.activeElement)) return;
    const step = steps[s.tourIndex];
    if (e.key === 'ArrowLeft') {
      if (s.tourIndex > 0) go(-1);
    } else if (!step.waitForPoi || s.tourStepDone) {
      go(1);
    } else {
      return;
    }
    e.preventDefault();
  });

  store.subscribe((s) => {
    const active = s.tourIndex >= 0 && s.phase === 'explore';
    el.hidden = !active;
    if (!active) return;
    const step = steps[s.tourIndex];
    const last = s.tourIndex === steps.length - 1;
    const waiting = Boolean(step.waitForPoi) && !s.tourStepDone;
    const done = Boolean(step.waitForPoi) && s.tourStepDone;

    if (title.dataset.step !== step.id) {
      title.dataset.step = step.id;
      title.textContent = step.title;
      replace(body, stepBody(step, model.inSeason).map((p) => h('p', { text: p })));
    }
    counter.textContent = `Step ${s.tourIndex + 1} of ${steps.length}`;
    [...pips.children].forEach((li, i) => {
      li.classList.toggle('is-done', i < s.tourIndex);
      li.classList.toggle('is-current', i === s.tourIndex);
    });

    back.hidden = s.tourIndex === 0;
    prompt.hidden = !waiting;
    skip.hidden = !waiting;
    prompt.lastElementChild.textContent = step.prompt || 'Find it in the scene and click it.';
    found.hidden = !done;
    found.textContent = done ? 'Found it. Read the note, then carry on.' : '';
    next.hidden = waiting;
    next.firstElementChild.textContent = done ? 'Continue the walk' : last ? 'Finish and explore' : 'Next';
    el.classList.toggle('is-compact', s.narrow && Boolean(s.openPoi));
    el.classList.toggle('is-waiting', waiting);
  });

  return { el };
}
