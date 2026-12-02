// Winter storytelling season. In Diné tradition the sky stories are told only in winter; the site
// honors this by withholding seasonal stories outside the season. Judged by the visitor's real
// local date, never the simulated sky time.

/**
 * Pure check: is `date` (visitor's local calendar date) inside the inclusive season range?
 * The range may wrap the new year (e.g. October 1 to February 29).
 * @param {Date} date
 * @param {{start:{month:number, day:number}, end:{month:number, day:number}}|undefined} storySeason
 * @returns {boolean}
 */
export function isStorySeason(date, storySeason) {
  if (!storySeason || !storySeason.start || !storySeason.end) return true;
  const key = (month, day) => month * 100 + day;
  const today = key(date.getMonth() + 1, date.getDate());
  const start = key(storySeason.start.month, storySeason.start.day);
  const end = key(storySeason.end.month, storySeason.end.day);
  return start <= end ? today >= start && today <= end : today >= start || today <= end;
}

/**
 * Resolve the season for this visit. A `?season=on|off` query parameter overrides the real date,
 * for testing only (dev builds).
 * @param {Parameters<typeof isStorySeason>[1]} storySeason
 * @param {{now?:Date, search?:string, allowOverride?:boolean}} [opts]
 */
export function resolveStorySeason(storySeason, opts = {}) {
  const { now = new Date(), search = window.location.search, allowOverride = import.meta.env.DEV } = opts;
  if (allowOverride) {
    const forced = new URLSearchParams(search).get('season');
    if (forced === 'on') return true;
    if (forced === 'off') return false;
  }
  return isStorySeason(now, storySeason);
}

/**
 * The text a POI shows right now.
 * @param {import('../contract.js').Poi} poi
 * @param {boolean} inSeason
 */
/**
 * The paragraphs a guided-walk step shows right now.
 * @param {import('../contract.js').TourStep} step
 * @param {boolean} inSeason
 */
export function stepBody(step, inSeason) {
  if (!inSeason && step.offSeasonBody?.length) return step.offSeasonBody;
  return step.body || [];
}

export function seasonalView(poi, inSeason) {
  const withheld = Boolean(poi.seasonal) && !inSeason;
  return {
    withheld,
    summary: withheld ? poi.offSeasonSummary || '' : poi.summary,
    story: withheld ? [] : poi.story || [],
  };
}
