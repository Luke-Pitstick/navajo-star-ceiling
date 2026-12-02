import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import content from './content.js';
import { isInShelterMouth } from './painted-ceiling.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const catalog = JSON.parse(readFileSync(`${root}src/data/stars.json`, 'utf8'));
const hipNumbers = new Set(catalog.stars.map((star) => star[0]));
const poiIds = new Set(content.pois.map((poi) => poi.id));

describe('content integrity', () => {
  it('has unique poi ids', () => {
    expect(poiIds.size).toBe(content.pois.length);
  });

  it('references only stars that exist in the catalog', () => {
    for (const poi of content.pois) {
      for (const hip of poi.stars ?? []) expect(hipNumbers.has(hip), `${poi.id} star ${hip}`).toBe(true);
      for (const [a, b] of poi.lines ?? []) {
        expect(poi.stars, `${poi.id} line ${a}-${b}`).toEqual(expect.arrayContaining([a, b]));
      }
    }
  });

  it('gives every sky poi stars or an anchor, and a best time', () => {
    for (const poi of content.pois.filter((p) => p.layer === 'sky')) {
      expect((poi.stars?.length ?? 0) > 0 || Boolean(poi.anchor), poi.id).toBe(true);
      expect(Number.isNaN(new Date(poi.bestTime).getTime()), poi.id).toBe(false);
    }
  });

  it('cites only sources that exist, and cites at least one per poi', () => {
    for (const poi of content.pois) {
      expect(poi.sources.length, poi.id).toBeGreaterThan(0);
      for (const key of poi.sources) expect(content.sources[key], `${poi.id} -> ${key}`).toBeDefined();
    }
  });

  it('uses every listed source at least once', () => {
    const used = new Set(content.pois.flatMap((poi) => poi.sources));
    const background = new Set(['lee-et-al-2020', 'nps-canyon-de-chelly']);
    for (const key of Object.keys(content.sources)) {
      expect(used.has(key) || background.has(key), key).toBe(true);
    }
  });

  it('links only to pois that exist', () => {
    for (const poi of content.pois) {
      for (const id of poi.related ?? []) expect(poiIds.has(id), `${poi.id} -> ${id}`).toBe(true);
    }
    for (const step of content.tour) {
      for (const id of [step.poiId, step.waitForPoi, ...(step.highlight ?? [])]) {
        if (id) expect(poiIds.has(id), `${step.id} -> ${id}`).toBe(true);
      }
    }
  });

  it('points every image at a file that exists and credits it', () => {
    for (const poi of content.pois) {
      if (!poi.image) continue;
      expect(existsSync(`${root}public/${poi.image.src}`), poi.image.src).toBe(true);
      for (const field of ['alt', 'caption', 'credit', 'license', 'sourceUrl']) {
        expect(poi.image[field], `${poi.id} image ${field}`).toBeTruthy();
      }
    }
  });

  it('ships no image that is not credited in the content', () => {
    const credited = new Set(content.pois.filter((p) => p.image).map((p) => p.image.src));
    for (const folder of readdirSync(`${root}public/images`)) {
      for (const file of readdirSync(`${root}public/images/${folder}`)) {
        expect(credited.has(`images/${folder}/${file}`), `${folder}/${file}`).toBe(true);
      }
    }
  });

  it('provides off-season text for every seasonal poi', () => {
    for (const poi of content.pois.filter((p) => p.seasonal)) {
      expect(poi.offSeasonSummary, poi.id).toBeTruthy();
    }
  });

  it('never uses an em dash', () => {
    expect(JSON.stringify(content)).not.toContain('—');
  });
});

describe('painted ceiling', () => {
  const { paintedStars, sootPatches } = content.ceiling;

  it('generates the requested number of stars inside the rock', () => {
    expect(paintedStars).toHaveLength(260);
    for (const star of paintedStars) {
      expect(Math.hypot(star.x, star.y)).toBeLessThanOrEqual(0.93);
      expect(isInShelterMouth(star.x, star.y)).toBe(false);
    }
  });

  it('uses only black and white, with white mostly on soot', () => {
    const onSoot = (s) => sootPatches.some((p) => Math.hypot(s.x - p.x, s.y - p.y) < p.radius);
    const white = paintedStars.filter((s) => s.color === 'white');
    const black = paintedStars.filter((s) => s.color === 'black');
    expect(white.length + black.length).toBe(paintedStars.length);
    expect(white.filter(onSoot).length / white.length).toBeGreaterThan(0.85);
    expect(black.filter((s) => !onSoot(s)).length / black.length).toBeGreaterThan(0.85);
  });

  it('is deterministic', async () => {
    const { buildPaintedCeiling } = await import('./painted-ceiling.js');
    expect(buildPaintedCeiling({ count: 260, seed: 1864, sootPatches })).toEqual(paintedStars);
  });
});
