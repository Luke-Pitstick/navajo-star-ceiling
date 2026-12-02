import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { solveFraming } from './framing.js';
import { altAzToWorld } from '../astro/coords.js';

const D2R = Math.PI / 180;

function project(view, fovDeg, aspect, target) {
  const camera = new PerspectiveCamera(fovDeg, aspect, 0.1, 100);
  camera.rotation.set(view.altitudeDeg * D2R, -view.azimuthDeg * D2R, 0, 'YXZ');
  camera.updateMatrixWorld();
  const p = new Vector3(...target).multiplyScalar(10).project(camera);
  return { x: (p.x + 1) / 2, y: (1 - p.y) / 2 };
}

describe('solveFraming', () => {
  const cases = [
    { alt: 10, az: 200, fov: 40, framing: { x: 0.68, y: 0.5 } },
    { alt: 45, az: 20, fov: 30, framing: { x: 0.68, y: 0.5 } },
    { alt: 70, az: 300, fov: 55, framing: { x: 0.3, y: 0.62 } },
    { alt: 80, az: 90, fov: 25, framing: { x: 0.68, y: 0.5 } },
    { alt: -20, az: 0, fov: 45, framing: { x: 0.5, y: 0.5 } },
  ];
  for (const c of cases) {
    it(`frames alt ${c.alt} az ${c.az} at (${c.framing.x}, ${c.framing.y})`, () => {
      const target = altAzToWorld(c.alt, c.az);
      const aspect = 1440 / 900;
      const view = solveFraming({ target, fovDeg: c.fov, aspect, framing: c.framing, minPitchDeg: -32, maxPitchDeg: 89.5 });
      expect(view.offsetScale).toBe(1);
      const s = project(view, c.fov, aspect, target);
      expect(s.x).toBeCloseTo(c.framing.x, 6);
      expect(s.y).toBeCloseTo(c.framing.y, 6);
    });
  }

  it('degrades gracefully at the zenith with an off-center framing point', () => {
    const target = altAzToWorld(89.9, 10);
    const aspect = 1.6;
    const view = solveFraming({ target, fovDeg: 30, aspect, framing: { x: 0.68, y: 0.5 }, minPitchDeg: -8, maxPitchDeg: 89.5 });
    expect(view.offsetScale).toBeLessThan(1);
    const s = project(view, 30, aspect, target);
    // On screen and between the center and the requested point.
    expect(s.x).toBeGreaterThanOrEqual(0.49);
    expect(s.x).toBeLessThanOrEqual(0.69);
    expect(s.y).toBeGreaterThan(0.3);
    expect(s.y).toBeLessThan(0.7);
  });
});
