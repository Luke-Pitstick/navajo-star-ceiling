// Hand-drawn inline SVG icons and the shared SVG definitions (paper grain, soot stain, ink wobble).
// All markup here is our own constant geometry; content text never passes through it.

import { svg } from './dom.js';
import { crossMarkup, grainDataUrl, ruleMarkup, INK } from './ink.js';

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"';

const ICONS = {
  // A quick hand-drawn X: two strokes that do not quite meet the same way.
  close: `<path ${STROKE} d="M6.2 5.6c3.9 4.1 7.6 8.3 11.9 12.6"/><path ${STROKE} d="M17.6 5.9c-4.2 3.8-7.9 8-11.5 12.4"/>`,
  // Field notebook with a strap.
  journal: `<path ${STROKE} d="M5.3 4.6c4.6-.4 9.2-.3 13.6.1.3 5 .2 10 .1 14.9-4.6.3-9.1.4-13.6.2-.3-5-.4-10-.1-15.2z"/><path ${STROKE} d="M8.4 4.8c-.2 5-.1 10 .1 14.9"/><path ${STROKE} d="M11.3 9.1c1.9-.1 3.8-.1 5.4.1M11.4 12.2c1.6-.1 3.2 0 4.4.1"/>`,
  // Crescent moon and a small star.
  sky: `<path ${STROKE} d="M14.6 4.4c-4.9.6-7.9 5-7 9.6.8 4.2 5.3 6.9 9.6 5.8-3.5-1.2-5.6-4.3-5.5-7.7.1-3.4 1.4-6.1 2.9-7.7z"/><path ${STROKE} d="M18.7 6.2v4.1M16.8 8.3h3.9"/>`,
  // A trail of steps ending at a small cross.
  walk: `<path ${STROKE} d="M4.8 18.9c.5-.5 1-.9 1.6-1.2M8.6 15.9c.6-.4 1.2-.9 1.7-1.4M12.3 12.6c.5-.5 1-1 1.4-1.6"/><path ${STROKE} d="M17.4 4.6c0 2.7.1 5.1-.1 7.4M14.6 8.2c1.9 0 3.8.1 5.6-.1"/>`,
  // A tied bundle of pages.
  sources: `<path ${STROKE} d="M5.8 6.3c4.2-.5 8.4-.5 12.4 0M5.2 10.4c4.6-.3 9.1-.3 13.7.1M5.6 14.6c4.3-.4 8.5-.3 12.7.1M6.1 18.6c3.9-.3 7.8-.2 11.6.1"/><path ${STROKE} d="M12.1 4.9c-.3 4.8-.2 9.6.2 14.9"/>`,
  // A hand-drawn i in a rough ring.
  about: `<path ${STROKE} d="M12.4 4.3c4.6-.2 7.7 3.4 7.5 7.9-.2 4.4-3.6 7.6-8 7.5-4.4-.1-7.7-3.6-7.6-7.8.1-4.6 3.8-7.4 8.1-7.6"/><path ${STROKE} d="M12.1 10.9c-.1 1.9 0 3.6.2 5.4"/><path fill="currentColor" d="M12.2 7.3a1.05 1.05 0 1 1-.1 2.1 1.05 1.05 0 0 1 .1-2.1z"/>`,
  // Hourglass for the time-lapse toggle.
  hourglass: `<path ${STROKE} d="M6.6 4.5c3.6-.2 7.2-.2 10.8.1M6.8 19.6c3.5.2 7.1.2 10.6-.1"/><path ${STROKE} d="M7.9 4.7c-.1 3.4 2.4 5.3 4.1 7.2 1.8 1.9 4 3.9 3.9 7.5M16 4.8c.2 3.3-2.3 5.2-4 7.1-1.8 2-3.9 4.1-3.8 7.6"/>`,
  // Folded corner: "show less" for the journal strip (no arrow glyphs in text).
  fold: `<path ${STROKE} d="M9.2 5.6c2.3 2.2 4.4 4.3 6.4 6.5-2.1 2.1-4.2 4.2-6.5 6.4"/>`,
  unfold: `<path ${STROKE} d="M14.8 5.6c-2.3 2.2-4.4 4.3-6.4 6.5 2.1 2.1 4.2 4.2 6.5 6.4"/>`,
  // Magnifier for "view larger".
  enlarge: `<path ${STROKE} d="M10.4 4.9c3.2-.1 5.6 2.3 5.6 5.4 0 3.1-2.5 5.6-5.6 5.5-3.1 0-5.5-2.5-5.4-5.6.1-3 2.4-5.2 5.4-5.3z"/><path ${STROKE} d="M14.3 14.4c1.8 1.6 3.4 3.3 5 5"/>`,
  // Outbound link mark: a small box with a stroke leaving it.
  external: `<path ${STROKE} d="M10.5 6.1c-1.9 0-3.7 0-5.4.1-.1 4.2-.1 8.4.1 12.6 4.2.2 8.4.1 12.6-.1.1-1.8.1-3.6 0-5.4"/><path ${STROKE} d="M12.6 4.9c2.2-.1 4.4-.1 6.5.1.1 2.2.1 4.3 0 6.4M18.9 5.2c-2.9 2.9-5.6 5.7-8.3 8.6"/>`,
};

/**
 * An icon node.
 * @param {keyof typeof ICONS} name
 * @param {string} [className]
 */
export function icon(name, className = 'icon') {
  return svg(
    `<svg class="${className}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><g filter="url(#ui-wobble)">${ICONS[name]}</g></svg>`,
  );
}

/**
 * A painted cross node. Variants differ in arm length and twist so repeats do not look cloned.
 * @param {number} variant
 * @param {string} [className]
 */
export function cross(variant = 0, className = 'cross') {
  return svg(crossMarkup(variant, { className }));
}

/** A pencilled rule node (horizontal unless vertical). */
export function rule(seed = 1, vertical = false) {
  return svg(ruleMarkup(seed, { vertical, className: vertical ? 'ink-rule ink-rule--v' : 'ink-rule' }));
}

/** Install the shared, invisible SVG definitions once. */
export function installSvgDefs(parent) {
  const grain = grainDataUrl();
  const defs = svg(`<svg class="ui-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">
  <defs>
    <pattern id="ui-grain" patternUnits="userSpaceOnUse" width="256" height="256">
      ${grain ? `<image href="${grain}" width="256" height="256"/>` : ''}
    </pattern>
    <radialGradient id="ui-smudge">
      <stop offset="0" stop-color="#3b2614" stop-opacity=".16"/>
      <stop offset=".55" stop-color="#3b2614" stop-opacity=".06"/>
      <stop offset="1" stop-color="#3b2614" stop-opacity="0"/>
    </radialGradient>
    <filter id="ui-wobble" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
</svg>`);
  parent.prepend(defs);
  return defs;
}
