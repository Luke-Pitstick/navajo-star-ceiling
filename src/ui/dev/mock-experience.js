// DEV ONLY. A stand-in for src/scene that implements the full Experience contract with a cheap
// 2D backdrop, so every UI path can be exercised before the real scene exists.
// Never import this from production code.
//
// URL options (ui-dev.html?...):
//   fail=1         experience.ready rejects (WebGL failure path)
//   slow=1         loading takes ~8 s
//   below=<id>     getPoiState reports this POI below the horizon
//   images=1       (see main-dev.js) attach a test picture to every other POI

const EVENTS = ['progress', 'poi:hover', 'poi:click', 'background:click', 'time:change', 'ceiling:change', 'focus:change', 'user:look'];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * @param {{canvas:HTMLCanvasElement, labelLayer:HTMLElement, content:any, options?:URLSearchParams}} opts
 */
export function createMockExperience({ canvas, labelLayer, content, options = new URLSearchParams() }) {
  const handlers = new Map(EVENTS.map((e) => [e, new Set()]));
  const emit = (event, payload) => handlers.get(event)?.forEach((fn) => fn(payload));
  const ctx2d = canvas.getContext('2d');
  const below = options.get('below');

  const state = {
    time: new Date(content.site.initialTime),
    rate: 1,
    ceiling: 1,
    focused: null,
    framing: { x: 0.5, y: 0.5 },
    highlighted: null,
    input: true,
    cam: { x: 0, y: 0, zoom: 1 },
    hover: null,
  };
  const anims = new Map();

  // World positions (CSS px at zoom 1, relative to the view centre).
  const rand = rng(9);
  const world = new Map();
  content.pois.forEach((poi, i) => {
    if (poi.layer === 'ceiling') {
      const p = poi.ceilingPosition || { x: 0, y: 0 };
      world.set(poi.id, { x: p.x * 420, y: -p.y * 260 - 60 });
    } else if (poi.layer === 'ground') {
      world.set(poi.id, { x: 40, y: 300 });
    } else {
      const a = (i / content.pois.length) * Math.PI * 2 + rand() * 0.6;
      const r = 160 + rand() * 260;
      world.set(poi.id, { x: Math.cos(a) * r * 1.4, y: Math.sin(a) * r * 0.7 - 90 });
    }
  });
  const stars = Array.from({ length: 520 }, () => ({ x: (rand() - 0.5) * 2600, y: (rand() - 0.5) * 1700, m: rand() }));

  // Labels, exactly as the contract's LABEL DOM.
  const labels = new Map();
  for (const poi of options.get('fail') ? [] : content.pois) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `poi-label poi-label--${poi.layer}`;
    b.dataset.poi = poi.id;
    const n = document.createElement('span');
    n.className = 'poi-label__navajo';
    n.textContent = poi.navajoName;
    const e = document.createElement('span');
    e.className = 'poi-label__english';
    e.textContent = poi.englishName;
    b.append(n, e);
    b.style.pointerEvents = 'auto';
    // As in src/scene/labels.js: pointer targets only; keyboard users reach POIs via the journal.
    b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true');
    b.addEventListener('click', () => {
      if (state.input) emit('poi:click', { id: poi.id });
    });
    b.addEventListener('mouseenter', () => {
      if (!state.input) return;
      state.hover = poi.id;
      emit('poi:hover', { id: poi.id });
    });
    b.addEventListener('mouseleave', () => {
      state.hover = null;
      emit('poi:hover', { id: null });
    });
    labelLayer.append(b);
    labels.set(poi.id, b);
  }

  // Animation helper: tween a numeric property bag.
  function tween(key, from, to, durationMs, apply) {
    return new Promise((resolve) => {
      anims.get(key)?.finish(false);
      const start = performance.now();
      const dur = Math.max(0, durationMs ?? 900);
      const a = {
        step(now) {
          const t = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
          const k = ease(t);
          const v = {};
          for (const p of Object.keys(to)) v[p] = from[p] + (to[p] - from[p]) * k;
          apply(v);
          if (t >= 1) a.finish(true);
        },
        finish() {
          anims.delete(key);
          resolve();
        },
      };
      anims.set(key, a);
      a.step(performance.now());
    });
  }

  const size = () => ({ w: canvas.clientWidth, h: canvas.clientHeight });
  function screenOf(id) {
    const p = world.get(id);
    const { w, h } = size();
    return { x: w / 2 + (p.x - state.cam.x) * state.cam.zoom, y: h / 2 + (p.y - state.cam.y) * state.cam.zoom };
  }
  function camFor(id, zoom) {
    const p = world.get(id);
    const { w, h } = size();
    return { x: p.x - ((state.framing.x - 0.5) * w) / zoom, y: p.y - ((state.framing.y - 0.5) * h) / zoom, zoom };
  }

  // Pointer input on the canvas.
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (!state.input) return;
    drag = { x: e.clientX, y: e.clientY, moved: false, cx: state.cam.x, cy: state.cam.y };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;
    if (drag.moved) {
      state.cam.x = drag.cx - dx / state.cam.zoom;
      state.cam.y = drag.cy - dy / state.cam.zoom;
      emit('user:look', {});
    }
  });
  canvas.addEventListener('pointerup', () => {
    if (drag && !drag.moved && state.input) emit('background:click', {});
    drag = null;
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!state.input) return;
      e.preventDefault();
      state.cam.zoom = Math.min(3, Math.max(0.6, state.cam.zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      emit('user:look', {});
    },
    { passive: false },
  );

  // Frame loop.
  let last = performance.now();
  let lastTimeEmit = 0;
  let raf = 0;
  function frame(now) {
    const dt = (now - last) / 1000;
    last = now;
    for (const a of [...anims.values()]) a.step(now);
    if (!anims.has('time')) state.time = new Date(state.time.getTime() + dt * 1000 * state.rate);
    if (now - lastTimeEmit > 100) {
      lastTimeEmit = now;
      emit('time:change', { date: new Date(state.time) });
    }
    draw(now);
    placeLabels();
    raf = requestAnimationFrame(frame);
  }

  function draw(now) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { w, h } = size();
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const c = ctx2d;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Night sky.
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#05070d');
    sky.addColorStop(0.6, '#0b0d16');
    sky.addColorStop(1, '#16110d');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    // Stars turn slowly with the simulated time.
    const hours = state.time.getTime() / 3.6e6;
    const ang = ((hours % 24) / 24) * Math.PI * 2;
    const cos = Math.cos(ang * 0.15);
    const sin = Math.sin(ang * 0.15);
    for (const s of stars) {
      const rx = s.x * cos - s.y * sin;
      const ry = s.x * sin + s.y * cos;
      const x = w / 2 + (rx - state.cam.x) * state.cam.zoom;
      const y = h / 2 + (ry - state.cam.y) * state.cam.zoom;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      c.fillStyle = `rgba(235, 230, 220, ${0.25 + s.m * 0.7})`;
      const r = s.m > 0.95 ? 1.6 : 0.8;
      c.fillRect(x, y, r, r);
    }
    // The rock ceiling fades over the sky.
    if (state.ceiling > 0.01) {
      c.globalAlpha = state.ceiling;
      const rock = c.createRadialGradient(w / 2, h * 1.1, 50, w / 2, h * 0.6, Math.max(w, h));
      rock.addColorStop(0, '#6b3a1c');
      rock.addColorStop(0.45, '#3a2314');
      rock.addColorStop(1, '#140d09');
      c.fillStyle = rock;
      c.fillRect(0, 0, w, h);
      for (const ps of content.ceiling.paintedStars) {
        const x = w / 2 + (ps.x * 420 - state.cam.x) * state.cam.zoom;
        const y = h / 2 + (-ps.y * 260 - 60 - state.cam.y) * state.cam.zoom;
        const s = 7 * ps.size * state.cam.zoom;
        c.fillStyle = ps.color === 'red' ? '#8c3420' : ps.color === 'white' ? '#d9cfbd' : '#140f0c';
        c.save();
        c.translate(x, y);
        c.rotate((ps.rotationDeg * Math.PI) / 180);
        c.fillRect(-s, -s * 0.22, s * 2, s * 0.44);
        c.fillRect(-s * 0.22, -s, s * 0.44, s * 2);
        c.restore();
      }
      c.globalAlpha = 1;
    }
    // Fire glow from below.
    const flick = 0.85 + Math.sin(now / 130) * 0.05 + Math.sin(now / 47) * 0.04;
    const fire = c.createRadialGradient(w / 2, h + 40, 10, w / 2, h + 40, h * 0.75);
    fire.addColorStop(0, `rgba(255, 150, 60, ${0.55 * flick})`);
    fire.addColorStop(0.35, `rgba(200, 90, 30, ${0.22 * flick})`);
    fire.addColorStop(1, 'rgba(120, 40, 10, 0)');
    c.fillStyle = fire;
    c.fillRect(0, 0, w, h);
  }

  function placeLabels() {
    const { w, h } = size();
    for (const poi of content.pois) {
      const b = labels.get(poi.id);
      const p = screenOf(poi.id);
      const behindRock = poi.layer === 'sky' && state.ceiling > 0.5;
      const noRock = poi.layer === 'ceiling' && state.ceiling < 0.5;
      const off = p.x < -40 || p.y < -40 || p.x > w + 40 || p.y > h + 40;
      const hidden = behindRock || noRock || off || (below === poi.id);
      b.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      b.classList.toggle('is-hidden', hidden);
      b.classList.toggle('is-hover', state.hover === poi.id);
      b.classList.toggle('is-active', state.focused === poi.id);
      const hl = state.highlighted;
      b.classList.toggle('is-highlighted', Boolean(hl && hl.includes(poi.id)));
      b.classList.toggle('is-dimmed', Boolean(hl && hl.length && !hl.includes(poi.id)));
    }
  }

  const loadMs = options.get('slow') ? 8000 : 1400;
  const ready = new Promise((resolve, reject) => {
    const start = performance.now();
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / loadMs);
      emit('progress', { loaded: t });
      if (t >= 1) {
        if (options.get('fail')) reject(new Error('WebGL is not available (mock)'));
        else {
          raf = requestAnimationFrame(frame);
          resolve();
        }
      } else setTimeout(tick, 120);
    };
    setTimeout(tick, 50);
  });
  // Draw one static frame behind the intro while "loading" (a failed WebGL start draws nothing).
  if (!options.get('fail')) {
    requestAnimationFrame((now) => {
      draw(now);
      placeLabels();
    });
  }

  /** @type {import('../../contract.js').Experience} */
  const api = {
    ready,
    on(event, handler) {
      handlers.get(event)?.add(handler);
      return () => handlers.get(event)?.delete(handler);
    },
    async focusPoi(id, opts = {}) {
      const poi = content.pois.find((p) => p.id === id);
      if (!poi) return;
      if (poi.layer === 'sky' && state.ceiling > 0) api.setCeilingVisibility(0, opts);
      if (poi.layer === 'ceiling' && state.ceiling < 1) api.setCeilingVisibility(1, opts);
      state.focused = id;
      emit('focus:change', { id });
      const target = camFor(id, 2);
      await tween('cam', { ...state.cam }, target, opts.durationMs ?? 1100, (v) => Object.assign(state.cam, v));
    },
    async clearFocus(opts = {}) {
      state.focused = null;
      emit('focus:change', { id: null });
      await tween('cam', { ...state.cam }, { ...state.cam, zoom: 1 }, opts.durationMs ?? 900, (v) => Object.assign(state.cam, v));
    },
    setFraming(framing) {
      state.framing = { ...framing };
      if (state.focused) {
        tween('cam', { ...state.cam }, camFor(state.focused, state.cam.zoom), 700, (v) => Object.assign(state.cam, v));
      }
    },
    async lookAt(view, opts = {}) {
      const zoom = view.fovDeg ? Math.min(2.5, Math.max(0.7, 70 / view.fovDeg)) : state.cam.zoom;
      const target = { x: (((view.azimuthDeg + 180) % 360) - 180) * 3, y: -(view.altitudeDeg - 30) * 5, zoom };
      state.focused = null;
      emit('focus:change', { id: null });
      await tween('cam', { ...state.cam }, target, opts.durationMs ?? 1200, (v) => Object.assign(state.cam, v));
    },
    async setCeilingVisibility(visibility, opts = {}) {
      let lastEmit = 0;
      await tween('ceiling', { v: state.ceiling }, { v: visibility }, opts.durationMs ?? 1600, ({ v }) => {
        state.ceiling = v;
        const now = performance.now();
        if (now - lastEmit > 100 || v === visibility) {
          lastEmit = now;
          emit('ceiling:change', { visibility: v });
        }
      });
      emit('ceiling:change', { visibility });
    },
    getCeilingVisibility: () => state.ceiling,
    async setTime(date, opts = {}) {
      const target = new Date(date).getTime();
      await tween('time', { t: state.time.getTime() }, { t: target }, opts.durationMs ?? 1200, ({ t }) => {
        state.time = new Date(t);
      });
      emit('time:change', { date: new Date(state.time) });
    },
    getTime: () => new Date(state.time),
    setTimeRate(rate) {
      state.rate = rate;
    },
    setHighlighted(ids) {
      state.highlighted = ids && ids.length ? [...ids] : null;
    },
    setLabelsVisible(visible) {
      labelLayer.style.visibility = visible ? '' : 'hidden';
    },
    setInputEnabled(enabled) {
      state.input = enabled;
      canvas.style.cursor = enabled ? 'grab' : 'default';
    },
    getPoiState(id) {
      const poi = content.pois.find((p) => p.id === id);
      if (!poi) return null;
      const p = screenOf(id);
      const { w, h } = size();
      return {
        aboveHorizon: below !== id,
        altitudeDeg: below === id ? -12 : 40,
        azimuthDeg: 0,
        onScreen: p.x >= 0 && p.y >= 0 && p.x <= w && p.y <= h,
        screen: p,
      };
    },
    getFocusedPoi: () => state.focused,
    dispose() {
      cancelAnimationFrame(raf);
      labelLayer.replaceChildren();
    },
  };
  return api;
}
