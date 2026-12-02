// Site clock. The only place that knows the site's UTC offset.
// The Navajo Nation observes daylight saving time, but to keep the sky controls simple the site is
// shown on Mountain Standard Time (UTC-7) all year and labelled "local time".

export const SITE_UTC_OFFSET_MINUTES = -7 * 60;

const MINUTE = 60 * 1000;
const NIGHT_START_HOUR = 18; // 6 pm
export const NIGHT_LENGTH_MINUTES = 12 * 60; // until 6 am

/** Calendar fields of a moment at the site. */
export function toSiteParts(date) {
  const shifted = new Date(date.getTime() + SITE_UTC_OFFSET_MINUTES * MINUTE);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

/** The moment for calendar fields at the site (fields may overflow; Date.UTC normalizes). */
export function fromSiteParts({ year, month, day, hour = 0, minute = 0 }) {
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - SITE_UTC_OFFSET_MINUTES * MINUTE);
}

function shiftedForFormat(date) {
  return new Date(date.getTime() + SITE_UTC_OFFSET_MINUTES * MINUTE);
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthDayFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

/** "9:05 pm" */
export function formatSiteTime(date) {
  const { hour, minute } = toSiteParts(date);
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

/** "Tue, December 1, 2026" */
export function formatSiteDate(date) {
  return dateFormat.format(shiftedForFormat(date));
}

/** "December 21" for a site-calendar month and day. */
export function formatMonthDay(month, day) {
  return monthDayFormat.format(new Date(Date.UTC(2001, month - 1, day)));
}

/**
 * Where a moment falls in "the night", 6 pm to 6 am.
 * @returns {{evening:{year:number,month:number,day:number}, minutes:number, isNight:boolean}}
 *   evening: the calendar date the night began on; minutes: 0..720 since 6 pm (clamped by day).
 */
export function nightPosition(date) {
  const p = toSiteParts(date);
  const minutesOfDay = p.hour * 60 + p.minute;
  const start = NIGHT_START_HOUR * 60;
  if (minutesOfDay >= start) {
    return { evening: pick(p), minutes: minutesOfDay - start, isNight: true };
  }
  const previous = toSiteParts(fromSiteParts({ ...p, day: p.day - 1, hour: 12 }));
  if (minutesOfDay < 6 * 60) {
    return { evening: pick(previous), minutes: minutesOfDay + 6 * 60, isNight: true };
  }
  // Daytime: the slider rests at the nearer end of the night.
  return minutesOfDay < 12 * 60
    ? { evening: pick(previous), minutes: NIGHT_LENGTH_MINUTES, isNight: false }
    : { evening: pick(p), minutes: 0, isNight: false };
}

function pick({ year, month, day }) {
  return { year, month, day };
}

/** The moment `minutes` after 6 pm on the given evening. */
export function atNightMinutes(evening, minutes) {
  return fromSiteParts({ ...evening, hour: NIGHT_START_HOUR, minute: minutes });
}

/** "6 pm" style label for a slider value in minutes since 6 pm. */
export function formatNightMinutes(minutes) {
  const total = (NIGHT_START_HOUR * 60 + minutes) % (24 * 60);
  const hour = Math.floor(total / 60);
  const minute = total % 60;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour < 12 ? 'am' : 'pm';
  return minute ? `${h12}:${String(minute).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`;
}

/** Parse anything setTime accepts into a Date. */
export function toDate(value) {
  return value instanceof Date ? value : new Date(value);
}
