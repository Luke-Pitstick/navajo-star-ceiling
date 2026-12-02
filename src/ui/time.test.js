import { describe, expect, it } from 'vitest';
import { atNightMinutes, formatNightMinutes, formatSiteTime, nightPosition } from './time.js';

// The site clock is fixed at UTC-7, as briefed (see SITE_UTC_OFFSET_MINUTES in time.js).
describe('site time', () => {
  it('formats in UTC-7 whatever the visitor time zone', () => {
    expect(formatSiteTime(new Date('2026-12-02T04:05:00Z'))).toBe('9:05 pm');
    expect(formatSiteTime(new Date('2026-12-02T07:00:00Z'))).toBe('12:00 am');
  });

  it('places evening and after-midnight moments on the same night', () => {
    const evening = nightPosition(new Date('2026-12-02T04:00:00Z')); // 9 pm Dec 1
    const late = nightPosition(new Date('2026-12-02T10:00:00Z')); // 3 am Dec 2
    expect(evening).toEqual({ evening: { year: 2026, month: 12, day: 1 }, minutes: 180, isNight: true });
    expect(late).toEqual({ evening: { year: 2026, month: 12, day: 1 }, minutes: 540, isNight: true });
  });

  it('crosses month and year boundaries', () => {
    expect(nightPosition(new Date('2027-01-01T09:00:00Z')).evening).toEqual({ year: 2026, month: 12, day: 31 });
  });

  it('round-trips slider minutes', () => {
    const evening = { year: 2026, month: 3, day: 21 };
    const date = atNightMinutes(evening, 450);
    expect(nightPosition(date)).toEqual({ evening, minutes: 450, isNight: true });
    expect(formatNightMinutes(0)).toBe('6 pm');
    expect(formatNightMinutes(360)).toBe('12 am');
    expect(formatNightMinutes(720)).toBe('6 am');
  });
});
