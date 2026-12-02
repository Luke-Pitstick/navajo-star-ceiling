// Low silhouettes around the horizon: distant mesas and canyon rim, a nearer ridge, and a
// few juniper trees. Never higher than config.horizon.maxAltitudeDeg.
import * as THREE from 'three';
import { fbm3, mulberry32, noise1 } from './util/random.js';
import { noiseGLSL, outputGLSL } from './shaders/noise.js';

const D2R = Math.PI / 180;

const vertexShader = /* glsl */ `
  attribute float aTop;
  varying float vTop;
  varying vec3 vWorld;
  void main() {
    vTop = aTop;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRim;
  varying float vTop;
  varying vec3 vWorld;
  ${noiseGLSL}
  void main() {
    // A whisper of skyglow catches the very top edge; everything else is near black.
    float rim = smoothstep(0.9, 1.0, vTop);
    vec3 col = uColor + uRim * rim;
    gl_FragColor = vec4(col, 1.0);
    ${outputGLSL}
  }
`;

/** Angular distance (deg) of an azimuth outside the [from, to] notch (0 inside it). */
function outsideNotch(azDeg, notch) {
  const a = ((azDeg % 360) + 360) % 360;
  if (a >= notch.fromAzDeg && a <= notch.toAzDeg) return 0;
  const d1 = Math.abs(((a - notch.fromAzDeg + 540) % 360) - 180);
  const d2 = Math.abs(((a - notch.toAzDeg + 540) % 360) - 180);
  return Math.min(d1, d2);
}

/** Flattens a profile inside the southern notch; the rims rise only outside it. */
export function applyNotch(profile, notch) {
  if (!notch) return profile;
  return (azDeg) => {
    const h = profile(azDeg);
    const t = THREE.MathUtils.smoothstep(outsideNotch(azDeg, notch), 0, notch.edgeSoftDeg);
    const flat = Math.min(h, notch.maxDeg * (0.75 + 0.25 * noise1(azDeg * 0.8, 23)));
    return flat + (h - flat) * t;
  };
}

/** Altitude profile (degrees) of the distant mesas as a function of azimuth. */
export function createMesaProfile(cfg, seed = 7) {
  const rand = mulberry32(seed);
  const mesas = [];
  for (let i = 0; i < 9; i++) {
    mesas.push({
      center: rand() * 360,
      halfWidth: 4 + rand() * 16,
      height: cfg.baseAltitudeDeg + 0.8 + rand() * (cfg.maxAltitudeDeg - cfg.baseAltitudeDeg - 1.1),
      steep: 0.6 + rand() * 1.8,
    });
  }
  return (azDeg) => {
    let h = cfg.baseAltitudeDeg + 0.35 * (fbm3(azDeg * 0.05, 0.3, 1.7, 3) + 0.5);
    for (const m of mesas) {
      let off = Math.abs(azDeg - m.center) % 360;
      if (off > 180) off = 360 - off;
      // Flat top with steep, slightly stepped sides.
      const edge = THREE.MathUtils.smoothstep(m.halfWidth + m.steep, m.halfWidth - m.steep * 0.3, off);
      const step = THREE.MathUtils.smoothstep(m.halfWidth + m.steep * 3, m.halfWidth + m.steep, off) * 0.35;
      h = Math.max(h, cfg.baseAltitudeDeg + (m.height - cfg.baseAltitudeDeg) * Math.max(edge, step));
    }
    h += 0.08 * noise1(azDeg * 1.3, 3) + 0.04 * noise1(azDeg * 4.1, 9);
    return Math.min(h, cfg.maxAltitudeDeg);
  };
}

/** The combined horizon altitude (deg) seen in a direction: the max of both ridges. */
export function createHorizonProfiles(cfg) {
  const far = applyNotch(createMesaProfile(cfg), cfg.notch);
  const near = applyNotch(
    (az) => 0.25 + (cfg.nearRidgeMaxDeg - 0.25) * (0.5 + 0.5 * fbm3(az * 0.03, 4.4, 0.2, 3)) + 0.05 * noise1(az * 2, 17),
    cfg.notch,
  );
  return { far, near };
}

function buildRing(radius, eyeHeight, bottomDeg, profile, samples = 1440) {
  const pos = [];
  const top = [];
  const index = [];
  for (let i = 0; i <= samples; i++) {
    const az = (i / samples) * 360;
    const a = az * D2R;
    const x = Math.sin(a) * radius;
    const z = -Math.cos(a) * radius;
    const yTop = eyeHeight + Math.tan(profile(az % 360) * D2R) * radius;
    const yBottom = eyeHeight + Math.tan(bottomDeg * D2R) * radius;
    pos.push(x, yBottom, z, x, yTop, z);
    top.push(0, 1);
    if (i < samples) {
      const k = i * 2;
      index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 1));
  geometry.setIndex(index);
  return geometry;
}

/** A juniper silhouette: short crooked trunk and an irregular, lumpy crown. */
function buildJuniperShape(rand) {
  const shape = new THREE.Shape();
  const crownW = 0.75 + rand() * 0.5;
  const crownH = 0.8 + rand() * 0.45;
  const trunkH = 0.18 + rand() * 0.12;
  const lean = (rand() - 0.5) * 0.25;
  const steps = 48;
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const lump = 1 + 0.2 * noise1(t * 2.2 + rand() * 0.01, 11) + 0.12 * Math.sin(t * 7 + rand());
    const x = Math.cos(t) * crownW * 0.5 * lump + lean * (Math.sin(t) * 0.5 + 0.5);
    const y = trunkH + crownH * 0.5 + Math.sin(t) * crownH * 0.5 * lump;
    points.push(new THREE.Vector2(x, Math.max(y, trunkH * 0.7)));
  }
  shape.setFromPoints(points);
  const trunk = new THREE.Shape();
  trunk.moveTo(-0.05, -0.1);
  trunk.lineTo(0.05, -0.1);
  trunk.lineTo(0.04 + lean * 0.3, trunkH + 0.1);
  trunk.lineTo(-0.04 + lean * 0.3, trunkH + 0.1);
  trunk.closePath();
  return [shape, trunk];
}

export function createHorizon({ config }) {
  const cfg = config.horizon;
  const eye = config.camera.eyeHeight;
  const group = new THREE.Group();
  group.name = 'horizon';
  const disposables = [];

  const farMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uColor: { value: new THREE.Vector3(...cfg.color) },
      uRim: { value: new THREE.Vector3(...cfg.rimLightColor) },
    },
    side: THREE.DoubleSide,
  });
  const nearMaterial = farMaterial.clone();
  nearMaterial.uniforms.uColor.value.multiplyScalar(0.6);
  nearMaterial.uniforms.uRim.value.multiplyScalar(0.4);
  disposables.push(farMaterial, nearMaterial);

  const { far: mesaProfile, near: nearProfile } = createHorizonProfiles(cfg);
  const far = new THREE.Mesh(buildRing(cfg.radius, eye, cfg.bottomAltitudeDeg, mesaProfile), farMaterial);
  far.frustumCulled = false;
  group.add(far);
  disposables.push(far.geometry);

  const near = new THREE.Mesh(buildRing(cfg.nearRidgeRadius, eye, -3, nearProfile, 720), nearMaterial);
  near.frustumCulled = false;
  group.add(near);
  disposables.push(near.geometry);

  // Junipers stand on the near ridge, scaled so their tops stay under the altitude limit.
  const rand = mulberry32(cfg.juniperSeed);
  for (let i = 0; i < cfg.junipers; i++) {
    let az = rand() * 360;
    // Keep trees out of the southern notch (and its soft edges).
    while (cfg.notch && outsideNotch(az, cfg.notch) < cfg.notch.edgeSoftDeg + 3) az = rand() * 360;
    const dist = cfg.nearRidgeRadius * (0.92 + rand() * 0.06);
    const baseAlt = nearProfile(az) - 0.15;
    const heightM = 3.5 + rand() * 3;
    const topAlt = baseAlt + Math.atan(heightM / dist) / D2R;
    const scale = topAlt > cfg.maxAltitudeDeg - 0.2 ? heightM * ((cfg.maxAltitudeDeg - 0.2 - baseAlt) / (topAlt - baseAlt)) : heightM;
    const shapes = buildJuniperShape(rand);
    const geometry = new THREE.ShapeGeometry(shapes, 6);
    const top = new Float32Array(geometry.attributes.position.count);
    geometry.setAttribute('aTop', new THREE.BufferAttribute(top, 1));
    const tree = new THREE.Mesh(geometry, nearMaterial);
    const a = az * D2R;
    tree.position.set(Math.sin(a) * dist, eye + Math.tan(baseAlt * D2R) * dist, -Math.cos(a) * dist);
    tree.scale.setScalar(scale / 1.5);
    tree.lookAt(0, tree.position.y, 0);
    group.add(tree);
    disposables.push(geometry);
  }

  return {
    group,
    mesaProfile,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
