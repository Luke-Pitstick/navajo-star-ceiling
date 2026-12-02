// Composition of the 3D scene and the public Experience API (see src/contract.js).
import * as THREE from 'three';
import { config } from './config.js';
import { createEmitter, throttle } from './events.js';
import { createTweens, easeInOutCubic, easeInOutSine } from './tween.js';
import { createCameraControls } from './camera-controls.js';
import { createSky } from './sky.js';
import { resolveSkyPois } from './sky-pois.js';
import { createConstellations } from './constellations.js';
import { createShelter } from './shelter.js';
import { createGround } from './ground.js';
import { createHorizon } from './horizon.js';
import { createFire } from './fire.js';
import { createLabels } from './labels.js';
import { createPicker } from './picking.js';
import { createPipeline } from './post.js';
import { solveFraming } from './framing.js';
import { equatorialToWorldRows, applyRows, worldToAltAz } from '../astro/coords.js';
import { lstDeg, parseInstant, wrap180, wrap360 } from '../astro/time.js';
import { equatorialToWorldMatrix4 } from '../astro/matrix.js';

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * @param {import('../contract.js').ExperienceOptions} options
 * @returns {import('../contract.js').Experience}
 */
export function createExperience({ canvas, labelLayer, content, starCatalog }) {
  const emitter = createEmitter();
  const tweens = createTweens();
  const site = content.site;
  const poiById = new Map(content.pois.map((p) => [p.id, p]));

  const state = {
    timeMs: Number.isFinite(parseInstant(site.initialTime)) ? parseInstant(site.initialTime) : Date.now(),
    // The sky is held on one night (content.site.initialTime); only setTime moves it.
    timeRate: 0,
    sweep: null, // {lst, tween}
    ceilingVisibility: 1,
    ceilingTween: null,
    focusId: null,
    tracking: false,
    targetFov: config.camera.defaultFov,
    framing: { x: 0.5, y: 0.5 },
    cameraTween: null,
    hoverCanvas: null,
    hoverLabel: null,
    hoverEmitted: null,
    highlighted: null,
    labelsVisible: true,
    inputEnabled: true,
    reducedMotion: false,
    disposed: false,
  };

  let ctx = null; // the built scene, once ready
  const tmpVec = new THREE.Vector3();
  let resolveReady;
  let rejectReady;
  const ready = new Promise((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  // Callers that never attach a handler should not see an "unhandled rejection".
  ready.catch(() => {});

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (error) {
    rejectReady(new Error(`WebGL could not be initialized: ${error?.message ?? error}`));
    return createApi();
  }

  build().catch((error) => {
    console.error('[scene] failed to build the scene', error);
    rejectReady(error instanceof Error ? error : new Error(String(error)));
  });

  const api = createApi();
  if (import.meta.env?.DEV) {
    // Development-only hooks for the harness: the built scene and a synchronous benchmark
    // that renders frames back to back and waits for the GPU after each (a 1-pixel
    // readPixels), so the result is the real per-frame cost rather than the vsync interval.
    Object.defineProperty(api, '__debug', {
      enumerable: false,
      value: {
        get ctx() {
          return ctx;
        },
        renderer,
        config,
        /** CPU-side cost of a frame (scene update + command submission), no GPU wait. */
        cpu(frames = 120) {
          if (!ctx) return null;
          const t0 = performance.now();
          for (let i = 0; i < frames; i++) renderFrame(performance.now());
          return +((performance.now() - t0) / frames).toFixed(3);
        },
        bench(frames = 60) {
          if (!ctx) return null;
          const gl = renderer.getContext();
          const px = new Uint8Array(4);
          const times = [];
          for (let i = 0; i < frames + 5; i++) {
            const t0 = performance.now();
            renderFrame(t0);
            gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
            if (i >= 5) times.push(performance.now() - t0);
          }
          times.sort((x, y) => x - y);
          const avg = times.reduce((x, y) => x + y, 0) / times.length;
          return { avg: +avg.toFixed(2), p95: +times[Math.floor(times.length * 0.95)].toFixed(2), min: +times[0].toFixed(2) };
        },
      },
    });
  }
  return api;

  // ---------------------------------------------------------------------------------------
  // Build
  // ---------------------------------------------------------------------------------------

  async function build() {
    await Promise.resolve();
    emitter.emit('progress', { loaded: 0 });

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = config.renderer.toneMappingExposure;
    renderer.setClearColor(config.renderer.clearColor, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(config.camera.initialView.fovDeg, 1, config.camera.near, config.camera.far);
    camera.position.set(0, config.camera.eyeHeight, 0);
    const eye = camera.position.clone();

    const shared = {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uViewportHeight: { value: 1 },
      uFov: { value: camera.fov },
      uPxPerDeg: { value: 10 },
      uTwinkleScale: { value: 1 },
      uFirePos: { value: new THREE.Vector3(...config.fire.position) },
      uFireColor: { value: new THREE.Vector3(1, 0.5, 0.2) },
      uFireLevel: { value: 1 },
      uEyePos: { value: eye.clone() },
      uDissolve: { value: 0 },
      // Ambient light: open-air minimum plus firelight bounced around the shelter, which
      // fades as the rock burns away (set by the shelter).
      uAmbient: { value: new THREE.Vector3(...config.shelter.ambient).add(new THREE.Vector3(...config.shelter.bounce)) },
    };

    if (!canvas.hasAttribute('tabindex')) canvas.tabIndex = 0;
    canvas.style.touchAction = 'none';

    const sky = createSky({ config, starCatalog, renderer, shared });
    scene.add(sky.dome, sky.celestialSphere);
    emitter.emit('progress', { loaded: 0.3 });
    await nextFrame();

    const ceilingPois = content.pois.filter((p) => p.layer === 'ceiling');
    ceilingPois.forEach((p) => {
      if (!p.ceilingPosition) console.warn(`[scene] Ceiling POI "${p.id}" has no ceilingPosition; using the center.`);
    });
    const shelter = createShelter({ config, shared, content, ceilingPois, renderer });
    scene.add(shelter.group);
    emitter.emit('progress', { loaded: 0.55 });
    await nextFrame();

    const ground = createGround({ config, shared });
    const horizon = createHorizon({ config });
    const fire = createFire({ config, shared, eye });
    scene.add(ground.group, horizon.group, fire.group);
    emitter.emit('progress', { loaded: 0.75 });
    await nextFrame();

    const skyModels = resolveSkyPois(content.pois, (hip) => sky.starByHip.get(hip), config.constellations);
    sky.markPoiStars(skyModels.flatMap((m) => m.stars.map((s) => s.hip)));
    const constellations = createConstellations({ models: skyModels, config, starRadius: config.stars.radius, shared });
    sky.celestialSphere.add(constellations.group);

    const firePoi = content.pois.find((p) => p.layer === 'ground' && p.groundAnchor === 'fire') ?? null;
    content.pois
      .filter((p) => p.layer === 'ground' && p.groundAnchor !== 'fire')
      .forEach((p) => console.warn(`[scene] Ground POI "${p.id}" has unknown groundAnchor "${p.groundAnchor}"; skipped.`));

    const pickablePois = [
      ...skyModels.map((m) => m.poi),
      ...ceilingPois,
      ...(firePoi ? [firePoi] : []),
    ];
    const labels = createLabels({
      layer: labelLayer,
      pois: pickablePois,
      offset: config.labels.offsetPx,
      onClick: (id) => state.inputEnabled && emitter.emit('poi:click', { id }),
      onHover: (id) => {
        state.hoverLabel = state.inputEnabled ? id : null;
        syncHover();
      },
    });

    const picker = createPicker({
      skyModels,
      markers: shelter.painted.markers,
      fire,
      firePoiId: firePoi?.id ?? null,
      shape: shelter.shape,
      config,
      eye,
    });

    const pipeline = createPipeline({ renderer, scene, camera, config });

    ctx = {
      scene,
      camera,
      eye,
      shared,
      sky,
      shelter,
      ground,
      horizon,
      fire,
      firePoi,
      skyModels,
      skyModelById: new Map(skyModels.map((m) => [m.id, m])),
      markerById: new Map(shelter.painted.markers.map((m) => [m.id, m])),
      constellations,
      labels,
      labelPois: pickablePois,
      picker,
      pipeline,
      controls: null,
      equatorialRows: equatorialToWorldRows(site.latitudeDeg, 0),
      lst: 0,
      viewport: { width: 1, height: 1, offsetX: 0, offsetY: 0 },
      qualityPixelCap: config.renderer.maxPixelRatio,
      pointer: null,
      lastPickTime: 0,
      rafId: 0,
      lastFrame: 0,
      elapsed: 0,
      hiddenAt: 0,
      cleanups: [],
      emitTime: throttle(() => emitter.emit('time:change', { date: new Date(displayedTimeMs()) }), config.time.eventIntervalMs),
      emitTimeIdle: throttle(() => emitter.emit('time:change', { date: new Date(displayedTimeMs()) }), config.time.idleEventIntervalMs),
      emitCeiling: throttle(() => emitter.emit('ceiling:change', { visibility: state.ceilingVisibility }), 100),
      emitLook: throttle(() => emitter.emit('user:look', {}), config.camera.userLookEventIntervalMs),
    };

    ctx.controls = createCameraControls({
      camera,
      element: canvas,
      config,
      isEnabled: () => state.inputEnabled,
      onUserLook: handleUserLook,
      onTap: handleTap,
      onHover: (x, y) => {
        // Picking runs at most once per frame (in renderFrame), however fast the pointer moves.
        if (x === null) {
          ctx.pointer = null;
          updateCanvasHover();
        } else {
          ctx.pointer = { x, y };
          ctx.pointerDirty = true;
        }
      },
      onDragChange: () => updateCursor(),
    });

    pipeline.perf.onQualityChange = (change) => {
      if (change.pixelRatio) {
        ctx.qualityPixelCap = change.pixelRatio;
        handleResize();
      }
    };

    // Compile every program up front (including objects that start hidden, like the rock
    // once it is burned away or figures that are faded out), so no shader compiles in the
    // middle of an interaction. compileAsync uses parallel compilation where available.
    const hidden = [];
    scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
    });
    try {
      await renderer.compileAsync(scene, camera);
    } catch (error) {
      console.warn('[scene] shader precompilation failed; compiling on first use', error);
    }
    hidden.forEach((o) => (o.visible = false));
    if (state.disposed) return;
    emitter.emit('progress', { loaded: 0.9 });

    setupEnvironment();
    shelter.setVisibility(state.ceilingVisibility);
    handleResize();
    emitter.emit('progress', { loaded: 0.95 });

    renderFrame(performance.now());
    emitter.emit('progress', { loaded: 1 });
    resolveReady();
    ctx.lastFrame = performance.now();
    ctx.rafId = requestAnimationFrame(loop);
  }

  function setupEnvironment() {
    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(canvas.parentElement ?? canvas);
    ctx.cleanups.push(() => resizeObserver.disconnect());
    window.addEventListener('resize', handleResize);
    ctx.cleanups.push(() => window.removeEventListener('resize', handleResize));

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const applyMotion = () => {
      state.reducedMotion = Boolean(motionQuery?.matches);
      ctx.shared.uTwinkleScale.value = state.reducedMotion ? 0 : 1;
    };
    applyMotion();
    motionQuery?.addEventListener?.('change', applyMotion);
    ctx.cleanups.push(() => motionQuery?.removeEventListener?.('change', applyMotion));

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(ctx.rafId);
        ctx.rafId = 0;
        ctx.hiddenAt = performance.now();
      } else if (!ctx.rafId && !state.disposed) {
        // Keep the simulated clock in step with the wall clock while hidden.
        if (!state.sweep && ctx.hiddenAt) state.timeMs += (performance.now() - ctx.hiddenAt) * state.timeRate;
        ctx.pipeline.resetPerf();
        ctx.lastFrame = performance.now();
        ctx.rafId = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    ctx.cleanups.push(() => document.removeEventListener('visibilitychange', onVisibility));

    const onContextLost = (event) => {
      event.preventDefault();
      cancelAnimationFrame(ctx.rafId);
      ctx.rafId = 0;
    };
    const onContextRestored = () => {
      ctx.sky.rebake();
      ctx.shelter.rebake();
      ctx.lastFrame = performance.now();
      if (!ctx.rafId) ctx.rafId = requestAnimationFrame(loop);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    ctx.cleanups.push(() => {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
    });
  }

  function handleResize() {
    if (!ctx || state.disposed) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, config.renderer.maxPixelRatio, ctx.qualityPixelCap);
    ctx.pipeline.setSize(width, height, pixelRatio);
    ctx.camera.aspect = width / height;
    ctx.camera.updateProjectionMatrix();
    const canvasRect = canvas.getBoundingClientRect();
    const layerRect = labelLayer.getBoundingClientRect();
    ctx.viewport = { width, height, offsetX: canvasRect.left - layerRect.left, offsetY: canvasRect.top - layerRect.top };
    ctx.shared.uPixelRatio.value = pixelRatio;
    ctx.shared.uResolution.value.set(width * pixelRatio, height * pixelRatio);
    ctx.shared.uViewportHeight.value = height * pixelRatio;
  }

  // ---------------------------------------------------------------------------------------
  // Frame loop
  // ---------------------------------------------------------------------------------------

  function loop(now) {
    if (state.disposed) return;
    ctx.rafId = requestAnimationFrame(loop);
    ctx.pipeline.recordFrame(now - ctx.lastFrame);
    renderFrame(now);
  }

  function renderFrame(now) {
    const dtMs = Math.min(100, Math.max(0, now - ctx.lastFrame));
    ctx.lastFrame = now;
    const dtSec = dtMs / 1000;
    ctx.elapsed += dtSec;

    tweens.update(dtMs);
    advanceTime(dtMs);
    updateSky();
    updateCamera(dtSec);
    updateUniforms();
    ctx.fire.update(ctx.elapsed, state.reducedMotion);
    updateFigureStates(dtSec);
    // Re-pick when the pointer moved, and now and then while it rests (the sky turns).
    if (ctx.pointer && (ctx.pointerDirty || now - ctx.lastPickTime > 120)) {
      ctx.pointerDirty = false;
      updateCanvasHover();
    }
    updateLabels();
    ctx.pipeline.render();
  }

  function displayedTimeMs() {
    return state.sweep ? state.sweep.timeMs : state.timeMs;
  }

  function advanceTime(dtMs) {
    if (state.sweep) {
      ctx.emitTime();
      return;
    }
    if (state.timeRate !== 0) {
      state.timeMs += dtMs * state.timeRate;
      if (Math.abs(state.timeRate) > 60) ctx.emitTime();
      else ctx.emitTimeIdle();
    }
  }

  function currentLst() {
    return state.sweep ? state.sweep.lst : lstDeg(state.timeMs, site.longitudeDeg);
  }

  function updateSky() {
    ctx.lst = currentLst();
    ctx.equatorialRows = equatorialToWorldRows(site.latitudeDeg, ctx.lst);
    const group = ctx.sky.celestialSphere;
    equatorialToWorldMatrix4(site.latitudeDeg, ctx.lst, group.matrix);
    group.matrixWorldNeedsUpdate = true;
  }

  function updateCamera(dtSec) {
    const userMoved = ctx.controls.update(dtSec);
    if (userMoved) stopTracking();
    if (state.tracking && !state.cameraTween && state.focusId) {
      const target = focusTarget(poiById.get(state.focusId));
      if (target) ctx.controls.setView(target);
    }
    ctx.controls.apply();
  }

  function updateUniforms() {
    const { shared, camera, viewport } = ctx;
    shared.uTime.value = ctx.elapsed;
    shared.uFov.value = camera.fov;
    shared.uPxPerDeg.value = (viewport.height * shared.uPixelRatio.value) / camera.fov;
  }

  // ---------------------------------------------------------------------------------------
  // POI geometry and states
  // ---------------------------------------------------------------------------------------

  /** World direction (unit) from the eye to the POI's focus point, or null. */
  function poiDirection(poi) {
    if (!poi) return null;
    if (poi.layer === 'sky') {
      const model = ctx.skyModelById.get(poi.id);
      return model ? applyRows(ctx.equatorialRows, model.anchor) : null;
    }
    if (poi.layer === 'ceiling') return ctx.markerById.get(poi.id)?.dir ?? null;
    if (poi.layer === 'ground' && poi === ctx.firePoi) {
      const v = ctx.fire.pickCenter.clone().sub(ctx.eye).normalize();
      return [v.x, v.y, v.z];
    }
    return null;
  }

  /** World point at which the POI's label is anchored. */
  function labelAnchor(poi, out) {
    if (poi.layer === 'sky') {
      const d = poiDirection(poi);
      return out.set(d[0], d[1], d[2]).multiplyScalar(500).add(ctx.eye);
    }
    if (poi.layer === 'ceiling') return out.copy(ctx.markerById.get(poi.id).position);
    return out.copy(ctx.fire.anchor);
  }

  function focusFov(poi) {
    const f = config.focus;
    if (poi.layer === 'sky') {
      const extent = ctx.skyModelById.get(poi.id)?.extentDeg ?? config.constellations.defaultExtentDeg;
      return Math.min(f.skyFovMax, Math.max(f.skyFovMin, extent * f.skyFovFactor));
    }
    return poi.layer === 'ceiling' ? f.ceilingFov : f.groundFov;
  }

  /** Camera view that puts the POI at the framing point with its focus FOV. */
  function focusTarget(poi) {
    const dir = poiDirection(poi);
    if (!dir) return null;
    const fovDeg = state.targetFov;
    const view = solveFraming({
      target: dir,
      fovDeg,
      aspect: ctx.camera.aspect,
      framing: state.framing,
      minPitchDeg: config.camera.minPitchProgrammatic,
      maxPitchDeg: config.camera.maxPitch,
    });
    return { azimuthDeg: view.azimuthDeg, altitudeDeg: view.altitudeDeg, fovDeg };
  }

  function isHighlighted(id) {
    return Boolean(state.highlighted?.has(id));
  }

  function isDimmed(id) {
    return Boolean(state.highlighted && state.highlighted.size && !state.highlighted.has(id) && state.focusId !== id);
  }

  function updateFigureStates(dtSec) {
    const c = config.constellations;
    const hover = currentHover();
    for (const model of ctx.skyModels) {
      const id = model.id;
      let target = c.quiet;
      if (state.focusId === id) target = c.focused;
      else if (hover === id) target = c.hover;
      else if (isHighlighted(id)) target = c.highlighted;
      else if (isDimmed(id)) target = c.dimmed;
      ctx.constellations.setTarget(id, target);
    }
    ctx.constellations.update(dtSec);
    for (const marker of ctx.shelter.painted.markers) {
      const id = marker.id;
      let emphasis = 0.25;
      if (state.focusId === id) emphasis = 1;
      else if (hover === id) emphasis = 0.8;
      else if (isHighlighted(id)) emphasis = 0.6;
      else if (isDimmed(id)) emphasis = 0;
      ctx.shelter.painted.setMarkerState(id, emphasis, isHighlighted(id) ? 1 : 0);
    }
    ctx.shelter.update(dtSec);
  }

  /** Screen position (CSS px, canvas-relative) and visibility facts for a POI. */
  function projectPoi(poi) {
    labelAnchor(poi, tmpVec);
    const dir = tmpVec.clone().sub(ctx.eye).normalize();
    const { altDeg, azDeg } = worldToAltAz([dir.x, dir.y, dir.z]);
    tmpVec.project(ctx.camera);
    const inFront = tmpVec.z < 1 && tmpVec.z > -1;
    const x = ((tmpVec.x + 1) / 2) * ctx.viewport.width;
    const y = ((1 - tmpVec.y) / 2) * ctx.viewport.height;
    const m = config.labels.marginPx;
    const onScreen = inFront && x > -m && x < ctx.viewport.width + m && y > -m && y < ctx.viewport.height + m;
    const strictlyOnScreen = inFront && x >= 0 && x <= ctx.viewport.width && y >= 0 && y <= ctx.viewport.height;
    return { x, y, dir: [dir.x, dir.y, dir.z], altDeg, azDeg, onScreen, strictlyOnScreen };
  }

  function layerVisible(poi, p) {
    const v = state.ceilingVisibility;
    if (poi.layer === 'sky') {
      return p.altDeg > config.labels.minSkyAltitudeDeg && !ctx.shelter.shape.rockCovers(p.dir, v);
    }
    if (poi.layer === 'ceiling') return ctx.shelter.shape.rockMargin(p.dir, v) > 0.08;
    return true;
  }

  function updateLabels() {
    const hover = currentHover();
    for (const poi of ctx.labelPois) {
      const p = projectPoi(poi);
      const visible = state.labelsVisible && p.onScreen && layerVisible(poi, p);
      ctx.labels.set(poi.id, {
        visible,
        x: p.x + ctx.viewport.offsetX,
        y: p.y + ctx.viewport.offsetY,
        hover: hover === poi.id,
        active: state.focusId === poi.id,
        highlighted: isHighlighted(poi.id),
        dimmed: isDimmed(poi.id),
        above: poi.layer === 'sky' && p.altDeg < config.labels.aboveBelowAltitudeDeg,
      });
    }
  }

  // ---------------------------------------------------------------------------------------
  // Pointer interaction
  // ---------------------------------------------------------------------------------------

  function pointerDirection(x, y) {
    const v = new THREE.Vector3((x / ctx.viewport.width) * 2 - 1, -(y / ctx.viewport.height) * 2 + 1, 0.5);
    v.unproject(ctx.camera).sub(ctx.camera.position).normalize();
    return [v.x, v.y, v.z];
  }

  function pickAt(x, y) {
    return ctx.picker.pick({
      dir: pointerDirection(x, y),
      equatorialRows: ctx.equatorialRows,
      degPerPx: ctx.camera.fov / ctx.viewport.height,
      ceilingVisibility: state.ceilingVisibility,
    });
  }

  function updateCanvasHover() {
    ctx.lastPickTime = performance.now();
    const id = ctx.pointer && state.inputEnabled && !ctx.controls.isDragging() ? pickAt(ctx.pointer.x, ctx.pointer.y) : null;
    if (id !== state.hoverCanvas) {
      state.hoverCanvas = id;
      syncHover();
    }
    updateCursor();
  }

  function currentHover() {
    return state.hoverLabel ?? state.hoverCanvas;
  }

  function syncHover() {
    const id = currentHover();
    if (id !== state.hoverEmitted) {
      state.hoverEmitted = id;
      emitter.emit('poi:hover', { id });
    }
  }

  function updateCursor() {
    let cursor = 'grab';
    if (!state.inputEnabled) cursor = 'default';
    else if (ctx.controls.isDragging()) cursor = 'grabbing';
    else if (state.hoverCanvas) cursor = 'pointer';
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
  }

  function handleTap(x, y) {
    const id = pickAt(x, y);
    if (id) emitter.emit('poi:click', { id });
    else emitter.emit('background:click', {});
  }

  function handleUserLook() {
    cancelCameraTween();
    stopTracking();
    ctx.emitLook();
  }

  function stopTracking() {
    state.tracking = false;
  }

  // ---------------------------------------------------------------------------------------
  // Animations
  // ---------------------------------------------------------------------------------------

  function scaledDuration(ms, reducedMs) {
    return state.reducedMotion ? Math.min(ms, reducedMs) : ms;
  }

  function cancelCameraTween() {
    if (state.cameraTween) {
      const tween = state.cameraTween;
      state.cameraTween = null;
      tween.cancel();
    }
  }

  /** Animates the camera toward a (possibly moving) target view. */
  function animateCamera(getTarget, durationMs, delayMs = 0) {
    cancelCameraTween();
    ctx.controls.stopMotion();
    const start = { ...ctx.controls.view };
    const tween = tweens.start({
      durationMs,
      delayMs,
      ease: easeInOutCubic,
      onUpdate: (e) => {
        const target = getTarget();
        if (!target) return;
        ctx.controls.setView({
          azimuthDeg: start.azimuthDeg + wrap180(target.azimuthDeg - start.azimuthDeg) * e,
          altitudeDeg: start.altitudeDeg + (target.altitudeDeg - start.altitudeDeg) * e,
          fovDeg: start.fovDeg + ((target.fovDeg ?? start.fovDeg) - start.fovDeg) * e,
        });
      },
    });
    state.cameraTween = tween;
    tween.promise.then(() => {
      if (state.cameraTween === tween) state.cameraTween = null;
    });
    return tween.promise;
  }

  function animateCeiling(target, durationMs) {
    const from = state.ceilingVisibility;
    const to = Math.min(1, Math.max(0, target));
    state.ceilingTween?.cancel();
    const fullMs = Number.isFinite(durationMs) ? durationMs : config.ceilingTransition.durationMs * Math.abs(to - from);
    const ms = scaledDuration(fullMs, config.reducedMotion.ceilingDurationMs);
    const tween = tweens.start({
      durationMs: ms,
      ease: easeInOutSine,
      onUpdate: (e) => {
        state.ceilingVisibility = from + (to - from) * e;
        ctx.shelter.setVisibility(state.ceilingVisibility);
        ctx.emitCeiling();
      },
      onDone: () => emitter.emit('ceiling:change', { visibility: state.ceilingVisibility }),
    });
    state.ceilingTween = tween;
    return tween.promise;
  }

  function animateTime(targetMs, durationMs) {
    const startMs = displayedTimeMs();
    const startLst = currentLst();
    const delta = wrap180(lstDeg(targetMs, site.longitudeDeg) - startLst);
    state.sweep?.tween.cancel();
    const ms = scaledDuration(
      Number.isFinite(durationMs) ? durationMs : config.time.sweepDurationMs,
      config.reducedMotion.sweepDurationMs,
    );
    const sweep = { lst: startLst, timeMs: startMs, tween: null };
    state.sweep = sweep;
    sweep.tween = tweens.start({
      durationMs: ms,
      ease: easeInOutCubic,
      onUpdate: (e) => {
        sweep.lst = wrap360(startLst + delta * e);
        sweep.timeMs = startMs + (targetMs - startMs) * e;
        // Keep the sky orientation current immediately, so code running before the next
        // frame (focusPoi right after setTime) sees the new sky.
        updateSky();
      },
      onDone: () => {
        state.timeMs = targetMs;
        emitter.emit('time:change', { date: new Date(targetMs) });
      },
    });
    sweep.tween.promise.then(() => {
      if (state.sweep === sweep) {
        // Interrupted sweeps keep the displayed instant; completed ones land on the target.
        state.timeMs = sweep.timeMs;
        state.sweep = null;
        updateSky();
      }
    });
    return sweep.tween.promise;
  }

  // ---------------------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------------------

  function createApi() {
    const whenBuilt = async () => {
      try {
        await ready;
      } catch {
        return false;
      }
      return Boolean(ctx) && !state.disposed;
    };

    return {
      ready,
      on: (event, handler) => emitter.on(event, handler),

      async focusPoi(id, opts = {}) {
        if (!(await whenBuilt())) return;
        const poi = poiById.get(id);
        if (!poi || !poiDirection(poi)) {
          console.warn(`[scene] focusPoi: unknown or unplaceable POI "${id}"`);
          return;
        }
        const duration = scaledDuration(opts.durationMs ?? config.focus.durationMs, config.reducedMotion.cameraDurationMs);
        const jobs = [];
        if (poi.layer === 'sky') jobs.push(animateCeiling(0));
        if (poi.layer === 'ceiling') jobs.push(animateCeiling(1));

        let delay = 0;
        if (poi.layer === 'sky') {
          const { altDeg } = worldToAltAz(poiDirection(poi));
          const best = parseInstant(poi.bestTime);
          if (altDeg < config.focus.lowAltitudeDeg && Number.isFinite(best)) {
            const sweepMs = scaledDuration(config.time.sweepDurationMs, config.reducedMotion.sweepDurationMs);
            jobs.push(animateTime(best, sweepMs));
            delay = sweepMs * 0.4;
          }
        }

        state.focusId = id;
        state.tracking = true;
        state.targetFov = focusFov(poi);
        emitter.emit('focus:change', { id });
        jobs.push(animateCamera(() => focusTarget(poi), duration, delay));
        await Promise.all(jobs);
      },

      async clearFocus(opts = {}) {
        if (!(await whenBuilt())) return;
        const hadFocus = state.focusId !== null;
        state.focusId = null;
        stopTracking();
        if (hadFocus) emitter.emit('focus:change', { id: null });
        const duration = scaledDuration(opts.durationMs ?? config.focus.clearFocusDurationMs, config.reducedMotion.cameraDurationMs);
        const view = { ...ctx.controls.view, fovDeg: config.camera.defaultFov };
        await animateCamera(() => view, duration);
      },

      setFraming(framing) {
        const x = Number(framing?.x);
        const y = Number(framing?.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        state.framing = { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) };
        if (ctx && state.tracking && state.focusId && !state.cameraTween) {
          const poi = poiById.get(state.focusId);
          animateCamera(() => focusTarget(poi), scaledDuration(700, config.reducedMotion.cameraDurationMs)).then(() => {});
        }
      },

      async lookAt(view, opts = {}) {
        if (!(await whenBuilt())) return;
        stopTracking();
        // Looking somewhere by direction means no POI is the subject any more.
        if (state.focusId !== null) {
          state.focusId = null;
          emitter.emit('focus:change', { id: null });
        }
        const want = {
          azimuthDeg: Number.isFinite(view?.azimuthDeg) ? view.azimuthDeg : ctx.controls.view.azimuthDeg,
          altitudeDeg: Number.isFinite(view?.altitudeDeg) ? view.altitudeDeg : ctx.controls.view.altitudeDeg,
          fovDeg: Number.isFinite(view?.fovDeg) ? view.fovDeg : ctx.controls.view.fovDeg,
        };
        // The asked-for direction lands on the framing point (screen centre by default), so a
        // view composed for the whole screen stays clear of whatever the UI has docked.
        const az = (want.azimuthDeg * Math.PI) / 180;
        const alt = (want.altitudeDeg * Math.PI) / 180;
        const dir = [Math.cos(alt) * Math.sin(az), Math.sin(alt), -Math.cos(alt) * Math.cos(az)];
        const target = () => {
          const framed = solveFraming({
            target: dir,
            fovDeg: want.fovDeg,
            aspect: ctx.camera.aspect,
            framing: state.framing,
            minPitchDeg: config.camera.minPitchProgrammatic,
            maxPitchDeg: config.camera.maxPitch,
          });
          return { azimuthDeg: framed.azimuthDeg, altitudeDeg: framed.altitudeDeg, fovDeg: want.fovDeg };
        };
        const duration = scaledDuration(opts.durationMs ?? config.focus.lookAtDurationMs, config.reducedMotion.cameraDurationMs);
        await animateCamera(target, duration);
      },

      async setCeilingVisibility(visibility, opts = {}) {
        if (!Number.isFinite(visibility)) return;
        if (!(await whenBuilt())) return;
        await animateCeiling(visibility, opts.durationMs);
      },

      getCeilingVisibility: () => state.ceilingVisibility,

      async setTime(date, opts = {}) {
        const ms = parseInstant(date);
        if (!Number.isFinite(ms)) {
          console.warn('[scene] setTime: invalid date', date);
          return;
        }
        if (!(await whenBuilt())) {
          state.timeMs = ms;
          return;
        }
        await animateTime(ms, opts.durationMs);
      },

      getTime: () => new Date(ctx ? displayedTimeMs() : state.timeMs),

      setTimeRate(rate) {
        if (Number.isFinite(rate)) state.timeRate = rate;
      },

      setHighlighted(ids) {
        state.highlighted = Array.isArray(ids) && ids.length ? new Set(ids) : null;
      },

      setLabelsVisible(visible) {
        state.labelsVisible = Boolean(visible);
      },

      setInputEnabled(enabled) {
        state.inputEnabled = Boolean(enabled);
        if (!ctx) return;
        if (!state.inputEnabled) {
          ctx.controls.cancelGesture();
          state.hoverCanvas = null;
          state.hoverLabel = null;
          syncHover();
        }
        updateCursor();
      },

      getPoiState(id) {
        const poi = poiById.get(id);
        if (!ctx || !poi || !poiDirection(poi)) return null;
        const p = projectPoi(poi);
        return {
          aboveHorizon: poi.layer === 'sky' ? p.altDeg > 0 : true,
          altitudeDeg: p.altDeg,
          azimuthDeg: p.azDeg,
          onScreen: p.strictlyOnScreen,
          screen: { x: p.x, y: p.y },
        };
      },

      getFocusedPoi: () => state.focusId,

      dispose() {
        if (state.disposed) return;
        state.disposed = true;
        tweens.cancelAll();
        if (ctx) {
          cancelAnimationFrame(ctx.rafId);
          ctx.cleanups.forEach((fn) => fn());
          [ctx.emitTime, ctx.emitTimeIdle, ctx.emitCeiling, ctx.emitLook].forEach((t) => t.cancel());
          ctx.controls.dispose();
          ctx.labels.dispose();
          ctx.sky.dispose();
          ctx.constellations.dispose();
          ctx.shelter.dispose();
          ctx.ground.dispose();
          ctx.horizon.dispose();
          ctx.fire.dispose();
          ctx.pipeline.dispose();
          ctx.scene.clear();
          ctx = null;
        }
        renderer?.dispose();
        emitter.clear();
      },
    };
  }
}
