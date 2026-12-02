// Look-around controls for a camera that never translates: yaw/pitch by dragging (with a
// little inertia), FOV zoom by wheel/pinch/keys, plus tap and hover detection that never
// mistakes a drag for a click.
import { wrap360 } from '../astro/time.js';

const D2R = Math.PI / 180;

/**
 * @param {{camera:import('three').PerspectiveCamera, element:HTMLElement, config:object,
 *   isEnabled:()=>boolean, onUserLook:()=>void, onTap:(x:number,y:number)=>void,
 *   onHover:(x:number|null,y:number|null)=>void, onDragChange:(dragging:boolean)=>void}} opts
 */
export function createCameraControls({ camera, element, config, isEnabled, onUserLook, onTap, onHover, onDragChange }) {
  const cfg = config.camera;
  const view = {
    azimuthDeg: cfg.initialView.azimuthDeg,
    altitudeDeg: cfg.initialView.altitudeDeg,
    fovDeg: cfg.initialView.fovDeg,
  };
  const velocity = { az: 0, alt: 0 };
  const pointers = new Map();
  const keys = new Set();
  let gesture = null;
  let dragging = false;

  function clampFov(f) {
    return Math.min(cfg.maxFov, Math.max(cfg.minFov, f));
  }

  /** User-driven pitch change: may not leave [minPitch, maxPitch], but if a programmatic view
   * is already below the user minimum the user may move back up from there. */
  function applyUserPitch(next) {
    const lower = Math.min(cfg.minPitch, view.altitudeDeg);
    view.altitudeDeg = Math.min(cfg.maxPitch, Math.max(lower, next));
  }

  function degPerPixel() {
    const h = element.clientHeight || 1;
    return view.fovDeg / h;
  }

  function rotateByPixels(dx, dy) {
    const k = degPerPixel();
    // Grab-the-sky: content follows the pointer.
    view.azimuthDeg = wrap360(view.azimuthDeg - dx * k);
    applyUserPitch(view.altitudeDeg + dy * k);
  }

  function zoomBy(factor) {
    view.fovDeg = clampFov(view.fovDeg * factor);
  }

  function localPoint(event) {
    const rect = element.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function pinchState() {
    const [a, b] = [...pointers.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }

  function onPointerDown(event) {
    if (!isEnabled()) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    element.setPointerCapture?.(event.pointerId);
    const p = localPoint(event);
    pointers.set(event.pointerId, p);
    velocity.az = 0;
    velocity.alt = 0;
    if (pointers.size === 1) {
      gesture = { type: 'drag', start: p, last: p, lastTime: performance.now(), moved: 0, tap: true };
    } else if (pointers.size === 2) {
      const s = pinchState();
      gesture = { type: 'pinch', startDist: s.dist, startFov: view.fovDeg, lastMid: s.mid, tap: false };
      setDragging(true);
    }
  }

  function onPointerMove(event) {
    const p = localPoint(event);
    if (!pointers.has(event.pointerId)) {
      if (event.pointerType === 'mouse' && isEnabled()) onHover(p.x, p.y);
      return;
    }
    if (!isEnabled()) return;
    pointers.set(event.pointerId, p);
    if (gesture?.type === 'drag') {
      const dx = p.x - gesture.last.x;
      const dy = p.y - gesture.last.y;
      gesture.moved = Math.max(gesture.moved, Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y));
      if (gesture.moved > cfg.clickMoveThresholdPx) {
        gesture.tap = false;
        if (!dragging) setDragging(true);
      }
      if (!gesture.tap) {
        rotateByPixels(dx, dy);
        const now = performance.now();
        const dt = Math.max(1, now - gesture.lastTime) / 1000;
        const k = degPerPixel();
        // Smoothed angular velocity for the release inertia.
        velocity.az = 0.7 * velocity.az + 0.3 * ((-dx * k) / dt);
        velocity.alt = 0.7 * velocity.alt + 0.3 * ((dy * k) / dt);
        gesture.lastTime = now;
        onUserLook();
      }
      gesture.last = p;
    } else if (gesture?.type === 'pinch' && pointers.size >= 2) {
      const s = pinchState();
      if (s.dist > 0 && gesture.startDist > 0) view.fovDeg = clampFov((gesture.startFov * gesture.startDist) / s.dist);
      rotateByPixels(s.mid.x - gesture.lastMid.x, s.mid.y - gesture.lastMid.y);
      gesture.lastMid = s.mid;
      onUserLook();
    }
  }

  function onPointerUp(event) {
    if (!pointers.has(event.pointerId)) return;
    const p = localPoint(event);
    pointers.delete(event.pointerId);
    element.releasePointerCapture?.(event.pointerId);
    if (gesture?.type === 'drag') {
      if (gesture.tap && event.type === 'pointerup' && isEnabled()) onTap(p.x, p.y, event.pointerType);
      // No fling if the pointer rested before release.
      if (performance.now() - gesture.lastTime > 90) {
        velocity.az = 0;
        velocity.alt = 0;
      }
    } else {
      velocity.az = 0;
      velocity.alt = 0;
    }
    if (pointers.size === 0) {
      gesture = null;
      setDragging(false);
    } else if (pointers.size === 1) {
      const [rest] = pointers.values();
      gesture = { type: 'drag', start: rest, last: rest, lastTime: performance.now(), moved: Infinity, tap: false };
    }
  }

  function onPointerLeave(event) {
    if (event.pointerType === 'mouse' && !pointers.size) onHover(null, null);
  }

  function onWheel(event) {
    if (!isEnabled()) return;
    event.preventDefault();
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const delta = Math.max(-200, Math.min(200, event.deltaY * scale));
    zoomBy(Math.exp(delta * cfg.wheelZoomPerPixel));
    onUserLook();
  }

  const KEY_ACTIONS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_', 'Add', 'Subtract']);
  function onKeyDown(event) {
    if (!isEnabled() || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.code === 'NumpadAdd' ? '+' : event.code === 'NumpadSubtract' ? '-' : event.key;
    if (!KEY_ACTIONS.has(key)) return;
    event.preventDefault();
    keys.add(key);
  }
  function onKeyUp(event) {
    const key = event.code === 'NumpadAdd' ? '+' : event.code === 'NumpadSubtract' ? '-' : event.key;
    keys.delete(key);
  }
  function onBlur() {
    keys.clear();
  }

  function setDragging(value) {
    if (dragging === value) return;
    dragging = value;
    onDragChange(value);
  }

  element.addEventListener('pointerdown', onPointerDown);
  element.addEventListener('pointermove', onPointerMove);
  element.addEventListener('pointerup', onPointerUp);
  element.addEventListener('pointercancel', onPointerUp);
  element.addEventListener('pointerleave', onPointerLeave);
  element.addEventListener('wheel', onWheel, { passive: false });
  element.addEventListener('keydown', onKeyDown);
  element.addEventListener('keyup', onKeyUp);
  element.addEventListener('blur', onBlur);

  /** Advances inertia and keyboard motion; returns true if the user moved the view. */
  function update(dtSec) {
    let moved = false;
    if (!gesture && (Math.abs(velocity.az) > 0.01 || Math.abs(velocity.alt) > 0.01)) {
      view.azimuthDeg = wrap360(view.azimuthDeg + velocity.az * dtSec);
      applyUserPitch(view.altitudeDeg + velocity.alt * dtSec);
      const decay = Math.exp(-cfg.dragInertiaDecay * dtSec);
      velocity.az *= decay;
      velocity.alt *= decay;
      moved = true;
    }
    if (keys.size && isEnabled()) {
      const rate = cfg.keyRotateDegPerSec * (view.fovDeg / cfg.defaultFov) * dtSec;
      if (keys.has('ArrowLeft')) view.azimuthDeg = wrap360(view.azimuthDeg - rate);
      if (keys.has('ArrowRight')) view.azimuthDeg = wrap360(view.azimuthDeg + rate);
      if (keys.has('ArrowUp')) applyUserPitch(view.altitudeDeg + rate);
      if (keys.has('ArrowDown')) applyUserPitch(view.altitudeDeg - rate);
      const zoom = Math.pow(cfg.keyZoomPerSec, dtSec);
      if (keys.has('+') || keys.has('=') || keys.has('Add')) zoomBy(1 / zoom);
      if (keys.has('-') || keys.has('_') || keys.has('Subtract')) zoomBy(zoom);
      moved = true;
      onUserLook();
    }
    return moved;
  }

  /** Writes the view into the camera (rotation order YXZ: yaw then pitch, no roll). */
  function apply() {
    camera.rotation.set(view.altitudeDeg * D2R, -view.azimuthDeg * D2R, 0, 'YXZ');
    if (camera.fov !== view.fovDeg) {
      camera.fov = view.fovDeg;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }

  function setView(next) {
    if (Number.isFinite(next.azimuthDeg)) view.azimuthDeg = wrap360(next.azimuthDeg);
    if (Number.isFinite(next.altitudeDeg)) {
      view.altitudeDeg = Math.min(cfg.maxPitch, Math.max(cfg.minPitchProgrammatic, next.altitudeDeg));
    }
    if (Number.isFinite(next.fovDeg)) view.fovDeg = clampFov(next.fovDeg);
  }

  function stopMotion() {
    velocity.az = 0;
    velocity.alt = 0;
  }

  /** Cancels any gesture in progress (e.g. when input gets disabled). */
  function cancelGesture() {
    for (const id of pointers.keys()) element.releasePointerCapture?.(id);
    pointers.clear();
    gesture = null;
    keys.clear();
    stopMotion();
    setDragging(false);
  }

  function dispose() {
    cancelGesture();
    element.removeEventListener('pointerdown', onPointerDown);
    element.removeEventListener('pointermove', onPointerMove);
    element.removeEventListener('pointerup', onPointerUp);
    element.removeEventListener('pointercancel', onPointerUp);
    element.removeEventListener('pointerleave', onPointerLeave);
    element.removeEventListener('wheel', onWheel);
    element.removeEventListener('keydown', onKeyDown);
    element.removeEventListener('keyup', onKeyUp);
    element.removeEventListener('blur', onBlur);
  }

  return {
    view,
    update,
    apply,
    setView,
    stopMotion,
    cancelGesture,
    isDragging: () => dragging,
    hasActiveGesture: () => gesture !== null,
    dispose,
  };
}
