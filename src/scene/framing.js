// Exact camera orientation (yaw/pitch, no roll) that puts a world direction at a given
// normalized screen position for a perspective camera.

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

/**
 * Solves for the camera yaw/pitch at which `target` (unit world vector) projects to the
 * framing point. The camera looks along -Z, rotation order YXZ (see camera-controls).
 *
 * With the framing point's camera-space ray d = (a, b, -1), pitch p must satisfy
 *   b cos p + sin p = |d| * target.y   ->   p = asin(|d| t.y / sqrt(1 + b^2)) - atan(b)
 * and the yaw then rotates the pitched ray's azimuth onto the target's azimuth.
 * Near the zenith there may be no solution with zero roll for an off-center framing point
 * (the zenith always projects onto the vertical center line); the horizontal and vertical
 * offsets are then reduced (bisection) until a valid solution exists, so the target lands
 * as close to the requested framing point as the camera allows.
 *
 * @returns {{azimuthDeg:number, altitudeDeg:number, offsetScale:number}}
 */
export function solveFraming({ target, fovDeg, aspect, framing, minPitchDeg, maxPitchDeg }) {
  const tanHalf = Math.tan((fovDeg * D2R) / 2);
  const targetAz = Math.atan2(target[0], -target[2]);
  const ty = Math.max(-1, Math.min(1, target[1]));

  const attempt = (scale) => {
    const fx = 0.5 + (framing.x - 0.5) * scale;
    const fy = 0.5 + (framing.y - 0.5) * scale;
    const a = (2 * fx - 1) * tanHalf * aspect;
    const b = (1 - 2 * fy) * tanHalf;
    const n = Math.hypot(a, b, 1);
    const k = (n * ty) / Math.hypot(1, b);
    if (Math.abs(k) > 1) return null;
    const p = Math.asin(k) - Math.atan(b);
    if (p * R2D < minPitchDeg - 1e-9 || p * R2D > maxPitchDeg + 1e-9) return null;
    // Pitched ray (camera yaw 0): Rx(p) * (a, b, -1).
    const vx = a;
    const vz = b * Math.sin(p) - Math.cos(p);
    const rayAz = Math.atan2(vx, -vz);
    return { azimuthDeg: wrap360((targetAz - rayAz) * R2D), altitudeDeg: p * R2D, offsetScale: scale };
  };

  const exact = attempt(1);
  if (exact) return exact;

  let lo = 0;
  let hi = 1;
  let best = attempt(0);
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const r = attempt(mid);
    if (r) {
      best = r;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  if (best) return best;
  // Even centered it is out of the pitch range: clamp pitch and face the target.
  const alt = Math.asin(ty) * R2D;
  return {
    azimuthDeg: wrap360(targetAz * R2D),
    altitudeDeg: Math.min(maxPitchDeg, Math.max(minPitchDeg, alt)),
    offsetScale: 0,
  };
}

function wrap360(deg) {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}
