// UI overlay composition. Builds the shared context (store, experience wrapper, content model,
// actions) and mounts each component into the #ui root.

import { h, navajoText, prefersReducedMotion } from './dom.js';
import { createStore, initialState } from './store.js';
import { installSvgDefs } from './icons.js';
import { installGeneratedStyles } from './paper.js';
import { resolveStorySeason } from './season.js';
import { createTopBar } from './top-bar.js';
import { createIntro } from './intro.js';
import { createJournal } from './journal.js';
import { createPopup } from './popup.js';
import { createTour } from './tour.js';
import { createSkyControls } from './sky-controls.js';
import { createSources } from './sources.js';
import { createAbout } from './about.js';
import { createHints } from './hints.js';

const NARROW_QUERY = '(max-width: 899px)';

/**
 * @param {{root:HTMLElement, experience:import('../contract.js').Experience, content:import('../contract.js').Content}} opts
 */
export function createUI({ root, experience, content }) {
  installGeneratedStyles();
  installSvgDefs(root);
  labelLanguage(document.getElementById('labels'));

  const model = buildModel(content);
  const narrowQuery = window.matchMedia(NARROW_QUERY);
  const store = createStore({
    ...initialState,
    narrow: narrowQuery.matches,
    journalOpen: !narrowQuery.matches && window.innerWidth >= 1200,
  });
  narrowQuery.addEventListener('change', (e) => store.set({ narrow: e.matches, journalOpen: false, skyOpen: false }));

  const xp = wrapExperience(experience, store);
  const live = h('div', { class: 'sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' });
  root.append(live);
  const announce = (message) => {
    live.textContent = '';
    // A fresh text node in a new task is announced even when the message repeats.
    setTimeout(() => {
      live.textContent = message;
    }, 60);
  };

  /** Shared context handed to every component. Components add their entry points to `actions`. */
  const ctx = { root, xp, content, model, store, announce, actions: {} };

  const layer = h('div', { class: 'ui-layer' });
  root.append(layer);
  ctx.layer = layer;

  createTopBar(ctx);
  createJournal(ctx);
  createPopup(ctx);
  const dock = h('div', { class: 'dock' });
  layer.append(dock);
  ctx.dock = dock;
  createTour(ctx);
  createSkyControls(ctx);
  createSources(ctx);
  createAbout(ctx);
  createHints(ctx);
  createIntro(ctx);

  // Expose the dock's parts' heights to CSS so the field note and the journal never sit under
  // the walk card or the sky controls.
  const rootStyle = document.documentElement.style;
  const tourEl = dock.querySelector('.tour');
  // The whole sky column, so the journal also clears the sky panel when it is open.
  const skyEl = dock.querySelector('.sky');
  const ro = new ResizeObserver(() => {
    rootStyle.setProperty('--dock-h', `${dock.offsetHeight}px`);
    rootStyle.setProperty('--tour-h', `${tourEl ? tourEl.offsetHeight : 0}px`);
    rootStyle.setProperty('--sky-h', `${skyEl ? skyEl.offsetHeight : 0}px`);
  });
  for (const node of [dock, tourEl, skyEl]) if (node) ro.observe(node);

  // Scene events.
  xp.on('progress', ({ loaded }) => store.set({ loadProgress: Math.max(0, Math.min(1, loaded || 0)) }));
  xp.on('poi:click', ({ id }) => {
    if (store.get().phase !== 'explore' || store.get().modal) return;
    ctx.actions.openPoi(id);
  });
  xp.on('background:click', () => {
    if (store.get().openPoi) ctx.actions.closePoi();
  });
  xp.on('time:change', ({ date }) => store.set({ time: date }));
  xp.on('ceiling:change', ({ visibility }) => store.set({ ceiling: visibility }));
  xp.on('focus:change', ({ id }) => store.set({ focusedPoi: id }));

  // The scene takes pointer input only when nothing modal covers it.
  store.subscribe(
    (blocked) => xp.call('setInputEnabled', !blocked),
    (s) => s.phase !== 'explore' || Boolean(s.modal) || (s.narrow && s.journalOpen),
  );

  // The scene's labels wait behind the title screen and the no-WebGL page.
  store.subscribe(
    (phase) => document.documentElement.classList.toggle('is-labels-held', phase !== 'explore'),
    (s) => s.phase,
  );

  experience.ready.then(
    () => {
      store.set({
        ready: true,
        loadProgress: 1,
        time: xp.get('getTime', null),
        ceiling: xp.get('getCeilingVisibility', 1),
      });
    },
    (error) => {
      console.warn('The 3D view could not start:', error);
      store.set({ phase: 'failed' });
    },
  );

  // Escape closes the topmost non-dialog layer (native dialogs handle their own Escape).
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const s = store.get();
    if (s.modal) return;
    if (s.narrow && s.journalOpen) {
      ctx.actions.setJournalOpen(false, { restoreFocus: true });
      e.preventDefault();
    } else if (s.skyOpen) {
      ctx.actions.setSkyOpen(false, { restoreFocus: true });
      e.preventDefault();
    } else if (s.openPoi) {
      ctx.actions.closePoi();
      e.preventDefault();
    }
  });

  return {
    store,
    destroy() {
      ro.disconnect();
      root.replaceChildren();
    },
  };
}

/** Indexes over the content used by several components. */
function buildModel(content) {
  const pois = content.pois || [];
  const poisById = new Map(pois.map((p) => [p.id, p]));

  // Bibliography: stable alphabetical order by citation; footnote numbers follow it.
  const sourceKeys = Object.keys(content.sources || {}).sort((a, b) => {
    const ca = content.sources[a].citation || a;
    const cb = content.sources[b].citation || b;
    return ca.localeCompare(cb, 'en', { sensitivity: 'base', numeric: true }) || a.localeCompare(b);
  });
  const sourceNumber = new Map(sourceKeys.map((key, i) => [key, i + 1]));

  // Image credits: every POI picture (once per file) and the extra credits.
  const credits = [];
  const seen = new Set();
  for (const poi of pois) {
    if (poi.image && !seen.has(poi.image.src)) {
      seen.add(poi.image.src);
      credits.push({ image: poi.image, poi });
    }
  }
  for (const image of content.extraCredits || []) {
    if (image && !seen.has(image.src)) {
      seen.add(image.src);
      credits.push({ image, poi: null });
    }
  }

  return {
    pois,
    poisById,
    sourceKeys,
    sourceNumber,
    credits,
    inSeason: resolveStorySeason(content.meta?.storySeason),
    /** Accessible one-line name of a POI: "Navajo name (English name)". */
    poiTitle(poi) {
      if (!poi) return '';
      return poi.navajoName ? `${navajoText(poi.navajoName)} (${poi.englishName})` : poi.englishName;
    },
  };
}

/**
 * Wrap the Experience so the UI never throws if the scene failed, and so camera motion is
 * instant for visitors who ask for reduced motion.
 */
function wrapExperience(experience, store) {
  const motion = (opts) => (prefersReducedMotion() ? { ...(opts || {}), durationMs: 0 } : opts);
  const animated = new Set(['focusPoi', 'clearFocus', 'lookAt', 'setCeilingVisibility', 'setTime']);
  return {
    raw: experience,
    on(event, handler) {
      try {
        return experience.on(event, (payload) => handler(payload || {}));
      } catch {
        return () => {};
      }
    },
    /** Call a method; always returns a promise that never rejects. */
    call(name, ...args) {
      if (store.get().phase === 'failed' || typeof experience[name] !== 'function') {
        return Promise.resolve();
      }
      try {
        if (animated.has(name)) {
          // Options are the last argument for these methods.
          const optIndex = name === 'clearFocus' ? 0 : 1;
          args[optIndex] = motion(args[optIndex]);
        }
        return Promise.resolve(experience[name](...args)).catch((err) => {
          console.warn(`experience.${name} failed`, err);
        });
      } catch (err) {
        console.warn(`experience.${name} failed`, err);
        return Promise.resolve();
      }
    },
    /** Synchronous getter with a fallback. */
    get(name, fallback, ...args) {
      if (store.get().phase === 'failed' || typeof experience[name] !== 'function') return fallback;
      try {
        const value = experience[name](...args);
        return value === undefined ? fallback : value;
      } catch {
        return fallback;
      }
    },
  };
}

/**
 * The scene creates the label buttons; mark their Navajo names as Diné Bizaad for assistive
 * technology and hyphenation (attribute only, the text is untouched).
 */
function labelLanguage(layer) {
  if (!layer) return;
  const mark = (node) => {
    if (!(node instanceof Element)) return;
    const spans = node.matches('.poi-label__navajo') ? [node] : node.querySelectorAll('.poi-label__navajo');
    for (const span of spans) if (!span.hasAttribute('lang')) span.setAttribute('lang', 'nv');
  };
  mark(layer);
  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) mark(n);
  }).observe(layer, { childList: true, subtree: true });
}
