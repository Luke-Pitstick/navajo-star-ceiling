import { Matrix4 } from 'three';
import { equatorialToWorldRows } from './coords.js';

/**
 * Matrix4 rotating the whole celestial sphere (built in the equatorial frame) into the
 * local world frame for an observer at latDeg with local sidereal time lstDeg.
 * @param {number} latDeg
 * @param {number} lstDeg
 * @param {Matrix4} [target]
 */
export function equatorialToWorldMatrix4(latDeg, lstDeg, target = new Matrix4()) {
  const m = equatorialToWorldRows(latDeg, lstDeg);
  return target.set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1);
}
