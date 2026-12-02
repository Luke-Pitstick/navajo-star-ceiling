// Procedural "hand-made" geometry: scissor-cut paper outlines, tapered ink strokes and painted
// crosses. Everything is seeded so shapes are stable between renders, and drawn as static SVG
// (no live displacement filters on large elements over the WebGL canvas).

export const INK = {
  soot: '#0d0b09',
  charcoal: '#1c1612',
  paper: '#c9b48a',
  paperEdge: '#a48c62',
  paperLight: '#d6c49b',
  clay: '#efe6d4',
  iron: '#9c3b22',
  ember: '#e8862e',
};

/** Deterministic PRNG. */
export function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n) => Math.round(n * 10) / 10;
const between = (rand, a, b) => a + (b - a) * rand();

function pathFrom(points, close = true) {
  return `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}${close ? 'Z' : ''}`;
}

/**
 * Scissor-cut rectangle: straight-ish segments with small changes of angle, slightly uneven
 * corners and the odd snipped corner.
 */
export function cutPaperPoints(w, h, rand, { amp = 1.4, step = 70, snip = 0.35 } = {}) {
  const corners = [
    [between(rand, -1.5, 1.5), between(rand, -1.5, 1.5)],
    [w + between(rand, -1.5, 1.5), between(rand, -1.5, 1.5)],
    [w + between(rand, -1.5, 1.5), h + between(rand, -1.5, 1.5)],
    [between(rand, -1.5, 1.5), h + between(rand, -1.5, 1.5)],
  ];
  const points = [];
  for (let i = 0; i < 4; i += 1) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const cut = rand() < snip ? between(rand, 3, 7) : 0;
    // Start of edge (after a possible snipped corner).
    const t0 = cut / len;
    points.push([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0]);
    const segments = Math.max(1, Math.round(len / step));
    for (let s = 1; s < segments; s += 1) {
      const t = (s + between(rand, -0.3, 0.3)) / segments;
      const off = between(rand, -amp, amp);
      points.push([a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off]);
    }
    const nextCut = rand() < snip ? between(rand, 3, 7) : 0;
    const t1 = 1 - nextCut / len;
    points.push([a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]);
  }
  return points;
}

/**
 * A tapered ink stroke from p0 to p1 as a filled outline: slightly bowed, swelling in the middle,
 * overshooting its ends like a quick pen line.
 */
export function inkStroke(p0, p1, rand, { width = 1.8, overshoot = 4, bow = 1.2, wobble = 0.5 } = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const o0 = between(rand, overshoot * 0.2, overshoot);
  const o1 = between(rand, overshoot * 0.2, overshoot);
  const start = [p0[0] - ux * o0, p0[1] - uy * o0];
  const total = len + o0 + o1;
  const n = Math.max(6, Math.min(40, Math.round(total / 22)));
  const bowAmt = between(rand, -bow, bow);
  const phase = rand() * Math.PI * 2;
  const freq = between(rand, 1.5, 3.5);
  const left = [];
  const right = [];
  const w0 = width * between(rand, 0.85, 1.2);
  for (let i = 0; i <= n; i += 1) {
    const t = i / n;
    const along = t * total;
    const swell = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.08 - 0.04)));
    const half = (w0 * swell) / 2 + 0.15;
    const off = bowAmt * Math.sin(Math.PI * t) + wobble * Math.sin(phase + t * freq * Math.PI) * 0.6
      + between(rand, -wobble, wobble) * 0.35;
    const cx = start[0] + ux * along + nx * off;
    const cy = start[1] + uy * along + ny * off;
    left.push([cx + nx * half, cy + ny * half]);
    right.push([cx - nx * half, cy - ny * half]);
  }
  return pathFrom([...left, ...right.reverse()]);
}

/** Hand-inked frame: each side its own overshooting stroke, plus a light second pass. */
export function inkFrame(w, h, rand, { width = 1.8, overshoot = 5, inset = 0.5, secondPass = true } = {}) {
  const j = () => between(rand, -1.2, 1.2);
  const c = [
    [inset + j(), inset + j()],
    [w - inset + j(), inset + j()],
    [w - inset + j(), h - inset + j()],
    [inset + j(), h - inset + j()],
  ];
  const strokes = [];
  for (let i = 0; i < 4; i += 1) {
    strokes.push(inkStroke(c[i], c[(i + 1) % 4], rand, { width, overshoot, bow: Math.min(2, w / 200 + 0.6) }));
  }
  if (secondPass) {
    // A thinner, partial second pass on two sides gives the sketched, gone-over-twice look.
    const side = Math.floor(rand() * 4);
    for (const i of [side, (side + 2) % 4]) {
      const a = c[i];
      const b = c[(i + 1) % 4];
      const t0 = between(rand, 0.05, 0.3);
      const t1 = between(rand, 0.55, 0.95);
      const p = (t) => [a[0] + (b[0] - a[0]) * t + j() * 0.8, a[1] + (b[1] - a[1]) * t + j() * 0.8];
      strokes.push(inkStroke(p(t0), p(t1), rand, { width: width * 0.55, overshoot: 2, bow: 1 }));
    }
  }
  return strokes.join('');
}

/**
 * A painted four-pointed cross (a hand-stamped plus sign) in a 0..100 box. Two brush strokes with
 * slightly uneven arms, a little twist, blunt rounded ends.
 */
export function crossPath(seed) {
  const rand = rng(seed * 7 + 3);
  const cx = 50 + between(rand, -2, 2);
  const cy = 50 + between(rand, -2, 2);
  const tilt = between(rand, -5, 5) * (Math.PI / 180);
  const stroke = (angle) => {
    const a = angle + tilt + between(rand, -0.05, 0.05);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const nx = -uy;
    const ny = ux;
    const la = between(rand, 33, 45);
    const lb = between(rand, 33, 45);
    const w = between(rand, 15, 19);
    const n = 10;
    const left = [];
    const right = [];
    const bend = between(rand, -2.2, 2.2);
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const along = -la + t * (la + lb);
      // Brush: full at the centre, narrowing toward the tips, with a slight swell near each end.
      const taper = 1 - 0.38 * Math.abs(2 * t - 1) ** 1.6;
      const half = (w * taper * between(rand, 0.92, 1.08)) / 2;
      const off = bend * Math.sin(Math.PI * t);
      const px = cx + ux * along + nx * off;
      const py = cy + uy * along + ny * off;
      left.push([px + nx * half, py + ny * half]);
      right.push([px - nx * half, py - ny * half]);
    }
    // Rounded, slightly lopsided tips.
    const tip = (t, sign) => {
      const along = sign > 0 ? lb + between(rand, 2, 4) : -la - between(rand, 2, 4);
      const off = between(rand, -1.5, 1.5);
      return [cx + ux * along + nx * off, cy + uy * along + ny * off];
    };
    return pathFrom([...left, tip(1, 1), ...right.reverse(), tip(0, -1)]);
  };
  return stroke(-Math.PI / 2) + stroke(0);
}

export const CROSS_VARIANTS = Array.from({ length: 9 }, (_, i) => crossPath(i + 1));

/** Markup for a painted cross. Trusted, generated geometry only. */
export function crossMarkup(variant = 0, { fill = 'currentColor', className = 'cross', halo = '' } = {}) {
  const d = CROSS_VARIANTS[Math.abs(variant) % CROSS_VARIANTS.length];
  const haloPath = halo
    ? `<path d="${d}" fill="${halo}" stroke="${halo}" stroke-width="14" stroke-linejoin="round" opacity=".55"/>`
    : '';
  return `<svg class="${className}" viewBox="-8 -8 116 116" aria-hidden="true" focusable="false">${haloPath}<path d="${d}" fill="${fill}"/></svg>`;
}

/** Data URI (for CSS) of a painted cross. */
export function crossDataUri(variant, fill, halo = '') {
  const markup = crossMarkup(variant, { fill, halo }).replace('class="cross" ', 'xmlns="http://www.w3.org/2000/svg" ');
  return `url("data:image/svg+xml,${encodeURIComponent(markup)}")`;
}

/**
 * A small inked paper tab as a 9-slice border-image source.
 * @returns {string} CSS url(...)
 */
export function tabDataUri(seed, { fill, ink, inkWidth = 2.3 }) {
  const W = 72;
  const H = 44;
  const rand = rng(seed);
  const paper = pathFrom(cutPaperPoints(W - 6, H - 6, rand, { amp: 0.9, step: 26, snip: 0.3 }).map(([x, y]) => [x + 3, y + 3]));
  const frame = inkFrame(W - 7, H - 7, rand, { width: inkWidth, overshoot: 3.2, inset: 0, secondPass: false });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path d="${paper}" fill="${fill}"/><g transform="translate(3.5 3.5)" fill="${ink}">${frame}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Paper grain texture, generated once as a PNG data URL. */
let grainUrl = '';
export function grainDataUrl() {
  if (grainUrl) return grainUrl;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const rand = rng(42);
  // Speckle: dark soot flecks and pale fibres.
  for (let i = 0; i < 2600; i += 1) {
    const dark = rand() < 0.62;
    ctx.fillStyle = dark
      ? `rgba(40, 28, 16, ${between(rand, 0.05, 0.16)})`
      : `rgba(246, 234, 206, ${between(rand, 0.06, 0.16)})`;
    const s = rand() < 0.92 ? between(rand, 0.6, 1.4) : between(rand, 1.6, 2.6);
    ctx.fillRect(rand() * size, rand() * size, s, s);
  }
  // Fibres.
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i += 1) {
    ctx.strokeStyle = rand() < 0.5 ? 'rgba(60, 42, 22, 0.08)' : 'rgba(250, 240, 214, 0.12)';
    ctx.lineWidth = between(rand, 0.4, 0.9);
    const x = rand() * size;
    const y = rand() * size;
    const a = rand() * Math.PI;
    const l = between(rand, 4, 14);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + between(rand, -2, 2), y + Math.sin(a) * l * 0.5 + between(rand, -2, 2), x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }
  grainUrl = canvas.toDataURL('image/png');
  return grainUrl;
}

/**
 * Markup for a paper panel background of size w x h (CSS px).
 * @param {number} w
 * @param {number} h
 * @param {number} seed
 * @param {{shadow?:number, tone?:'paper'|'light', torn?:boolean, idSuffix:string}} opts
 */
export function paperMarkup(w, h, seed, { shadow = 6, tone = 'paper', smudges = true, idSuffix }) {
  const rand = rng(seed);
  const pad = 10;
  const pts = cutPaperPoints(w, h, rand, { amp: Math.min(1.6, 0.6 + w / 600), step: between(rand, 55, 90) });
  const d = pathFrom(pts);
  const frame = inkFrame(w, h, rand, { width: 2.6, overshoot: 8 });
  const fill = tone === 'light' ? INK.paperLight : INK.paper;
  const clip = `ui-paper-clip-${idSuffix}`;
  // Smoke: a few soft soot stains, mostly toward the bottom edge (the side facing the fire).
  let stains = '';
  const count = 2 + Math.floor(rand() * 3);
  // The random numbers are drawn even without smudges, so the sheet's frame keeps its shape.
  for (let i = 0; i < count; i += 1) {
    const sx = between(rand, 0, w);
    const sy = rand() < 0.65 ? between(rand, h * 0.7, h) : between(rand, 0, h);
    const sr = between(rand, 40, 120);
    if (smudges) stains += `<ellipse cx="${r1(sx)}" cy="${r1(sy)}" rx="${r1(sr * 1.4)}" ry="${r1(sr)}" fill="url(#ui-smudge)"/>`;
  }
  return `<svg class="paper__svg" width="${w + pad * 2}" height="${h + pad * 2}" viewBox="${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}" aria-hidden="true" focusable="false">
<defs><clipPath id="${clip}"><path d="${d}"/></clipPath></defs>
${shadow ? `<path d="${d}" transform="translate(${shadow} ${shadow + 1})" fill="${INK.soot}" opacity=".72"/>` : ''}
<path d="${d}" fill="${fill}"/>
<g clip-path="url(#${clip})">
<rect x="0" y="0" width="${w}" height="${h}" fill="url(#ui-grain)"/>
${stains}
<path d="${d}" fill="none" stroke="${INK.paperEdge}" stroke-width="26" opacity=".32"/>
<path d="${d}" fill="none" stroke="${INK.paperEdge}" stroke-width="10" opacity=".55"/>
<path d="${d}" fill="none" stroke="#7d6744" stroke-width="3" opacity=".45"/>
</g>
<g fill="${INK.charcoal}">${frame}</g>
</svg>`;
}

/** Hand-drawn rule (one tapered ink stroke), stretched to its box by CSS. */
export function ruleMarkup(seed, { vertical = false, className = 'ink-rule' } = {}) {
  const rand = rng(seed);
  const len = 400;
  const d = vertical
    ? inkStroke([0, 4], [0, len - 4], rand, { width: 2, overshoot: 2, bow: 1.6, wobble: 0.9 })
    : inkStroke([4, 0], [len - 4, 0], rand, { width: 2, overshoot: 2, bow: 1.6, wobble: 0.9 });
  const box = vertical ? `-4 0 8 ${len}` : `0 -4 ${len} 8`;
  return `<svg class="${className}" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path fill="currentColor" d="${d}"/></svg>`;
}
