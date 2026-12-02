// Navajo sky figures: four-pointed cross sprites over the member stars and hand-drawn,
// chalky great-circle strokes for the figure lines. Lives inside the celestial sphere group.
import * as THREE from 'three';
import { angleBetweenDeg } from '../astro/coords.js';
import { noise1 } from './util/random.js';
import { noiseGLSL, outputAdditiveGLSL } from './shaders/noise.js';

const crossVertex = /* glsl */ `
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  varying float vSeed;
  varying float vHorizon;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 dir = normalize(world.xyz - cameraPosition);
    vHorizon = smoothstep(0.003, 0.011, dir.y);
    vSeed = aSeed;
    gl_PointSize = aSize * uPixelRatio;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const crossFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vSeed;
  varying float vHorizon;
  ${noiseGLSL}
  // Half-width of a tapered arm at distance t (0 = center, 1 = tip), slightly irregular.
  float armWidth(float t, float seed) {
    float wobble = 1.0 + 0.22 * sin(t * 9.0 + seed * 31.0) + 0.12 * sin(t * 17.0 + seed * 7.0);
    return (0.2 * pow(max(1.0 - t, 0.0), 0.85) + 0.025) * wobble;
  }
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float ang = (vSeed - 0.5) * 0.45;
    p = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
    // Each of the four arms gets its own length.
    float lenX = p.x > 0.0 ? 0.86 + 0.14 * fract(vSeed * 7.13) : 0.86 + 0.14 * fract(vSeed * 3.71);
    float lenY = p.y > 0.0 ? 0.86 + 0.14 * fract(vSeed * 5.17) : 0.86 + 0.14 * fract(vSeed * 9.31);
    float ax = abs(p.x) / lenX;
    float ay = abs(p.y) / lenY;
    float dH = abs(p.y) - armWidth(ax, vSeed);
    float dV = abs(p.x) - armWidth(ay, vSeed + 0.37);
    float d = min(ax < 1.0 ? dH : 1.0, ay < 1.0 ? dV : 1.0);
    float aa = fwidth(d) * 1.2 + 1e-4;
    float shape = 1.0 - smoothstep(-aa, aa, d);
    // Keep the real star visible in the middle of the cross.
    float hole = smoothstep(0.16, 0.3, length(p));
    float grain = 0.72 + 0.28 * vnoise(p * 9.0 + vSeed * 40.0);
    float a = shape * hole * grain * uOpacity * vHorizon;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor * a, 1.0);
    ${outputAdditiveGLSL}
  }
`;

const lineVertex = /* glsl */ `
  uniform vec2 uResolution;
  uniform float uPixelRatio;
  uniform float uWidth;
  uniform float uRadius;
  attribute vec3 aTangent;
  attribute float aSide;
  attribute float aArc;
  attribute float aTotal;
  attribute float aSeed;
  varying float vAcross;
  varying float vHalfWidth;
  varying float vArc;
  varying float vTotal;
  varying float vSeed;
  varying float vHorizon;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vHorizon = smoothstep(0.003, 0.011, normalize(world.xyz - cameraPosition).y);
    vec4 clip = projectionMatrix * viewMatrix * world;
    vec4 ahead = projectionMatrix * viewMatrix * modelMatrix * vec4(position + aTangent * uRadius * 0.002, 1.0);
    // Pen pressure varies slowly along the stroke.
    float pressure = 0.8 + 0.4 * sin(aArc / max(aTotal, 1e-3) * 5.0 + aSeed * 23.0);
    float halfWidth = 0.5 * uWidth * uPixelRatio * pressure;
    float expand = halfWidth + 1.5;
    if (clip.w > 1e-3 && ahead.w > 1e-3) {
      vec2 s0 = clip.xy / clip.w * uResolution * 0.5;
      vec2 s1 = ahead.xy / ahead.w * uResolution * 0.5;
      vec2 dir = s1 - s0;
      dir = length(dir) > 1e-6 ? normalize(dir) : vec2(1.0, 0.0);
      vec2 normal = vec2(-dir.y, dir.x);
      clip.xy += normal * aSide * expand * 2.0 / uResolution * clip.w;
    }
    vAcross = aSide * expand;
    vHalfWidth = halfWidth;
    vArc = aArc;
    vTotal = aTotal;
    vSeed = aSeed;
    gl_Position = clip;
  }
`;

const lineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uPxPerDeg;
  uniform float uGapPx;
  varying float vAcross;
  varying float vHalfWidth;
  varying float vArc;
  varying float vTotal;
  varying float vSeed;
  varying float vHorizon;
  ${noiseGLSL}
  void main() {
    // Chalk: ragged edges and a broken, grainy body, anchored to the sky (degrees) so the
    // texture does not crawl while the view zooms.
    float g1 = vnoise(vec2(vArc * 5.0 + vSeed * 50.0, vAcross * 0.6));
    float g2 = vnoise(vec2(vArc * 13.0 + 7.0, vAcross * 1.4 + vSeed * 9.0));
    float edge = vHalfWidth * (0.7 + 0.45 * g1);
    float a = 1.0 - smoothstep(edge - 0.7, edge + 0.7, abs(vAcross));
    a *= 0.45 + 0.55 * smoothstep(0.25, 0.75, 0.6 * g2 + 0.5 * g1);
    float pressure = 0.62 + 0.38 * vnoise(vec2(vArc / max(vTotal, 1e-3) * 3.0 + vSeed * 31.0, 1.7));
    float ends = min(vArc, vTotal - vArc) * uPxPerDeg;
    a *= smoothstep(uGapPx, uGapPx + 7.0, ends);
    a *= pressure * uOpacity * vHorizon;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor * a, 1.0);
    ${outputAdditiveGLSL}
  }
`;

function slerp(a, b, t, theta) {
  if (theta < 1e-6) return a;
  const s = Math.sin(theta);
  const wa = Math.sin((1 - t) * theta) / s;
  const wb = Math.sin(t * theta) / s;
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function normalize(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

/** Builds ribbon geometry along great-circle arcs with a small hand-drawn wobble. */
function buildLineGeometry(lines, cfg, radius, seedBase) {
  const pos = [];
  const tan = [];
  const side = [];
  const arc = [];
  const total = [];
  const seed = [];
  const index = [];
  lines.forEach(([a, b], li) => {
    const thetaDeg = angleBetweenDeg(a, b);
    const theta = (thetaDeg * Math.PI) / 180;
    const n = Math.max(2, Math.ceil(thetaDeg / cfg.lineArcStepDeg));
    const axis = normalize(cross(a, b));
    const s = seedBase + li * 1.618;
    const amp = cfg.wobbleFraction * theta;
    const base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const p = slerp(a, b, f, theta);
      // Wobble perpendicular to the arc, zero at both ends so strokes still meet the stars.
      const envelope = Math.sin(Math.PI * f);
      const w = amp * envelope * (0.7 * noise1(f * 2.4 + s * 3.1, li + 1) + 0.3 * noise1(f * 7.0 + s, li + 5));
      const q = normalize([p[0] + axis[0] * w, p[1] + axis[1] * w, p[2] + axis[2] * w]);
      const t = normalize(cross(axis, q));
      for (const sd of [-1, 1]) {
        pos.push(q[0] * radius, q[1] * radius, q[2] * radius);
        tan.push(t[0], t[1], t[2]);
        side.push(sd);
        arc.push(f * thetaDeg);
        total.push(thetaDeg);
        seed.push((s * 0.137) % 1);
      }
      if (i < n) {
        const k = base + i * 2;
        index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aTangent', new THREE.Float32BufferAttribute(tan, 3));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute('aArc', new THREE.Float32BufferAttribute(arc, 1));
  g.setAttribute('aTotal', new THREE.Float32BufferAttribute(total, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  g.setIndex(index);
  return g;
}

function buildCrossGeometry(stars, cfg, radius, seedBase) {
  const pos = [];
  const size = [];
  const seed = [];
  stars.forEach((s, i) => {
    pos.push(s.vec[0] * radius, s.vec[1] * radius, s.vec[2] * radius);
    const scale = Math.max(0.75, Math.min(1.35, 1.18 - 0.07 * s.mag));
    size.push(cfg.crossSizePx * scale);
    seed.push(((seedBase + i) * 0.61803) % 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  return g;
}

/**
 * @param {{models:Array, config:object, starRadius:number, shared:object}} opts
 */
export function createConstellations({ models, config, starRadius, shared }) {
  const cfg = config.constellations;
  const group = new THREE.Group();
  group.name = 'sky-figures';
  const figures = new Map();
  const disposables = [];
  const radius = starRadius * 0.995;

  models.forEach((model, mi) => {
    const opacity = { value: cfg.quiet };
    const figure = { opacity, target: cfg.quiet };
    if (model.stars.length) {
      const geometry = buildCrossGeometry(model.stars, cfg, radius, mi * 13);
      const material = new THREE.ShaderMaterial({
        vertexShader: crossVertex,
        fragmentShader: crossFragment,
        uniforms: {
          uPixelRatio: shared.uPixelRatio,
          uColor: { value: new THREE.Vector3(...cfg.crossColor) },
          uOpacity: opacity,
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;
      points.renderOrder = -70;
      group.add(points);
      disposables.push(geometry, material);
    }
    if (model.lines.length) {
      const geometry = buildLineGeometry(model.lines, cfg, radius, mi * 7 + 1);
      const material = new THREE.ShaderMaterial({
        vertexShader: lineVertex,
        fragmentShader: lineFragment,
        uniforms: {
          uResolution: shared.uResolution,
          uPixelRatio: shared.uPixelRatio,
          uPxPerDeg: shared.uPxPerDeg,
          uWidth: { value: cfg.lineWidthPx },
          uRadius: { value: radius },
          uGapPx: { value: cfg.lineGapPx },
          uColor: { value: new THREE.Vector3(...cfg.lineColor) },
          uOpacity: opacity,
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.renderOrder = -75;
      group.add(mesh);
      disposables.push(geometry, material);
    }
    figures.set(model.id, figure);
  });

  /** Sets the opacity each figure eases toward. */
  function setTarget(id, value) {
    const figure = figures.get(id);
    if (figure) figure.target = value;
  }

  function update(dtSec) {
    const k = 1 - Math.exp(-cfg.stateFadePerSec * dtSec);
    for (const figure of figures.values()) {
      figure.opacity.value += (figure.target - figure.opacity.value) * k;
    }
  }

  return {
    group,
    setTarget,
    update,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
