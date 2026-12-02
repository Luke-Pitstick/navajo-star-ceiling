// Time scales for a naked-eye sky. All inputs are UTC instants (Date or epoch ms).
// UTC is used in place of UT1 (|UT1 - UTC| < 0.9 s, about 0.004 deg of sky rotation).

export const MS_PER_DAY = 86400000;
export const JD_UNIX_EPOCH = 2440587.5;
export const JD_J2000 = 2451545.0;

/** @param {Date|number} date */
export function toEpochMs(date) {
  return typeof date === 'number' ? date : date.getTime();
}

/** Wraps an angle in degrees into [0, 360). */
export function wrap360(deg) {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

/** Wraps an angle in degrees into [-180, 180). */
export function wrap180(deg) {
  return wrap360(deg + 180) - 180;
}

/** Julian date of a UTC instant. */
export function julianDate(date) {
  return toEpochMs(date) / MS_PER_DAY + JD_UNIX_EPOCH;
}

/** Greenwich mean sidereal time in degrees (IAU 1982 expression, Meeus eq. 12.4). */
export function gmstDeg(date) {
  const d = julianDate(date) - JD_J2000;
  const t = d / 36525;
  return wrap360(280.46061837 + 360.98564736629 * d + 0.000387933 * t * t - (t * t * t) / 38710000);
}

/** Local mean sidereal time in degrees for an east-positive longitude. */
export function lstDeg(date, longitudeDeg) {
  return wrap360(gmstDeg(date) + longitudeDeg);
}

/**
 * Parses an ISO 8601 string (with offset) or passes a Date through. Returns epoch ms,
 * or NaN when the input cannot be understood.
 */
export function parseInstant(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return new Date(value).getTime();
  return NaN;
}
