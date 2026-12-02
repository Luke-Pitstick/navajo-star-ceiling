// Development harness for the scene: wires createExperience to the placeholder content and
// adds a small debug panel exercising every API method and logging every event.
import baseContent from '../../data/content.js';
import starCatalog from '../../data/stars.json';
import { config } from '../config.js';
import { createExperience } from '../index.js';

const params = new URLSearchParams(location.search);
if (params.has('nofallback')) config.post.autoFallback = false;
if (params.has('nobloom')) config.post.bloom = false;

const content = baseContent;

const canvas = document.getElementById('scene');
const labelLayer = document.getElementById('labels');
const panel = document.getElementById('debug');

const experience = createExperience({ canvas, labelLayer, content, starCatalog });
window.__experience = experience;
window.__sceneConfig = config;

const EVENTS = ['progress', 'poi:hover', 'poi:click', 'background:click', 'time:change', 'ceiling:change', 'focus:change', 'user:look'];
const log = [];
const logEl = document.createElement('div');
logEl.id = 'log';
function addLog(line) {
  log.unshift(`${new Date().toISOString().slice(11, 19)} ${line}`);
  log.length = Math.min(log.length, 60);
  logEl.textContent = log.join('\n');
}
window.__events = [];
for (const name of EVENTS) {
  experience.on(name, (payload) => {
    window.__events.push({ name, payload, t: performance.now() });
    if (name === 'time:change') return; // too chatty for the panel
    addLog(`${name} ${JSON.stringify(payload)}`);
  });
}

experience.ready.then(
  () => addLog('ready'),
  (error) => addLog(`ready REJECTED: ${error.message}`),
);

function button(label, fn) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', fn);
  panel.appendChild(b);
}
function heading(text) {
  const h = document.createElement('div');
  h.textContent = text;
  h.style.margin = '6px 0 2px';
  h.style.color = '#fc9';
  panel.appendChild(h);
}

const toggle = document.createElement('button');
toggle.id = 'toggle';
toggle.textContent = 'debug';
toggle.addEventListener('click', () => panel.classList.toggle('collapsed'));
panel.appendChild(toggle);
if (params.has('hidepanel')) panel.classList.add('collapsed');

heading('Ceiling');
button('rock 1', () => experience.setCeilingVisibility(1));
button('rock 0', () => experience.setCeilingVisibility(0));
button('rock 0.5', () => experience.setCeilingVisibility(0.5));

heading('Focus');
for (const poi of content.pois) button(poi.id, () => experience.focusPoi(poi.id));
button('clearFocus', () => experience.clearFocus());
button('framing .68', () => experience.setFraming({ x: 0.68, y: 0.5 }));
button('framing .5', () => experience.setFraming({ x: 0.5, y: 0.5 }));

heading('Look');
button('north', () => experience.lookAt({ azimuthDeg: 0, altitudeDeg: 25, fovDeg: 75 }));
button('south', () => experience.lookAt({ azimuthDeg: 180, altitudeDeg: 25, fovDeg: 75 }));
button('up', () => experience.lookAt({ azimuthDeg: 0, altitudeDeg: 89.5, fovDeg: 80 }));
button('mouth', () => experience.lookAt({ azimuthDeg: 135, altitudeDeg: 8, fovDeg: 70 }));

heading('Time');
button('initial', () => experience.setTime(content.site.initialTime));
button('+6h', () => experience.setTime(new Date(experience.getTime().getTime() + 6 * 3600e3)));
button('rate 0', () => experience.setTimeRate(0));
button('rate 1', () => experience.setTimeRate(1));
button('rate 600', () => experience.setTimeRate(600));

heading('Misc');
button('highlight 3', () => experience.setHighlighted(['nahookos-biko', 'nahookos-bika', 'nahookos-biaad']));
button('highlight ceiling', () => experience.setHighlighted(['how-made']));
button('highlight none', () => experience.setHighlighted(null));
button('labels on', () => experience.setLabelsVisible(true));
button('labels off', () => experience.setLabelsVisible(false));
button('input on', () => experience.setInputEnabled(true));
button('input off', () => experience.setInputEnabled(false));
button('state', () => {
  const states = Object.fromEntries(content.pois.map((p) => [p.id, experience.getPoiState(p.id)]));
  console.log(states);
  addLog(`focused=${experience.getFocusedPoi()} ceiling=${experience.getCeilingVisibility().toFixed(2)} time=${experience.getTime().toISOString()}`);
});
button('dispose', () => experience.dispose());

panel.appendChild(logEl);

// Frame-time readout: average and 95th percentile of the frame interval over the last
// three seconds (capped by the display refresh), plus a synchronous GPU benchmark button.
const fps = document.createElement('div');
fps.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:10;font:11px/1.3 ui-monospace,monospace;color:#cfc;background:rgba(0,0,0,0.6);padding:4px 6px;border-radius:4px;pointer-events:none';
document.body.appendChild(fps);
const intervals = [];
let last = performance.now();
function sampleFrame(now) {
  intervals.push([now, now - last]);
  last = now;
  while (intervals.length && now - intervals[0][0] > 3000) intervals.shift();
  requestAnimationFrame(sampleFrame);
}
requestAnimationFrame(sampleFrame);
window.__frameStats = () => {
  const d = intervals.map((x) => x[1]).sort((a, b) => a - b);
  if (!d.length) return null;
  const avg = d.reduce((a, b) => a + b, 0) / d.length;
  return { avg: +avg.toFixed(2), p95: +d[Math.floor(d.length * 0.95)].toFixed(2), n: d.length };
};
setInterval(() => {
  const st = window.__frameStats();
  if (st) fps.textContent = `frame avg ${st.avg} ms  p95 ${st.p95} ms  dpr ${devicePixelRatio}`;
}, 500);
heading('Perf');
button('bench 60', () => addLog(`bench ${JSON.stringify(experience.__debug?.bench(60))}`));
