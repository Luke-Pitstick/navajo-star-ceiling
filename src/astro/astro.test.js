import { describe, expect, it } from 'vitest';
import * as Astronomy from 'astronomy-engine';
import {
  angleBetweenDeg,
  applyRows,
  altAzToWorld,
  equatorialToGalacticRows,
  equatorialToHorizontal,
  equatorialToWorldMatrix4,
  equatorialToWorldRows,
  galacticToEquatorial,
  gmstDeg,
  horizontalToEquatorial,
  julianDate,
  lstDeg,
  raDecToVector,
  vectorToRaDec,
  worldToAltAz,
  wrap180,
} from './index.js';
import { Vector3 } from 'three';

const SITE = { lat: 36.15, lon: -109.45 };

// J2000 positions (degrees) of bright stars spread over the sky.
const STARS = {
  Polaris: [37.9546, 89.2641],
  Sirius: [101.2872, -16.7161],
  Vega: [279.2346, 38.7837],
  Arcturus: [213.9154, 19.1824],
  Capella: [79.1723, 45.998],
  Antares: [247.3519, -26.432],
  Betelgeuse: [88.7929, 7.4071],
  Fomalhaut: [344.4126, -29.6222],
};

const DATES = [
  new Date('2026-12-01T21:00:00-07:00'),
  new Date('2027-06-21T03:30:00Z'),
  new Date('2025-03-14T11:15:00Z'),
];

/** True topocentric alt/az from astronomy-engine, without refraction. */
function referenceAltAz(raDeg, decDeg, date) {
  const time = Astronomy.MakeTime(date);
  const j2000 = Astronomy.VectorFromSphere(new Astronomy.Spherical(decDeg, raDeg, 1), time);
  const ofDate = Astronomy.EquatorFromVector(
    Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(time), j2000),
  );
  const observer = new Astronomy.Observer(SITE.lat, SITE.lon, 1900);
  const hor = Astronomy.Horizon(date, observer, ofDate.ra, ofDate.dec);
  return { altDeg: hor.altitude, azDeg: hor.azimuth };
}

/** Angular separation of two alt/az positions (robust near the zenith). */
function sepDeg(a, b) {
  return angleBetweenDeg(altAzToWorld(a.altDeg, a.azDeg), altAzToWorld(b.altDeg, b.azDeg));
}

describe('time', () => {
  it('computes the Julian date of J2000.0', () => {
    expect(julianDate(new Date('2000-01-01T12:00:00Z'))).toBeCloseTo(2451545.0, 9);
  });

  it('matches astronomy-engine sidereal time within 0.01 deg', () => {
    // astronomy-engine returns apparent sidereal time; the difference from mean sidereal
    // time (the equation of the equinoxes) is at most about 1.2 s = 0.005 deg.
    for (const date of [...DATES, new Date('1999-07-04T00:00:00Z')]) {
      const reference = Astronomy.SiderealTime(date) * 15;
      expect(Math.abs(wrap180(gmstDeg(date) - reference))).toBeLessThan(0.01);
    }
  });

  it('adds the east-positive longitude for local sidereal time', () => {
    const date = DATES[0];
    expect(wrap180(lstDeg(date, SITE.lon) - gmstDeg(date) - SITE.lon)).toBeCloseTo(0, 9);
  });
});

describe('horizontal coordinates', () => {
  it('keeps Polaris within 1 deg of the latitude at any time', () => {
    const [ra, dec] = STARS.Polaris;
    for (let hour = 0; hour < 48; hour++) {
      const date = new Date(Date.UTC(2026, 11, 1) + hour * 3600e3 * 7.3);
      const { altDeg } = equatorialToHorizontal(ra, dec, SITE.lat, lstDeg(date, SITE.lon));
      expect(Math.abs(altDeg - SITE.lat)).toBeLessThan(1);
    }
  });

  it('agrees with astronomy-engine within 0.6 deg (precession, nutation and refraction ignored)', () => {
    for (const date of DATES) {
      const lst = lstDeg(date, SITE.lon);
      for (const [name, [ra, dec]] of Object.entries(STARS)) {
        const ours = equatorialToHorizontal(ra, dec, SITE.lat, lst);
        const ref = referenceAltAz(ra, dec, date);
        const sep = sepDeg(ours, ref);
        expect(sep, `${name} at ${date.toISOString()}`).toBeLessThan(0.6);
      }
    }
  });

  it('round-trips equatorial -> horizontal -> equatorial', () => {
    for (const [ra, dec] of Object.values(STARS)) {
      const { altDeg, azDeg } = equatorialToHorizontal(ra, dec, SITE.lat, 123.4);
      const back = horizontalToEquatorial(altDeg, azDeg, SITE.lat, 123.4);
      expect(angleBetweenDeg(raDecToVector(ra, dec), raDecToVector(back.raDeg, back.decDeg))).toBeLessThan(1e-8);
    }
  });

  it('round-trips RA/Dec through unit vectors', () => {
    const v = raDecToVector(305, 40);
    const { raDeg, decDeg } = vectorToRaDec(v);
    expect(raDeg).toBeCloseTo(305, 9);
    expect(decDeg).toBeCloseTo(40, 9);
  });
});

describe('equatorial to world rotation', () => {
  it('maps star vectors to the same alt/az as the spherical formulas', () => {
    const lst = lstDeg(DATES[0], SITE.lon);
    const rows = equatorialToWorldRows(SITE.lat, lst);
    const m4 = equatorialToWorldMatrix4(SITE.lat, lst);
    for (const [ra, dec] of Object.values(STARS)) {
      const expected = equatorialToHorizontal(ra, dec, SITE.lat, lst);
      const world = applyRows(rows, raDecToVector(ra, dec));
      expect(sepDeg(worldToAltAz(world), expected)).toBeLessThan(1e-8);
      const v = new Vector3(...raDecToVector(ra, dec)).applyMatrix4(m4);
      expect(sepDeg(worldToAltAz([v.x, v.y, v.z]), expected)).toBeLessThan(1e-6);
    }
  });

  it('puts the celestial pole due north at the latitude altitude', () => {
    const world = applyRows(equatorialToWorldRows(SITE.lat, 77), [0, 0, 1]);
    const { altDeg, azDeg } = worldToAltAz(world);
    expect(altDeg).toBeCloseTo(SITE.lat, 9);
    expect(Math.abs(wrap180(azDeg))).toBeLessThan(1e-9);
  });

  it('is a proper rotation (orthonormal, determinant +1)', () => {
    const m = equatorialToWorldRows(SITE.lat, 200);
    const det =
      m[0] * (m[4] * m[8] - m[5] * m[7]) -
      m[1] * (m[3] * m[8] - m[5] * m[6]) +
      m[2] * (m[3] * m[7] - m[4] * m[6]);
    expect(det).toBeCloseTo(1, 12);
  });
});

describe('galactic coordinates', () => {
  it('maps l = 0, b = 0 to the galactic center', () => {
    const { raDeg, decDeg } = galacticToEquatorial(0, 0);
    expect(raDeg).toBeCloseTo(266.405, 1);
    expect(decDeg).toBeCloseTo(-28.936, 1);
  });

  it('maps b = 90 to the north galactic pole', () => {
    const { raDeg, decDeg } = galacticToEquatorial(0, 90);
    expect(decDeg).toBeCloseTo(27.128, 6);
    expect(raDeg).toBeCloseTo(192.859, 4);
  });

  it('puts l = 90 in Cygnus (RA ~318.0, Dec ~+48.3)', () => {
    const { raDeg, decDeg } = galacticToEquatorial(90, 0);
    expect(Math.abs(raDeg - 318.0)).toBeLessThan(0.3);
    expect(Math.abs(decDeg - 48.33)).toBeLessThan(0.3);
  });

  it('inverts with the equatorial-to-galactic matrix', () => {
    const m = equatorialToGalacticRows();
    const { raDeg, decDeg } = galacticToEquatorial(123, -17);
    const g = applyRows(m, raDecToVector(raDeg, decDeg));
    const l = (Math.atan2(g[1], g[0]) * 180) / Math.PI;
    const b = (Math.asin(g[2]) * 180) / Math.PI;
    expect(l).toBeCloseTo(123, 8);
    expect(b).toBeCloseTo(-17, 8);
  });
});
