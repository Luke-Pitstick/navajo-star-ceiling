// Hover/click picking of POIs by angular distance from the pointer ray. Sky figures are
// matched against their stars, line arcs and anchor; ceiling POIs by their marker; the
// fire by a proxy sphere. Among several matches the one closest relative to its own size
// wins, so a huge figure (the Milky Way) never swallows small ones.
import { angleBetweenDeg, applyRows, transposeRows } from '../astro/coords.js';

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** Angular distance (deg) from q to the great-circle arc a-b (all unit vectors). */
export function arcDistanceDeg(q, a, b) {
  const n = normalize(cross(a, b));
  const off = dot(q, n);
  const proj = normalize([q[0] - off * n[0], q[1] - off * n[1], q[2] - off * n[2]]);
  const ab = angleBetweenDeg(a, b);
  if (angleBetweenDeg(a, proj) + angleBetweenDeg(proj, b) <= ab + 1e-6) {
    return (Math.asin(Math.min(1, Math.abs(off))) * 180) / Math.PI;
  }
  return Math.min(angleBetweenDeg(q, a), angleBetweenDeg(q, b));
}

/**
 * @param {{skyModels:Array, markers:Array, fire:object|null, firePoiId:string|null,
 *   shape:object, config:object, eye:import('three').Vector3}} opts
 */
export function createPicker({ skyModels, markers, fire, firePoiId, shape, config, eye }) {
  const cfg = config.picking;

  /**
   * @param {{dir:number[], equatorialRows:number[], degPerPx:number, ceilingVisibility:number}} q
   *   dir = unit world direction of the pointer ray from the eye.
   * @returns {string|null}
   */
  function pick({ dir, equatorialRows, degPerPx, ceilingVisibility }) {
    let best = null;
    const consider = (id, score) => {
      if (!best || score < best.score) best = { id, score };
    };

    if (fire && firePoiId) {
      const c = fire.pickCenter;
      const oc = [c.x - eye.x, c.y - eye.y, c.z - eye.z];
      const along = dot(oc, dir);
      const perp2 = dot(oc, oc) - along * along;
      if (along > 0 && perp2 < fire.pickRadius * fire.pickRadius) consider(firePoiId, 0.05);
    }

    if (ceilingVisibility > 0) {
      for (const m of markers) {
        if (shape.rockMargin(m.dir, ceilingVisibility) <= 0.08) continue;
        const d = angleBetweenDeg(dir, m.dir);
        const dist = m.position.distanceTo(eye);
        const radiusDeg = (Math.atan((m.sizeM * 0.5) / dist) * 180) / Math.PI;
        const threshold = Math.max(radiusDeg, cfg.markerThresholdPx * degPerPx);
        if (d < threshold) consider(m.id, d / Math.max(radiusDeg * 2, 1));
      }
    }

    // The pointer may sit a little below a POI that grazes the horizon, so the pointer itself
    // only has to be near the horizon; each POI's anchor must be above the minimum altitude.
    const minSin = Math.sin((cfg.minSkyAltitudeDeg * Math.PI) / 180);
    const pointerNearSky = dir[1] > -0.02;
    if (pointerNearSky && !shape.rockCovers(dir, ceilingVisibility)) {
      const q = applyRows(transposeRows(equatorialRows), dir);
      const starThreshold = Math.max(cfg.starThresholdMinDeg, cfg.starThresholdPx * degPerPx);
      const lineThreshold = cfg.lineThresholdPx * degPerPx;
      for (const model of skyModels) {
        const anchorWorld = applyRows(equatorialRows, model.anchor);
        if (anchorWorld[1] <= minSin) continue;
        if (shape.rockCovers(anchorWorld, ceilingVisibility)) continue;
        let d = Infinity;
        for (const s of model.stars) {
          const ds = angleBetweenDeg(q, s.vec);
          if (ds < starThreshold) d = Math.min(d, ds);
        }
        for (const [a, b] of model.lines) {
          const dl = arcDistanceDeg(q, a, b);
          if (dl < lineThreshold) d = Math.min(d, dl);
        }
        const anchorThreshold = model.stars.length
          ? cfg.anchorThresholdPx * degPerPx
          : Math.max(cfg.anchorThresholdPx * degPerPx, model.extentDeg * cfg.anchorExtentFraction);
        const da = angleBetweenDeg(q, model.anchor);
        if (da < anchorThreshold) d = Math.min(d, da);
        if (d < Infinity) consider(model.id, d / Math.max(model.extentDeg, 2));
      }
    }

    return best ? best.id : null;
  }

  return { pick };
}
