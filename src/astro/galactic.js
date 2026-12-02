// Galactic coordinates (l, b) relative to the J2000 equatorial frame.
import { raDecToVector, vectorToRaDec } from './coords.js';

const D2R = Math.PI / 180;

export const NORTH_GALACTIC_POLE = { raDeg: 192.859, decDeg: 27.128 };
export const GALACTIC_CENTER = { raDeg: 266.405, decDeg: -28.936 };

function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/**
 * Galactic basis vectors expressed in the equatorial frame: x toward the galactic center,
 * z toward the north galactic pole, y = z cross x (l = 90, toward Cygnus). The rounded
 * catalog directions are re-orthogonalized so the basis is exactly orthonormal.
 */
export function galacticBasis() {
  const z = raDecToVector(NORTH_GALACTIC_POLE.raDeg, NORTH_GALACTIC_POLE.decDeg);
  const c = raDecToVector(GALACTIC_CENTER.raDeg, GALACTIC_CENTER.decDeg);
  const dot = c[0] * z[0] + c[1] * z[1] + c[2] * z[2];
  const x = normalize([c[0] - dot * z[0], c[1] - dot * z[1], c[2] - dot * z[2]]);
  const y = cross(z, x);
  return { x, y, z };
}

/** Row-major 3x3 matrix taking equatorial vectors to galactic vectors. */
export function equatorialToGalacticRows() {
  const { x, y, z } = galacticBasis();
  return [...x, ...y, ...z];
}

/** Galactic (l, b) in degrees to J2000 RA/Dec in degrees. */
export function galacticToEquatorial(lDeg, bDeg) {
  const { x, y, z } = galacticBasis();
  const l = lDeg * D2R;
  const b = bDeg * D2R;
  const g = [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)];
  const v = [0, 1, 2].map((i) => x[i] * g[0] + y[i] * g[1] + z[i] * g[2]);
  return vectorToRaDec(v);
}
