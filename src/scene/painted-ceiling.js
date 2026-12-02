// The painted ceiling: instanced hand-made crosses in mineral pigments, and a marker (larger
// cross with a hand-drawn ring) for each ceiling POI. Both burn away with the rock.
import * as THREE from 'three';
import { noiseGLSL, outputGLSL } from './shaders/noise.js';
import { bakeGLSL, dissolveGLSL, dissolveUniforms, fireLightGLSL, fireLightUniforms } from './shaders/common.js';

const crossGLSL = /* glsl */ `
  // Signed distance to a hand-painted four-armed cross; p in [-1, 1]^2. Every arm has its
  // own length, width, slight bend and wobble, like a finger or yucca brush stroke.
  // thick: arm half-width as a fraction of the half-span (white crosses are chunky, about a
  // quarter to a third of the span wide; black ones thinner). Arms end bluntly (squared
  // with slightly rounded corners), as a stamped or daubed stroke does.
  float paintedCross(vec2 p, float seed, float thick) {
    float best = 1e3;
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      float ang = fk * 1.5707963 + (hash12(vec2(seed * 11.0, fk)) - 0.5) * 0.2;
      vec2 axis = vec2(cos(ang), sin(ang));
      vec2 perp = vec2(-axis.y, axis.x);
      float len = 0.72 + 0.22 * hash12(vec2(seed * 3.1, fk + 7.0));
      float width = thick * (0.88 + 0.24 * hash12(vec2(seed * 5.3, fk + 2.0)));
      float bend = (hash12(vec2(seed * 7.7, fk + 4.0)) - 0.5) * 0.1;
      float t = dot(p, axis);
      float s = dot(p, perp) - bend * t * t;
      float tc = clamp(t, 0.0, len);
      float wobble = 1.0 + 0.22 * (vnoise(vec2(tc * 7.0, seed * 13.0 + fk * 3.0)) - 0.5);
      float w = width * (1.0 - 0.1 * tc / len) * wobble;
      float corner = w * 0.3;
      vec2 q = vec2(abs(t - len * 0.5) - len * 0.5, abs(s) - w) + corner;
      float box = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
      best = min(best, box);
    }
    return best;
  }

  // Coverage of pigment on rough rock: ragged edges, patchy body, rock pores showing through.
  float paintCoverage(vec2 p, float seed, float d) {
    d += 0.035 * (vnoise(p * 15.0 + seed * 17.0) - 0.5) + 0.015 * (vnoise(p * 40.0) - 0.5);
    float aa = max(fwidth(d), 1e-4);
    float shape = 1.0 - smoothstep(-aa, aa, d);
    float patchAmt = smoothstep(0.1, 0.55, vnoise(p * 5.0 + seed * 29.0) * 0.6 + vnoise(p * 19.0) * 0.4 + 0.14);
    float pores = smoothstep(0.08, 0.2, vnoise(p * 55.0 + seed * 3.0));
    return shape * mix(0.5, 1.0, patchAmt) * mix(0.55, 1.0, pores);
  }

  // Dry, chalky clay: the body of the stroke is mottled and streaked, with the rock grain
  // showing through in specks.
  float chalk(vec2 p, float seed) {
    float mottle = vnoise(p * 7.0 + seed * 31.0) * 0.55 + vnoise(p * 23.0 - seed * 5.0) * 0.45;
    float specks = vnoise(p * 70.0 + seed * 9.0);
    return mix(0.62, 1.0, smoothstep(0.2, 0.7, mottle)) * mix(0.72, 1.0, smoothstep(0.15, 0.35, specks));
  }

  // Spattered flecks thrown around a larger cross while it was daubed.
  float spatter(vec2 p, float seed) {
    vec2 cell = floor(p * 9.0);
    vec2 f = fract(p * 9.0);
    float h = hash12(cell + seed * 37.0);
    if (h > 0.3) return 0.0;
    vec2 c = vec2(hash12(cell + 3.1 + seed), hash12(cell + 7.7 + seed));
    float rad = 0.07 + 0.16 * hash12(cell + 11.3);
    float d = length(f - c) - rad;
    float aa = max(fwidth(d), 1e-4);
    return (1.0 - smoothstep(-aa, aa, d)) * (0.6 + 0.4 * h / 0.3);
  }
`;

const decalVertex = /* glsl */ `
  attribute vec3 aPigment;
  attribute float aSeed;
  attribute float aSize;
  varying float vSize;
  varying vec2 vP;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vPigment;
  varying float vSeed;
  void main() {
    vec4 local = vec4(position, 1.0);
    vec3 n = vec3(0.0, 0.0, 1.0);
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
      n = mat3(instanceMatrix) * n;
    #endif
    vec4 world = modelMatrix * local;
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * n);
    vP = position.xy * 2.0;
    vPigment = aPigment;
    vSeed = aSeed;
    vSize = aSize;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const decalFragment = /* glsl */ `
  ${fireLightUniforms}
  ${dissolveUniforms}
  varying vec2 vP;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec3 vPigment;
  varying float vSeed;
  varying float vSize;
  ${noiseGLSL}
  ${fireLightGLSL}
  ${bakeGLSL}
  ${dissolveGLSL}
  ${crossGLSL}
  void main() {
    float light = dot(vPigment, vec3(0.3, 0.55, 0.15));
    float isWhite = step(0.4, light);
    float thick = mix(0.16 + 0.04 * hash12(vec2(vSeed, 9.9)), 0.2 + 0.05 * hash12(vec2(vSeed, 9.9)), isWhite);
    float d = paintedCross(vP, vSeed, thick);
    float a = d < 0.12 ? paintCoverage(vP, vSeed, d) : 0.0;
    if (isWhite > 0.5) {
      a *= chalk(vP, vSeed);
      // Larger white crosses carry flecks of spattered clay around them.
      if (vSize > 1.05 && d > 0.02) a = max(a, 0.8 * spatter(vP, vSeed) * smoothstep(1.0, 0.45, length(vP)));
    }
    // About a quarter of the crosses were stamped twice: a fainter, slightly shifted and
    // turned second impression smears or doubles the arms.
    if (hash12(vec2(vSeed * 17.0, 2.3)) < 0.27) {
      float ang = (hash12(vec2(vSeed, 5.1)) - 0.5) * 0.22;
      vec2 shift = (vec2(hash12(vec2(vSeed, 6.2)), hash12(vec2(vSeed, 7.3))) - 0.5) * 0.24;
      vec2 q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * (vP - shift);
      float d2 = paintedCross(q, vSeed + 0.071, thick);
      if (d2 < 0.12) a = max(a, 0.6 * paintCoverage(q, vSeed + 0.5, d2));
    }
    if (a < 0.01) discard;
    vec3 N = normalize(vNormalW);
    float grain = snoise(vWorld * 55.0);
    vec3 color = vPigment * (0.9 + 0.1 * grain) * fireLight(N, vWorld);
    if (applyDissolve(color, vWorld) <= 0.0) discard;
    gl_FragColor = vec4(color, a * 0.94);
    ${outputGLSL}
  }
`;

const markerFragment = /* glsl */ `
  ${fireLightUniforms}
  ${dissolveUniforms}
  uniform vec3 uLightPigment;
  uniform vec3 uCenter;
  uniform vec3 uDarkPigment;
  uniform vec3 uGlowColor;
  uniform float uSeed;
  uniform float uEmphasis;
  uniform float uPulse;
  uniform float uPulseHz;
  varying vec2 vP;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  ${noiseGLSL}
  ${fireLightGLSL}
  ${bakeGLSL}
  ${dissolveGLSL}
  ${crossGLSL}

  float stroke(float dist, float width) {
    float aa = max(fwidth(dist), 1e-4);
    return 1.0 - smoothstep(width - aa, width + aa, abs(dist));
  }

  void main() {
    vec2 p = vP;
    // White on soot, black on bare rock, decided under the marker itself.
    float onSoot = step(0.5, texture2D(uBakeData, bakeUv(normalize(uCenter - uEyePos))).g);
    vec3 uRingColor = mix(uDarkPigment, uLightPigment, onSoot);
    vec3 uCrossColor = uRingColor;
    float wave = 0.5 + 0.5 * sin(uTime * 6.2832 * uPulseHz);
    float pulse = uPulse * wave;

    // Central cross, painted in white clay.
    vec2 cp = p / 0.5;
    float crossThick = dot(uCrossColor, vec3(0.3, 0.55, 0.15)) > 0.4 ? 0.22 : 0.17;
    float crossA = paintCoverage(cp, uSeed, paintedCross(cp, uSeed, crossThick));

    // Hand-drawn ring: a slightly lopsided first pass and a partial second pass.
    float r = length(p);
    float th = atan(p.y, p.x);
    float scale = 1.0 + 0.035 * pulse;
    float ringR = (0.8 + 0.025 * sin(th * 2.0 + uSeed * 6.0) + 0.05 * (vnoise(vec2(th * 1.6 + uSeed * 10.0, 0.5)) - 0.5)) * scale;
    float w = 0.042 * (0.7 + 0.6 * vnoise(vec2(th * 5.0, uSeed * 7.0)));
    float ring = stroke(r - ringR, w);
    float a2 = mod(th - uSeed * 6.2832, 6.2832);
    float arc = smoothstep(0.0, 0.5, a2) * (1.0 - smoothstep(4.4, 5.1, a2));
    ring = max(ring, 0.55 * arc * stroke(r - ringR - 0.05 - 0.02 * sin(th * 3.0 + uSeed), w * 0.75));
    ring *= 0.5 + 0.5 * smoothstep(0.25, 0.7, vnoise(p * 30.0 + uSeed));

    vec3 N = normalize(vNormalW);
    vec3 light = fireLight(N, vWorld);
    // The ring takes the pigment that contrasts with the rock around it; emphasis and the
    // highlight pulse add a soft warm glow to it.
    vec3 glow = uGlowColor * (0.01 + 0.035 * uEmphasis + 0.06 * pulse);
    vec3 ringCol = uRingColor * light * (0.8 + 0.2 * uEmphasis) + glow;
    vec3 crossCol = uCrossColor * light + glow * 0.3;
    float ringAlpha = ring * (0.78 + 0.22 * max(uEmphasis, pulse));
    // A soft halo in the opposite tone keeps the ring legible where it crosses a soot edge.
    bool lightRing = dot(uRingColor, vec3(0.3, 0.55, 0.15)) > 0.4;
    vec3 haloCol = (lightRing ? vec3(0.012, 0.011, 0.011) : vec3(0.7, 0.55, 0.42)) * light;
    float halo = stroke(r - ringR, w * 2.6) * 0.45;
    float alpha = max(max(crossA, ringAlpha), halo);
    if (alpha < 0.01) discard;
    vec3 color = mix(haloCol, ringCol, ringAlpha / max(max(ringAlpha, halo), 1e-3));
    color = mix(color, crossCol, crossA / max(alpha, 1e-3));
    if (applyDissolve(color, vWorld) <= 0.0) discard;
    gl_FragColor = vec4(color, alpha);
    ${outputGLSL}
  }
`;

const D2R = Math.PI / 180;

/** Orientation for a decal lying on the rock at point p with eye-facing normal n. */
function decalMatrix(p, n, rotationDeg, size, eyeDir, offset) {
  const N = new THREE.Vector3(...n);
  const helper = Math.abs(N.y) > 0.9 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  const U = new THREE.Vector3().crossVectors(helper, N).normalize();
  const V = new THREE.Vector3().crossVectors(N, U);
  const rot = new THREE.Matrix4().makeBasis(U, V, N);
  rot.multiply(new THREE.Matrix4().makeRotationZ(rotationDeg * D2R));
  const pos = new THREE.Vector3(p[0] - eyeDir[0] * offset, p[1] - eyeDir[1] * offset, p[2] - eyeDir[2] * offset);
  return new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromRotationMatrix(rot), new THREE.Vector3(size, size, size));
}

/**
 * @param {{config:object, shape:object, uniforms:object, paintedStars:Array, sootPatches?:Array,
 *   ceilingPois:Array}} opts
 */
export function createPaintedCeiling({ config, shape, uniforms, paintedStars, sootPatches = [], ceilingPois }) {
  const cfg = config.paint;
  const group = new THREE.Group();
  group.name = 'painted-ceiling';
  const disposables = [];

  // Painted stars, exactly as given by the content (a scattered field).
  const plane = new THREE.PlaneGeometry(1, 1);
  disposables.push(plane);
  if (paintedStars.length) {
    const decalMaterial = new THREE.ShaderMaterial({
      vertexShader: decalVertex,
      fragmentShader: decalFragment,
      uniforms,
      defines: { DISSOLVE_BAKED: '' },
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.InstancedMesh(plane, decalMaterial, paintedStars.length);
    const pigments = new Float32Array(paintedStars.length * 3);
    const seeds = new Float32Array(paintedStars.length);
    const sizes = new Float32Array(paintedStars.length);
    paintedStars.forEach((star, i) => {
      const dir = shape.planDirection(star.x, star.y);
      const size = cfg.baseSizeM * (Number.isFinite(star.size) ? star.size : 1);
      const m = decalMatrix(shape.point(dir), shape.normal(dir), star.rotationDeg ?? 0, size, dir, cfg.surfaceOffsetM);
      mesh.setMatrixAt(i, m);
      pigments.set(cfg.colors[star.color] ?? cfg.colors.black, i * 3);
      seeds[i] = (i * 0.754877666 + 0.13) % 1;
      sizes[i] = Number.isFinite(star.size) ? star.size : 1;
    });
    mesh.geometry = plane.clone();
    mesh.geometry.setAttribute('aPigment', new THREE.InstancedBufferAttribute(pigments, 3));
    mesh.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    mesh.geometry.setAttribute('aSize', new THREE.InstancedBufferAttribute(sizes, 1));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    mesh.renderOrder = 10;
    group.add(mesh);
    disposables.push(mesh.geometry, decalMaterial);
  }

  // Markers for ceiling POIs.
  const markers = [];
  ceilingPois.forEach((poi, i) => {
    const pos = poi.ceilingPosition ?? { x: 0, y: 0 };
    const dir = shape.planDirection(pos.x ?? 0, pos.y ?? 0);
    const point = shape.point(dir);
    const own = {
      uLightPigment: { value: new THREE.Vector3(...cfg.colors.white) },
      uCenter: { value: new THREE.Vector3(...point) },
      uDarkPigment: { value: new THREE.Vector3(...cfg.colors.black) },
      uGlowColor: { value: new THREE.Vector3(...cfg.markerGlowColor) },
      uSeed: { value: 0.31 + i * 0.217 },
      uEmphasis: { value: 0 },
      uPulse: { value: 0 },
      uPulseHz: { value: cfg.markerPulseHz },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: decalVertex,
      fragmentShader: markerFragment,
      uniforms: { ...uniforms, ...own },
      defines: { DISSOLVE_BAKED: '' },
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(plane, material);
    const m = decalMatrix(point, shape.normal(dir), 8 + i * 23, cfg.markerSizeM, dir, cfg.surfaceOffsetM * 1.5);
    m.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.renderOrder = 11;
    mesh.frustumCulled = false;
    group.add(mesh);
    disposables.push(material);
    markers.push({
      id: poi.id,
      dir,
      position: new THREE.Vector3(...point),
      sizeM: cfg.markerSizeM,
      emphasis: own.uEmphasis,
      pulse: own.uPulse,
      targetEmphasis: 0,
      targetPulse: 0,
    });
  });

  /** state: {emphasis 0..1, pulse 0|1} targets for a marker. */
  function setMarkerState(id, emphasis, pulse) {
    const marker = markers.find((m) => m.id === id);
    if (!marker) return;
    marker.targetEmphasis = emphasis;
    marker.targetPulse = pulse;
  }

  function update(dtSec) {
    const k = 1 - Math.exp(-5 * dtSec);
    for (const m of markers) {
      m.emphasis.value += (m.targetEmphasis - m.emphasis.value) * k;
      m.pulse.value += (m.targetPulse - m.pulse.value) * k;
    }
  }

  return {
    group,
    markers,
    setMarkerState,
    update,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
