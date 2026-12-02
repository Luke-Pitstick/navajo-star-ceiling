// Generates the painted star field for the reconstructed ceiling.
//
// No measured plan of the Many Stars ceiling has been published, so the layout is a labelled
// modelling choice with these source-consistent properties:
// - an irregular scatter with denser patches, never arranged into constellations;
// - white stars on the smoke-blackened zones, black stars on bare rock, with a little mixing
//   where the two meet (Krupp 2015 for the two fields; archive photographs for the mixing);
// - crosses in both + and x orientations, 8 to 13 cm across.
// Coordinates are the ceiling plan frame from src/contract.js: x east, y north, unit disc.

/** Deterministic pseudo-random generator so the ceiling is identical on every load. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

const MAX_RADIUS = 0.93;
const MIN_SPACING = 0.035;
// The shelter mouth opens to the south-east, where there is no rock to paint on.
const MOUTH_CENTER_AZIMUTH_DEG = 135;
const MOUTH_HALF_WIDTH_DEG = 68;
const MOUTH_INNER_RADIUS = 0.5;

/** True where the plan position falls in the open mouth of the shelter. */
export function isInShelterMouth(x, y) {
  const radius = Math.hypot(x, y);
  if (radius <= MOUTH_INNER_RADIUS) return false;
  const azimuthDeg = (Math.atan2(x, y) * 180) / Math.PI;
  const offset = Math.abs(((azimuthDeg - MOUTH_CENTER_AZIMUTH_DEG + 540) % 360) - 180);
  return offset < MOUTH_HALF_WIDTH_DEG;
}

function sootDepth(x, y, sootPatches) {
  let depth = -Infinity;
  for (const patch of sootPatches) {
    depth = Math.max(depth, patch.radius - Math.hypot(x - patch.x, y - patch.y));
  }
  return depth;
}

/**
 * @param {{count:number, seed:number, sootPatches:{x:number,y:number,radius:number}[]}} options
 * @returns {import('../contract.js').PaintedStar[]}
 */
export function buildPaintedCeiling({ count, seed, sootPatches }) {
  const rand = mulberry32(seed);
  const clusters = Array.from({ length: 9 }, () => ({
    x: (rand() * 2 - 1) * 0.75,
    y: (rand() * 2 - 1) * 0.75,
    spread: 0.1 + rand() * 0.14,
  }));
  // Extra density on the blackened zones, where the photographs show the most stars.
  for (const patch of sootPatches) {
    clusters.push({ x: patch.x, y: patch.y, spread: patch.radius * 0.55 });
    clusters.push({ x: patch.x, y: patch.y, spread: patch.radius * 0.55 });
  }

  const stars = [];
  let attempts = 0;
  while (stars.length < count && attempts < count * 400) {
    attempts += 1;
    let x;
    let y;
    if (rand() < 0.3) {
      x = rand() * 2 - 1;
      y = rand() * 2 - 1;
    } else {
      const cluster = clusters[Math.floor(rand() * clusters.length)];
      x = cluster.x + gaussian(rand) * cluster.spread;
      y = cluster.y + gaussian(rand) * cluster.spread;
    }
    if (Math.hypot(x, y) > MAX_RADIUS || isInShelterMouth(x, y)) continue;
    if (stars.some((s) => Math.hypot(s.x - x, s.y - y) < MIN_SPACING)) continue;

    const depth = sootDepth(x, y, sootPatches);
    const onSoot = depth > 0;
    const nearSeam = Math.abs(depth) < 0.07;
    const strayChance = nearSeam ? 0.22 : 0.04;
    const stray = rand() < strayChance;
    const color = onSoot !== stray ? 'white' : 'black';

    stars.push({
      x: Number(x.toFixed(3)),
      y: Number(y.toFixed(3)),
      color,
      size: Number((0.8 + rand() * 0.5).toFixed(2)),
      rotationDeg: Math.round((rand() < 0.5 ? 0 : 45) + (rand() * 2 - 1) * 9),
    });
  }
  return stars;
}
