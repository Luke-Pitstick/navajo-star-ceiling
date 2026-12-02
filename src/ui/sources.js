// Sources dialog: the numbered bibliography (numbers match the footnotes in field notes), the
// image credits, and a short note on data and software.

import { h, assetUrl } from './dom.js';
import { cross } from './icons.js';
import { createModal } from './modal.js';
import { creditLine, externalLinks } from './popup.js';

export function createSources(ctx) {
  const { content, model, actions } = ctx;
  const modal = createModal(ctx, { name: 'sources', title: 'Sources', className: 'dialog--sources', seed: 53, closeLabel: 'Close sources' });

  const bibliography = h(
    'ol',
    { class: 'bibliography' },
    model.sourceKeys.map((key) => {
      const src = content.sources[key];
      const n = model.sourceNumber.get(key);
      return h(
        'li',
        { class: 'bibliography__item', id: `source-${key}`, value: String(n) },
        h('span', { class: 'footnote__num', 'aria-hidden': 'true', text: String(n) }),
        h(
          'span',
          { class: 'bibliography__text' },
          h('span', { text: src.citation }),
          src.url ? ' ' : null,
          src.url ? h('a', { href: src.url, target: '_blank', rel: 'noopener noreferrer', class: 'bibliography__link', text: 'Open the source' }) : null,
        ),
      );
    }),
  );

  const credits = model.credits.length
    ? h(
        'ul',
        { class: 'credits' },
        model.credits.map(({ image, poi }) =>
          h(
            'li',
            { class: 'credits__item' },
            h('img', { class: 'credits__thumb', src: assetUrl(image.src), alt: '', loading: 'lazy', width: '72', height: '72' }),
            h(
              'div',
              { class: 'credits__text' },
              h('p', { class: 'credits__what', text: image.caption || image.alt || '' }),
              poi ? h('p', { class: 'credits__poi' }, 'In the note on ', h('span', { text: model.poiTitle(poi) })) : null,
              h('p', {}, creditLine(image, 'credits__credit')),
            ),
          ),
        ),
      )
    : h('p', { class: 'dialog__empty', text: 'No pictures are credited yet.' });

  modal.body.append(
    h('p', { class: 'dialog__lede', text: 'Every note on this site draws on these works. The numbers match the footnotes in each note.' }),
    model.sourceKeys.length ? bibliography : h('p', { class: 'dialog__empty', text: 'No sources are listed yet.' }),
    divider(1),
    h('h3', { class: 'dialog__subhead', text: 'Pictures' }),
    credits,
    elsewhere(),
    divider(2),
    h('h3', { class: 'dialog__subhead', text: 'Data and software' }),
    h(
      'ul',
      { class: 'plain-list' },
      h(
        'li',
        {},
        'Star positions: ',
        h('a', { href: 'https://github.com/astronexus/HYG-Database', target: '_blank', rel: 'noopener noreferrer', text: 'HYG Database v4.1' }),
        ', CC BY-SA 4.0.',
      ),
      h(
        'li',
        {},
        'Drawn in the browser with ',
        h('a', { href: 'https://threejs.org/', target: '_blank', rel: 'noopener noreferrer', text: 'Three.js' }),
        '.',
      ),
    ),
  );

  function elsewhere() {
    const groups = model.pois.filter((p) => (p.links || []).some((l) => l && l.url));
    if (!groups.length) return null;
    return h(
      'section',
      { class: 'elsewhere', 'aria-labelledby': 'sources-elsewhere' },
      divider(3),
      h('h3', { class: 'dialog__subhead elsewhere__title', id: 'sources-elsewhere', text: 'Photographs to see elsewhere' }),
      h(
        'p',
        { class: 'elsewhere__lede', text: 'These photographs are not reproduced on this site. You can see them on the archives’ own pages.' },
      ),
      groups.map((poi) =>
        h(
          'div',
          { class: 'elsewhere__group' },
          h('p', { class: 'credits__poi' }, 'For the note on ', h('span', { text: model.poiTitle(poi) })),
          externalLinks(poi.links.filter((l) => l && l.url), 'elsewhere__links'),
        ),
      ),
    );
  }

  actions.openSources = (opener) => modal.open(opener);
  return modal;
}

/** A section divider: three small painted crosses. */
export function divider(seed) {
  return h(
    'div',
    { class: 'divider', 'aria-hidden': 'true' },
    cross(seed, 'cross divider__cross'),
    cross(seed + 3, 'cross divider__cross'),
    cross(seed + 5, 'cross divider__cross'),
  );
}
