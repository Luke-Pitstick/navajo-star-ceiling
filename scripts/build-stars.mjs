// Builds src/data/stars.json from the HYG star database (v4.1).
// Source: https://github.com/astronexus/HYG-Database (CC BY-SA 4.0)
// Usage: node scripts/build-stars.mjs <path-to-hygdata_v41.csv> [magLimit]
//
// Output: { meta, stars } where each star is
//   [hip, raDeg, decDeg, mag, colorIndex, properName]
// hip is 0 when the star has no Hipparcos number. Positions are J2000.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , csvPath, magLimitArg] = process.argv;
if (!csvPath) {
  console.error('Usage: node scripts/build-stars.mjs <hygdata_v41.csv> [magLimit]');
  process.exit(1);
}
const magLimit = Number(magLimitArg ?? 6.5);

function parseLine(line) {
  const out = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const lines = readFileSync(csvPath, 'utf8').split('\n');
const header = parseLine(lines[0]);
const col = Object.fromEntries(header.map((name, i) => [name, i]));
const round = (n, places) => Number(n.toFixed(places));

const stars = [];
for (let i = 1; i < lines.length; i++) {
  if (!lines[i]) continue;
  const f = parseLine(lines[i]);
  if (f[col.proper] === 'Sol') continue;
  const mag = Number(f[col.mag]);
  if (!Number.isFinite(mag) || mag > magLimit) continue;
  const raHours = Number(f[col.ra]);
  const dec = Number(f[col.dec]);
  const ci = f[col.ci] === '' ? 0.6 : Number(f[col.ci]);
  stars.push([
    f[col.hip] === '' ? 0 : Number(f[col.hip]),
    round(raHours * 15, 4),
    round(dec, 4),
    round(mag, 2),
    round(ci, 2),
    f[col.proper] || '',
  ]);
}
stars.sort((a, b) => a[3] - b[3]);

const payload = {
  meta: {
    source: 'HYG Database v4.1, https://github.com/astronexus/HYG-Database',
    license: 'CC BY-SA 4.0',
    epoch: 'J2000',
    magLimit,
    fields: ['hip', 'raDeg', 'decDeg', 'mag', 'colorIndex', 'properName'],
  },
  stars,
};
writeFileSync(new URL('../src/data/stars.json', import.meta.url), JSON.stringify(payload));
console.log(`Wrote ${stars.length} stars (mag <= ${magLimit})`);
