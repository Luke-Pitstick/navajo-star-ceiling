// Rendering pipeline: always through an EffectComposer (so additive layers blend in linear
// HDR and look the same with or without bloom), with a restrained, reduced-resolution bloom
// and an adaptive pixel-ratio scaler that keeps the frame rate up on slower GPUs.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createPipeline({ renderer, scene, camera, config }) {
  const cfg = config.post;
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const target = new THREE.WebGLRenderTarget(size.x, size.y, {
    type: THREE.HalfFloatType,
    samples: 0,
  });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), cfg.bloomStrength, cfg.bloomRadius, cfg.bloomThreshold);
  bloom.enabled = cfg.bloom;
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Adaptive quality state. `pixelRatio` is the scaler's current cap; the caller applies it.
  const perf = {
    sum: 0,
    count: 0,
    fastWindows: 0,
    pixelRatio: config.renderer.maxPixelRatio,
    ceiling: config.renderer.maxPixelRatio,
    lastIncreaseWindow: -1,
    window: 0,
    onQualityChange: null,
  };

  function setSize(width, height, pixelRatio) {
    // Multisampling only where pixels are big enough for stair-stepping to show.
    const samples = pixelRatio < cfg.msaaBelowPixelRatio ? cfg.msaaSamples : 0;
    for (const t of [composer.renderTarget1, composer.renderTarget2]) {
      if (t.samples !== samples) {
        t.samples = samples;
        t.dispose();
      }
    }
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(width, height);
    // The bloom is soft by nature: compute it on a smaller buffer (it blends back up).
    const s = cfg.bloomResolutionScale;
    bloom.setSize(Math.max(1, Math.round(width * pixelRatio * s)), Math.max(1, Math.round(height * pixelRatio * s)));
  }

  /** Records a frame interval; adapts the pixel ratio (and, last, bloom) to the frame rate. */
  function recordFrame(intervalMs) {
    if (!cfg.autoFallback || !(intervalMs > 0) || intervalMs > 250) return;
    perf.sum += intervalMs;
    perf.count += 1;
    if (perf.count < cfg.sampleFrames) return;
    const avg = perf.sum / perf.count;
    perf.sum = 0;
    perf.count = 0;
    perf.window += 1;
    const minRatio = config.renderer.minPixelRatio;
    if (avg > cfg.slowFrameMs) {
      perf.fastWindows = 0;
      // A recent increase that made things slow again: do not try that level any more.
      if (perf.window - perf.lastIncreaseWindow <= 3) perf.ceiling = perf.pixelRatio - cfg.pixelRatioStep;
      if (perf.pixelRatio > minRatio + 1e-3) {
        perf.pixelRatio = Math.max(minRatio, perf.pixelRatio - cfg.pixelRatioStep);
        perf.onQualityChange?.({ pixelRatio: perf.pixelRatio });
      } else if (bloom.enabled) {
        bloom.enabled = false;
        perf.onQualityChange?.({ bloom: false });
      }
      return;
    }
    if (avg < cfg.fastFrameMs) {
      perf.fastWindows += 1;
      if (perf.fastWindows >= cfg.fastWindowsToRecover && perf.pixelRatio < perf.ceiling - 1e-3) {
        perf.fastWindows = 0;
        perf.lastIncreaseWindow = perf.window;
        perf.pixelRatio = Math.min(perf.ceiling, perf.pixelRatio + cfg.pixelRatioStep);
        perf.onQualityChange?.({ pixelRatio: perf.pixelRatio });
      }
    } else {
      perf.fastWindows = 0;
    }
  }

  function resetPerf() {
    perf.sum = 0;
    perf.count = 0;
  }

  function render() {
    composer.render();
  }

  function dispose() {
    bloom.dispose();
    composer.dispose();
    target.dispose();
  }

  return {
    render,
    setSize,
    recordFrame,
    resetPerf,
    perf,
    setBloom: (on) => (bloom.enabled = on),
    isBloomEnabled: () => bloom.enabled,
    dispose,
  };
}
