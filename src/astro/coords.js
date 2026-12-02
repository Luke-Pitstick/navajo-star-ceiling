// Coordinate transforms between the equatorial frame (J2000 RA/Dec), the local horizon
// (altitude/azimuth) and the scene's world frame.
//
// Equatorial frame: unit vectors (cos d cos a, cos d sin a, sin d); X toward the March
// equinox, Z toward the north celestial pole.
// World frame: +X east, +Y up, -Z north. Azimuth 0 = north, 90 = east.
//
// Precession from J2000, nutation, aberration and refraction are deliberately ignored:
// together they move stars by well under half a degree for dates within a few decades
// of 2000, which is invisible at the angular scales the site works with.

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function wrap360(deg) {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

function clamp1(x) {
  return Math.max(-1, Math.min(1, x));
}

/** RA/Dec (degrees) to a unit vector in the equatorial frame. */
export function raDecToVector(raDeg, decDeg) {
  const a = raDeg * D2R;
  const d = decDeg * D2R;
  const c = Math.cos(d);
  return [c * Math.cos(a), c * Math.sin(a), Math.sin(d)];
}

/** Equatorial unit vector to RA/Dec in degrees. */
export function vectorToRaDec([x, y, z]) {
  const len = Math.hypot(x, y, z);
  return { raDeg: wrap360(Math.atan2(y, x) * R2D), decDeg: Math.asin(clamp1(z / len)) * R2D };
}

/** Equatorial (RA/Dec) to horizontal (alt/az) for a latitude and local sidereal time. */
export function equatorialToHorizontal(raDeg, decDeg, latDeg, lstDeg) {
  const h = (lstDeg - raDeg) * D2R;
  const d = decDeg * D2R;
  const p = latDeg * D2R;
  const sinAlt = Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(h);
  const altDeg = Math.asin(clamp1(sinAlt)) * R2D;
  // Azimuth measured from north through east.
  const y = -Math.cos(d) * Math.sin(h);
  const x = Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(h);
  return { altDeg, azDeg: wrap360(Math.atan2(y, x) * R2D) };
}

/** Horizontal (alt/az) to equatorial (RA/Dec) for a latitude and local sidereal time. */
export function horizontalToEquatorial(altDeg, azDeg, latDeg, lstDeg) {
  const h = altDeg * D2R;
  const A = azDeg * D2R;
  const p = latDeg * D2R;
  const sinDec = Math.sin(h) * Math.sin(p) + Math.cos(h) * Math.cos(p) * Math.cos(A);
  const decDeg = Math.asin(clamp1(sinDec)) * R2D;
  const y = -Math.cos(h) * Math.sin(A);
  const x = Math.sin(h) * Math.cos(p) - Math.cos(h) * Math.sin(p) * Math.cos(A);
  const hourAngleDeg = Math.atan2(y, x) * R2D;
  return { raDeg: wrap360(lstDeg - hourAngleDeg), decDeg };
}

/** Alt/az (degrees) to a world-frame unit vector. */
export function altAzToWorld(altDeg, azDeg) {
  const h = altDeg * D2R;
  const A = azDeg * D2R;
  const c = Math.cos(h);
  return [c * Math.sin(A), Math.sin(h), -c * Math.cos(A)];
}

/** World-frame vector to alt/az in degrees. */
export function worldToAltAz([x, y, z]) {
  const len = Math.hypot(x, y, z);
  return { altDeg: Math.asin(clamp1(y / len)) * R2D, azDeg: wrap360(Math.atan2(x, -z) * R2D) };
}

/**
 * 3x3 rotation taking equatorial vectors to world vectors, as a row-major array of 9.
 * It is Rz(-LST) (equinox frame -> hour-angle frame, whose X points at the meridian on
 * the celestial equator and Y due east) followed by the tilt for the observer's latitude.
 */
export function equatorialToWorldRows(latDeg, lstDeg) {
  const p = latDeg * D2R;
  const t = lstDeg * D2R;
  const cp = Math.cos(p);
  const sp = Math.sin(p);
  const ct = Math.cos(t);
  const st = Math.sin(t);
  // Images of the hour-angle axes in the world frame (columns of the tilt matrix).
  const mx = [0, cp, sp]; // meridian/equator point, south and up
  const my = [1, 0, 0]; // east
  const mz = [0, sp, -cp]; // north celestial pole
  // Rz(-t) rows: [ct, st, 0], [-st, ct, 0], [0, 0, 1]
  const rows = [];
  for (let i = 0; i < 3; i++) {
    rows.push(
      mx[i] * ct - my[i] * st,
      mx[i] * st + my[i] * ct,
      mz[i],
    );
  }
  return rows;
}

/** Applies a row-major 3x3 matrix to a vector. */
export function applyRows(m, [x, y, z]) {
  return [
    m[0] * x + m[1] * y + m[2] * z,
    m[3] * x + m[4] * y + m[5] * z,
    m[6] * x + m[7] * y + m[8] * z,
  ];
}

/** Transpose of a row-major 3x3 matrix (its inverse for rotations). */
export function transposeRows(m) {
  return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
}

/** Angular distance in degrees between two unit vectors. */
export function angleBetweenDeg(a, b) {
  const cross = Math.hypot(
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  );
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return Math.atan2(cross, dot) * R2D;
}
