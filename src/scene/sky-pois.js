// Resolves sky POIs from the content into equatorial geometry: member stars, line segments,
// anchor direction and angular extent. Driven entirely by the data.
import { angleBetweenDeg, raDecToVector } from '../astro/coords.js';

function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/**
 * @param {import('../contract.js').Poi[]} pois
 * @param {(hip:number) => (Array|undefined)} lookupStar  catalog row by HIP
 * @param {{defaultExtentDeg:number, minExtentDeg:number}} cfg
 */
export function resolveSkyPois(pois, lookupStar, cfg) {
  const models = [];
  for (const poi of pois) {
    if (poi.layer !== 'sky') continue;
    const stars = [];
    for (const hip of poi.stars ?? []) {
      const row = lookupStar(hip);
      if (!row) {
        console.warn(`[scene] POI "${poi.id}": HIP ${hip} is not in the star catalog; skipped.`);
        continue;
      }
      stars.push({ hip, mag: row[3], vec: raDecToVector(row[1], row[2]) });
    }
    const vectorOf = (hip) => {
      const row = lookupStar(hip);
      return row ? raDecToVector(row[1], row[2]) : null;
    };
    const lines = [];
    for (const pair of poi.lines ?? []) {
      const a = vectorOf(pair[0]);
      const b = vectorOf(pair[1]);
      if (!a || !b) {
        console.warn(`[scene] POI "${poi.id}": line ${pair.join('-')} references a missing star; skipped.`);
        continue;
      }
      lines.push([a, b]);
    }

    let anchor = null;
    if (poi.anchor && Number.isFinite(poi.anchor.raDeg) && Number.isFinite(poi.anchor.decDeg)) {
      anchor = raDecToVector(poi.anchor.raDeg, poi.anchor.decDeg);
    } else if (stars.length) {
      const sum = stars.reduce((acc, s) => [acc[0] + s.vec[0], acc[1] + s.vec[1], acc[2] + s.vec[2]], [0, 0, 0]);
      anchor = normalize(sum);
    }
    if (!anchor) {
      console.warn(`[scene] Sky POI "${poi.id}" has no resolvable stars and no anchor; skipped.`);
      continue;
    }

    let extentDeg = Number.isFinite(poi.extentDeg) ? poi.extentDeg : 0;
    if (!extentDeg) {
      for (let i = 0; i < stars.length; i++) {
        for (let j = i + 1; j < stars.length; j++) {
          extentDeg = Math.max(extentDeg, angleBetweenDeg(stars[i].vec, stars[j].vec));
        }
      }
      if (!extentDeg) extentDeg = cfg.defaultExtentDeg;
    }
    extentDeg = Math.max(extentDeg, cfg.minExtentDeg);

    models.push({ id: poi.id, poi, stars, lines, anchor, extentDeg });
  }
  return models;
}
