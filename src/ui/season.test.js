import { describe, expect, it } from 'vitest';
import content from '../data/content.js';
import { isStorySeason, resolveStorySeason, seasonalView, stepBody } from './season.js';

const season = { start: { month: 10, day: 1 }, end: { month: 2, day: 29 } };
const day = (y, m, d) => new Date(y, m - 1, d, 12);

describe('isStorySeason', () => {
  it('includes both ends of a range that wraps the new year', () => {
    expect(isStorySeason(day(2026, 10, 1), season)).toBe(true);
    expect(isStorySeason(day(2026, 12, 31), season)).toBe(true);
    expect(isStorySeason(day(2027, 1, 1), season)).toBe(true);
    expect(isStorySeason(day(2028, 2, 29), season)).toBe(true);
  });

  it('excludes the days just outside it', () => {
    expect(isStorySeason(day(2026, 9, 30), season)).toBe(false);
    expect(isStorySeason(day(2027, 3, 1), season)).toBe(false);
    expect(isStorySeason(day(2026, 7, 4), season)).toBe(false);
  });

  it('handles a range inside one year', () => {
    const summer = { start: { month: 6, day: 1 }, end: { month: 8, day: 31 } };
    expect(isStorySeason(day(2026, 7, 1), summer)).toBe(true);
    expect(isStorySeason(day(2026, 12, 1), summer)).toBe(false);
  });

  it('treats a missing season as always open', () => {
    expect(isStorySeason(day(2026, 7, 1), undefined)).toBe(true);
  });
});

describe('resolveStorySeason', () => {
  const july = day(2026, 7, 1);
  it('uses the real date without an override', () => {
    expect(resolveStorySeason(season, { now: july, search: '', allowOverride: true })).toBe(false);
  });
  it('honours ?season=on|off only when overrides are allowed', () => {
    expect(resolveStorySeason(season, { now: july, search: '?season=on', allowOverride: true })).toBe(true);
    expect(resolveStorySeason(season, { now: day(2026, 12, 1), search: '?season=off', allowOverride: true })).toBe(false);
    expect(resolveStorySeason(season, { now: july, search: '?season=on', allowOverride: false })).toBe(false);
  });
});

describe('seasonal text', () => {
  const poi = { summary: 'Story summary', story: ['A story'], seasonal: true, offSeasonSummary: 'Plain summary' };
  it('withholds seasonal stories out of season', () => {
    expect(seasonalView(poi, false)).toEqual({ withheld: true, summary: 'Plain summary', story: [] });
    expect(seasonalView(poi, true)).toEqual({ withheld: false, summary: 'Story summary', story: ['A story'] });
    expect(seasonalView({ ...poi, seasonal: false }, false).story).toEqual(['A story']);
  });
  it('swaps in offSeasonBody for tour steps out of season', () => {
    const step = { body: ['in'], offSeasonBody: ['out'] };
    expect(stepBody(step, false)).toEqual(['out']);
    expect(stepBody(step, true)).toEqual(['in']);
    expect(stepBody({ body: ['in'] }, false)).toEqual(['in']);
  });
  it('gives every seasonal POI in the content an off-season summary', () => {
    for (const p of content.pois.filter((x) => x.seasonal)) {
      expect(p.offSeasonSummary, p.id).toBeTruthy();
    }
  });
});
