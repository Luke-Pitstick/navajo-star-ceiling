// Field note: the popup for one point of interest. A hand-cut paper panel to the LEFT of the
// focused POI on desktop, a bottom sheet on narrow screens.

import { h, tab, nv, assetUrl, prefersReducedMotion, replace } from './dom.js';
import { cross, icon, rule } from './icons.js';
import { attachPaper } from './paper.js';
import { createModal } from './modal.js';
import { seasonalView } from './season.js';

const FRAMING_DESKTOP = { x: 0.68, y: 0.5 };
const FRAMING_NARROW = { x: 0.5, y: 0.24 };
const FRAMING_CENTER = { x: 0.5, y: 0.5 };

export function createPopup(ctx) {
  const { store, xp, model, content, actions, announce } = ctx;

  const closeButton = tab(
    { tone: 'light', class: 'note__close', onClick: () => closePoi() },
    icon('close'),
    h('span', { text: 'Close note' }),
  );
  const contentEl = h('div', { class: 'note__content' });
  const scroller = h('div', { class: 'note__scroll' }, contentEl);
  const sheet = h('div', { class: 'note__sheet' }, closeButton, scroller);
  const el = h(
    'aside',
    { class: 'note', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'note-title', hidden: true },
    sheet,
  );
  ctx.layer.append(el);
  attachPaper(sheet, { seed: 23, shadow: 7 });

  const lightbox = createLightbox(ctx);
  actions.openLightbox = lightbox.open;

  let opener = null;
  let horizonLine = null;
  let swapTimer = 0;
  let focusToken = 0;

  function framing() {
    return store.get().narrow ? FRAMING_NARROW : FRAMING_DESKTOP;
  }

  /**
   * Open the field note for a POI.
   * @param {string} id
   * @param {{opener?:Element|null, focusScene?:boolean, moveFocus?:boolean}} [opts]
   */
  function openPoi(id, { opener: from = null, focusScene = true, moveFocus = true } = {}) {
    const poi = model.poisById.get(id);
    if (!poi) return Promise.resolve();
    const s = store.get();
    const wasOpen = Boolean(s.openPoi);
    if (!wasOpen) {
      const active = document.activeElement;
      opener = from || (active && active !== document.body ? active : null);
    } else if (from) {
      opener = from;
    }
    store.set({ openPoi: id });
    el.hidden = false;

    const render = () => {
      replace(contentEl, renderNote(poi));
      scroller.scrollTop = 0;
      if (moveFocus) contentEl.querySelector('#note-title')?.focus({ preventScroll: true });
    };
    clearTimeout(swapTimer);
    if (wasOpen && !prefersReducedMotion()) {
      el.classList.add('is-swapping');
      swapTimer = setTimeout(() => {
        render();
        el.classList.remove('is-swapping');
      }, 160);
    } else {
      render();
    }
    announce(`Opened note: ${model.poiTitle(poi)}`);

    if (!focusScene) return Promise.resolve();
    const token = ++focusToken;
    xp.call('setFraming', framing());
    return xp.call('focusPoi', id).then(() => {
      if (token === focusToken && store.get().openPoi === id) updateHorizon(poi);
    });
  }

  /**
   * @param {{clearFocus?:boolean, restoreFocus?:boolean}} [opts]
   */
  function closePoi({ clearFocus = true, restoreFocus = true } = {}) {
    if (!store.get().openPoi) return;
    focusToken += 1;
    clearTimeout(swapTimer);
    el.classList.remove('is-swapping');
    store.set({ openPoi: null });
    el.hidden = true;
    replace(contentEl);
    horizonLine = null;
    xp.call('setFraming', FRAMING_CENTER);
    if (clearFocus) xp.call('clearFocus');
    if (restoreFocus && opener && opener.isConnected && opener.getClientRects().length) {
      opener.focus({ preventScroll: true });
    }
    opener = null;
  }

  actions.openPoi = openPoi;
  actions.closePoi = closePoi;

  function updateHorizon(poi) {
    if (!horizonLine || poi.layer !== 'sky') return;
    const state = xp.get('getPoiState', null, poi.id);
    const below = Boolean(state) && state.aboveHorizon === false;
    horizonLine.hidden = !below;
  }

  // Re-check the horizon line as the sky turns.
  store.subscribe(
    () => {
      const id = store.get().openPoi;
      if (id) updateHorizon(model.poisById.get(id));
    },
    (s) => s.time,
  );

  // Re-frame when the layout switches between side panel and bottom sheet.
  store.subscribe(
    (narrow, before) => {
      if (before === undefined || !store.get().openPoi) return;
      xp.call('setFraming', narrow ? FRAMING_NARROW : FRAMING_DESKTOP);
    },
    (s) => s.narrow,
  );

  // Leaving the explore phase (or failing) closes the note.
  store.subscribe((phase) => {
    if (phase === 'intro') closePoi({ clearFocus: false, restoreFocus: false });
  }, (s) => s.phase);

  function renderNote(poi) {
    const parts = [];
    const view = seasonalView(poi, model.inSeason);

    if (poi.image && poi.image.src) parts.push(renderFigure(poi.image));

    const title = h('h2', { class: 'note__title', id: 'note-title', tabindex: '-1' });
    if (poi.navajoName) title.append(nv(poi.navajoName, 'note__navajo'));
    else title.append(h('span', { class: 'note__english-title', text: poi.englishName }));
    parts.push(title);
    if (poi.navajoName) parts.push(h('p', { class: 'note__english', text: poi.englishName }));
    if (poi.westernName) {
      parts.push(
        h('p', { class: 'note__western' }, h('span', { class: 'sr-only', text: 'Western name: ' }), poi.westernName),
      );
    }

    horizonLine = h(
      'p',
      { class: 'note__horizon', role: 'status', hidden: true },
      'Below the horizon at this hour. Use “Turn the sky” to bring it up.',
    );
    parts.push(horizonLine);

    if (view.summary) parts.push(h('p', { class: 'note__summary', text: view.summary }));

    const links = (poi.links || []).filter((l) => l && l.url);
    if (links.length) parts.push(externalLinks(links, 'note__links'));

    if (view.withheld) {
      const notice = content.meta?.storySeason?.notice || [];
      if (notice.length) {
        parts.push(
          h(
            'section',
            { class: 'note__season', 'aria-label': 'About winter stories' },
            cross(4, 'cross note__season-cross'),
            h('div', {}, notice.map((p) => h('p', { text: p }))),
          ),
        );
      }
    }

    if (poi.facts && poi.facts.length) {
      parts.push(rule(9));
      parts.push(
        h(
          'dl',
          { class: 'note__facts' },
          poi.facts.map((f) =>
            h('div', { class: 'note__fact' }, h('dt', { text: f.label }), h('dd', { text: f.value })),
          ),
        ),
      );
    }

    if (view.story.length) {
      parts.push(
        h(
          'details',
          { class: 'note__story disclosure' },
          h('summary', {}, h('span', { text: 'Read the story' })),
          h('div', { class: 'note__story-body' }, view.story.map((p) => h('p', { text: p }))),
        ),
      );
    }

    const related = (poi.related || []).map((id) => model.poisById.get(id)).filter(Boolean);
    if (related.length) {
      parts.push(
        h(
          'section',
          { class: 'note__related', 'aria-labelledby': 'note-related' },
          h('h3', { class: 'note__subhead', id: 'note-related', text: 'Related notes' }),
          h(
            'ul',
            { class: 'note__related-list' },
            related.map((r) =>
              h(
                'li',
                {},
                tab(
                  { tone: 'light', class: 'note__related-tab', onClick: () => openPoi(r.id) },
                  r.navajoName ? nv(r.navajoName, 'note__related-navajo') : null,
                  h('span', { class: 'note__related-english', text: r.englishName }),
                ),
              ),
            ),
          ),
        ),
      );
    }

    const keys = (poi.sources || []).filter((k) => model.sourceNumber.has(k));
    if (keys.length) {
      keys.sort((a, b) => model.sourceNumber.get(a) - model.sourceNumber.get(b));
      parts.push(
        h(
          'details',
          { class: 'note__sources disclosure' },
          h('summary', {}, h('span', { text: `Sources (${keys.length})` })),
          h(
            'ol',
            { class: 'footnotes' },
            keys.map((k) => {
              const src = content.sources[k];
              const n = model.sourceNumber.get(k);
              return h(
                'li',
                { value: String(n), class: 'footnote' },
                h('span', { class: 'footnote__num', 'aria-hidden': 'true', text: String(n) }),
                src.url
                  ? h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer', text: src.citation })
                  : h('span', { text: src.citation }),
              );
            }),
          ),
          h(
            'p',
            { class: 'note__all-sources' },
            h('button', { type: 'button', class: 'link-button', onClick: (e) => actions.openSources(e.currentTarget) }, 'See all sources'),
          ),
        ),
      );
    }

    return parts;
  }

  function renderFigure(image) {
    const img = h('img', {
      src: assetUrl(image.src),
      alt: image.alt || '',
      loading: 'eager',
      decoding: 'async',
    });
    const figure = h(
      'figure',
      { class: 'note__figure' },
      h(
        'button',
        {
          type: 'button',
          class: 'note__picture',
          'aria-label': `View the picture larger${image.alt ? `: ${image.alt}` : ''}`,
          onClick: (e) => actions.openLightbox(image, e.currentTarget),
        },
        img,
        h('span', { class: 'note__enlarge', 'aria-hidden': 'true' }, icon('enlarge')),
      ),
      h(
        'figcaption',
        {},
        image.caption ? h('span', { class: 'note__caption', text: image.caption }) : null,
        creditLine(image),
      ),
    );
    img.addEventListener('error', () => figure.remove(), { once: true });
    return figure;
  }

  return { el };
}

/**
 * A short list of outbound "see for yourself" links. Each opens in a new tab and carries a drawn
 * mark saying it leaves this site.
 * @param {{label:string, url:string}[]} links
 */
export function externalLinks(links, className) {
  return h(
    'ul',
    { class: `ext-links ${className}` },
    links.map((l) =>
      h(
        'li',
        {},
        h(
          'a',
          { href: l.url, target: '_blank', rel: 'noopener noreferrer', class: 'ext-link' },
          h('span', { text: l.label || l.url }),
          icon('external', 'icon ext-link__mark'),
          h('span', { class: 'sr-only', text: ' (opens another site in a new tab)' }),
        ),
      ),
    ),
  );
}

/** "credit, license" linking to the source page. */
export function creditLine(image, className = 'credit') {
  const text = [image.credit, image.license].filter(Boolean).join(', ');
  if (!text) return null;
  return h(
    'span',
    { class: className },
    image.sourceUrl
      ? h('a', { href: image.sourceUrl, target: '_blank', rel: 'noopener noreferrer', text })
      : text,
  );
}

function createLightbox(ctx) {
  const modal = createModal(ctx, {
    name: 'lightbox',
    title: 'Picture',
    className: 'dialog--lightbox',
    seed: 31,
    closeLabel: 'Close picture',
  });
  return {
    open(image, opener) {
      modal.heading.textContent = image.caption || image.alt || 'Picture';
      replace(
        modal.body,
        h(
          'figure',
          { class: 'lightbox' },
          h('img', { src: assetUrl(image.src), alt: image.alt || '' }),
          h('figcaption', {}, creditLine(image)),
        ),
      );
      modal.open(opener);
    },
  };
}
