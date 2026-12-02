// Hand-cut paper backgrounds for panels, and the inked-tab images used by buttons.

import { INK, crossDataUri, paperMarkup, ruleMarkup, tabDataUri } from './ink.js';
import { svg } from './dom.js';

let counter = 0;

/**
 * Give an element a hand-cut paper background drawn as a static SVG behind its content. The
 * outline is regenerated (with the same seed) when the element changes size.
 * @param {HTMLElement} el
 * @param {{seed?:number, shadow?:number, tone?:'paper'|'light', smudges?:boolean}} [opts]
 */
export function attachPaper(el, { seed = 1, shadow = 6, tone = 'paper', smudges = true } = {}) {
  counter += 1;
  const idSuffix = `${counter}`;
  el.classList.add('has-paper');
  let current = null;
  let lastW = 0;
  let lastH = 0;
  let frame = 0;

  const draw = () => {
    frame = 0;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h || (w === lastW && h === lastH)) return;
    lastW = w;
    lastH = h;
    const node = svg(paperMarkup(w, h, seed, { shadow, tone, smudges, idSuffix }));
    // The panel's children may have been replaced wholesale since the last draw.
    if (current?.parentNode === el) current.replaceWith(node);
    else el.prepend(node);
    current = node;
  };

  const ro = new ResizeObserver(() => {
    if (!frame) frame = requestAnimationFrame(draw);
  });
  ro.observe(el);
  draw();
  return () => {
    ro.disconnect();
    current?.remove();
  };
}

const TAB_TONES = {
  paper: { fill: INK.paper, ink: INK.charcoal },
  warm: { fill: '#e0b47a', ink: INK.charcoal },
  light: { fill: INK.paperLight, ink: INK.charcoal },
  red: { fill: INK.iron, ink: INK.charcoal },
  ember: { fill: INK.ember, ink: INK.charcoal },
};

/**
 * Generate the inked tab shapes and the painted-cross images used from CSS and expose them as
 * custom properties: --tab-{tone} per [data-shape] and --cross-{n}-{color} on :root.
 */
export function installGeneratedStyles() {
  const rules = [];
  for (let shape = 0; shape < 3; shape += 1) {
    const decl = Object.entries(TAB_TONES)
      .map(([tone, colors]) => `--tab-${tone}: ${tabDataUri(101 + shape * 17, colors)};`)
      .join('');
    rules.push(shape === 0 ? `:root, [data-shape="0"] { ${decl} }` : `[data-shape="${shape}"] { ${decl} }`);
  }
  const crossColors = { clay: INK.clay, ember: INK.ember, iron: INK.iron, charcoal: INK.charcoal };
  const crossDecl = [];
  for (let v = 0; v < 3; v += 1) {
    for (const [name, fill] of Object.entries(crossColors)) {
      const halo = name === 'clay' || name === 'ember' ? INK.soot : '';
      crossDecl.push(`--cross-${v}-${name}: ${crossDataUri(v + 3, fill, halo)};`);
    }
  }
  const track = ruleMarkup(5)
    .replace('class="ink-rule" ', 'xmlns="http://www.w3.org/2000/svg" ')
    .replace('fill="currentColor"', `fill="${INK.charcoal}"`);
  crossDecl.push(`--ink-track: url("data:image/svg+xml,${encodeURIComponent(track)}");`);
  rules.push(`:root { ${crossDecl.join('')} }`);
  const style = document.createElement('style');
  style.dataset.ui = 'generated';
  style.textContent = rules.join('\n');
  document.head.append(style);
  return style;
}
