// Pure geometry of the rock shelter, parameterized by direction from the (fixed) eye.
// Because the camera never translates, "the point of the vault in direction d" is exactly
// what the painted-star mapping and the mouth test need.
import { fbm3 } from './util/random.js';

const D2R = Math.PI / 180;

function wrap180(deg) {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

/**
 * @param {object} cfg  config.shelter
 * @param {number} eyeHeight
 */
export function createShelterShape(cfg, eyeHeight) {
  const R = cfg.radius;
  const H = cfg.height;
  const halfWidth = cfg.openingWidthDeg / 2;

  /** Distance from the eye to the rock along a unit world direction [x, y, z]. */
  function distance(d) {
    const [dx, dy, dz] = d;
    const a = (dx * dx + dz * dz) / (R * R) + (dy * dy) / (H * H);
    const b = (2 * eyeHeight * dy) / (H * H);
    const c = (eyeHeight * eyeHeight) / (H * H) - 1;
    let t = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    // Large lumps and smaller knobs of the rock.
    t += cfg.lumpAmplitude * fbm3(dx * 1.6 + 4.1, dy * 1.6, dz * 1.6 - 2.3, 3);
    t += cfg.detailAmplitude * fbm3(dx * 6.5, dy * 6.5 + 7.7, dz * 6.5, 3);
    // Bedding ledges on the walls: an asymmetric sawtooth in height gives small overhangs.
    const y = eyeHeight + t * dy;
    const s = y * 1.6 + 0.3 * fbm3(dx * 3, 0, dz * 3, 2);
    const f = s - Math.floor(s);
    const saw = f < 0.82 ? f / 0.82 : (1 - f) / 0.18;
    t += 0.07 * (saw - 0.5) * (1 - Math.abs(dy));
    return terrace(t, d);
  }

  /**
   * Stepped bedding facets on the ceiling: the rock has spalled along slightly tilted bedding
   * planes, leaving a few overlapping flat ledges. Terraces the height of upward-looking
   * points (blended out toward the walls) so the surface stays continuous.
   */
  function terrace(t, d) {
    const [dx, dy, dz] = d;
    if (dy < 0.25 || !cfg.facetStepM) return t;
    const y = eyeHeight + t * dy;
    // Gently tilted, wavy bedding planes.
    const tilt = 0.06 * dx - 0.04 * dz + 0.05 * fbm3(dx * 1.2 + 9, 0, dz * 1.2, 2);
    const s = (y + tilt) / cfg.facetStepM;
    const k = Math.floor(s);
    const f = s - k;
    const flat = cfg.facetFlatness;
    const riser = f < flat ? 0 : smooth((f - flat) / (1 - flat));
    const yT = (k + riser + flat * 0.5) * cfg.facetStepM - tilt;
    const blend = smooth((dy - 0.25) / 0.3) * 0.85;
    const yFinal = y + (yT - y) * blend;
    return (yFinal - eyeHeight) / dy;
  }

  /**
   * 0..1 occlusion estimate: recesses (rock pushed away by the lump noise) and the
   * wall-floor junction receive less bounced light.
   */
  function cavity(d) {
    const [dx, dy, dz] = d;
    const lump = fbm3(dx * 1.6 + 4.1, dy * 1.6, dz * 1.6 - 2.3, 3);
    const detail = fbm3(dx * 6.5, dy * 6.5 + 7.7, dz * 6.5, 3);
    const recess = Math.max(0, Math.min(1, 0.5 + lump * 1.1 + detail * 0.6));
    const junction = Math.max(0, Math.min(1, (0.05 - dy) / 0.25));
    return Math.min(1, recess * 0.55 + junction * 0.6);
  }

  /** World point of the rock in direction d. */
  function point(d) {
    const t = distance(d);
    return [d[0] * t, eyeHeight + d[1] * t, d[2] * t];
  }

  /** Surface normal facing the eye, from finite differences of the surface. */
  function normal(d) {
    const p = point(d);
    const helper = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const t1 = norm(cross(d, helper));
    const t2 = cross(d, t1);
    const e = 0.004;
    const p1 = point(norm([d[0] + t1[0] * e, d[1] + t1[1] * e, d[2] + t1[2] * e]));
    const p2 = point(norm([d[0] + t2[0] * e, d[1] + t2[1] * e, d[2] + t2[2] * e]));
    let n = norm(cross(sub(p1, p), sub(p2, p)));
    if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0) n = [-n[0], -n[1], -n[2]];
    return n;
  }

  /**
   * Altitude (degrees) of the lip of the mouth at an azimuth: an irregular arch whose legs
   * reach below the floor at the sides of the opening. Outside the opening: -90 (no cut).
   */
  function lipAltitudeDeg(azDeg) {
    const off = wrap180(azDeg - cfg.openingAzimuthDeg);
    const x = off / halfWidth;
    if (Math.abs(x) >= 1) return -90;
    const arch = Math.pow(1 - x * x, 0.32);
    const ragged = cfg.lipIrregularityDeg * (0.65 * fbm3(azDeg * 0.07, 1.3, 0, 3) + 0.35 * fbm3(azDeg * 0.31, 5.1, 0, 2));
    return -16 + (cfg.openingHeightDeg + 16) * arch + ragged * arch;
  }

  /** True when the rock does not cover this world direction (it looks out of the mouth). */
  function isOpen(d) {
    const az = Math.atan2(d[0], -d[2]) / D2R;
    const alt = Math.asin(Math.max(-1, Math.min(1, d[1]))) / D2R;
    return alt < lipAltitudeDeg(az);
  }

  /**
   * Approximate state of the burn-away in direction d at a ceiling visibility (1 = rock whole):
   * positive where rock remains, negative where it has burned through. Mirrors the dissolve
   * field of the shader (zenith term plus the mean of its noise) so labels and picking follow
   * the visible front within a few degrees.
   */
  function rockMargin(d, visibility) {
    if (visibility >= 1) return 1;
    if (visibility <= 0) return -1;
    const zenithFrac = Math.acos(Math.max(-1, Math.min(1, d[1]))) / (Math.PI / 2);
    const front = -0.08 + 1.3 * (1 - visibility);
    return zenithFrac * 0.7 + 0.15 - front;
  }

  /** True when the rock (whole or partly burned) hides the sky in direction d. */
  function rockCovers(d, visibility) {
    return !isOpen(d) && rockMargin(d, visibility) > -0.1;
  }

  /** World direction for a ceiling plan position (x east, y north, -1..1). */
  function planDirection(x, y) {
    const r = Math.min(1, Math.hypot(x, y));
    const az = Math.atan2(x, y);
    const zen = r * cfg.paintMaxZenithDeg * D2R;
    return [Math.sin(zen) * Math.sin(az), Math.cos(zen), -Math.sin(zen) * Math.cos(az)];
  }

  return { distance, point, normal, cavity, lipAltitudeDeg, isOpen, planDirection, rockMargin, rockCovers };
}

function smooth(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function norm(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
