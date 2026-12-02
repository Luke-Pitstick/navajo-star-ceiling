// The hearth, 2.4 m due north of the eye, directly beneath Polaris: a small open ground
// fire of juniper and pinyon branches fed in like spokes over a coal bed, a few plain
// stones, optional woodpile and plain clay pot, layered flames, sparks, glow and a warm
// flickering PointLight that also drives the custom shaders' firelight uniforms.
import * as THREE from 'three';
import { fbm3, mulberry32, noise1 } from './util/random.js';
import {
  branchFragment,
  clayFragment,
  coalFragment,
  flameFragment,
  flameVertex,
  glowFragment,
  litVertex,
  sparkFragment,
  sparkVertex,
} from './shaders/fire.js';
import { createLooseRockUniforms, createRockMaterial } from './shelter.js';

const D2R = Math.PI / 180;

function fireUniforms(shared, config) {
  return {
    uFirePos: shared.uFirePos,
    uFireColor: shared.uFireColor,
    uFireLevel: shared.uFireLevel,
    uAmbient: shared.uAmbient,
    uSkyFill: { value: new THREE.Vector3(...config.shelter.skyFill) },
    uTime: shared.uTime,
  };
}

/** A slightly bent, tapering branch along +Y (uv.y = 1 at the tip). */
function buildBranchGeometry(length, radius, bend, seed) {
  const geometry = new THREE.CylinderGeometry(radius * 0.75, radius, length, 9, 12, false);
  geometry.translate(0, length / 2, 0);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / length;
    const knob = 1 + 0.12 * fbm3(pos.getX(i) * 30 + seed, y * 8, pos.getZ(i) * 30, 2);
    pos.setX(i, pos.getX(i) * knob + bend * Math.sin(Math.PI * y) * length * 0.25);
    pos.setZ(i, pos.getZ(i) * knob);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function buildStoneGeometry(size, seed) {
  const geometry = new THREE.IcosahedronGeometry(size, 3);
  const pos = geometry.attributes.position;
  const rnd = mulberry32(Math.floor(seed * 13) + 7);
  const planes = [];
  for (let k = 0; k < 6; k++) {
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(rnd() * 1.6 - 0.6);
    planes.push([Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th), size * (0.62 + rnd() * 0.25)]);
  }
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n = fbm3(v.x * 9 + seed, v.y * 9, v.z * 9 - seed, 3);
    v.multiplyScalar(1 + 0.12 * n);
    // Broken faces: clip against a few random planes so the stone reads as a fractured,
    // weathered block rather than a smooth pebble.
    for (const [px, py, pz, c] of planes) {
      const dd = v.x * px + v.y * py + v.z * pz - c;
      if (dd > 0) v.set(v.x - px * dd, v.y - py * dd, v.z - pz * dd);
    }
    v.y *= 0.62;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Plain round-bodied pot with a short neck (no decoration). */
function buildPotGeometry(radius, height) {
  const profile = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const body = Math.sin(Math.PI * Math.min(t / 0.82, 1)) * radius;
    const neck = t > 0.8 ? radius * (0.55 + (t - 0.8) * 0.9) : 0;
    profile.push(new THREE.Vector2(Math.max(t > 0.8 ? neck : body, 0.01), t * height));
  }
  const geometry = new THREE.LatheGeometry(profile, 32);
  geometry.computeVertexNormals();
  return geometry;
}

export function createFire({ config, shared, eye }) {
  const cfg = config.fire;
  const group = new THREE.Group();
  group.name = 'fire';
  const origin = new THREE.Vector3(...cfg.position);
  group.position.copy(origin);
  const disposables = [];
  const lit = fireUniforms(shared, config);

  // Warm point light: the canonical flicker state.
  const light = new THREE.PointLight(new THREE.Color(...cfg.lightColor), cfg.lightIntensity, 0, 2);
  light.position.set(0, cfg.lightHeight, 0);
  group.add(light);

  // Coal bed.
  const coalGeometry = new THREE.CircleGeometry(cfg.coalBedRadius, 48);
  coalGeometry.rotateX(-Math.PI / 2);
  const coalMaterial = new THREE.ShaderMaterial({
    vertexShader: litVertex,
    fragmentShader: coalFragment,
    uniforms: { ...lit, uRadius: { value: cfg.coalBedRadius } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const coals = new THREE.Mesh(coalGeometry, coalMaterial);
  coals.position.y = 0.006;
  group.add(coals);
  disposables.push(coalGeometry, coalMaterial);

  // Branches fed toward the center like spokes; inner ends burning.
  const branchMaterial = new THREE.ShaderMaterial({
    vertexShader: litVertex,
    fragmentShader: branchFragment,
    uniforms: { ...lit, uBurn: { value: 1 }, uSeed: { value: 0.3 } },
  });
  disposables.push(branchMaterial);
  cfg.logs.forEach(([azDeg, length, radius, tiltDeg, bend], i) => {
    const geometry = buildBranchGeometry(length, radius, bend, i * 3.7);
    const branch = new THREE.Mesh(geometry, branchMaterial);
    const az = azDeg * D2R;
    // The branch points from its outer end toward the center: +Y of the geometry must aim
    // at the center and rise by the tilt angle.
    const outward = new THREE.Vector3(Math.sin(az), 0, -Math.cos(az));
    const inner = outward.clone().multiplyScalar(cfg.logInnerRadius).setY(radius + 0.03 + length * Math.sin(tiltDeg * D2R) * 0.15);
    const dir = outward.clone().negate().multiplyScalar(Math.cos(tiltDeg * D2R)).setY(Math.sin(tiltDeg * D2R)).normalize();
    const start = inner.clone().addScaledVector(dir, -length);
    start.y = Math.max(start.y, radius * 0.7);
    const realDir = inner.clone().sub(start).normalize();
    branch.position.copy(start);
    branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), realDir);
    group.add(branch);
    disposables.push(geometry);
  });

  // A few plain stones beside the fire.
  const stoneMaterial = createRockMaterial(createLooseRockUniforms(config, shared));
  disposables.push(stoneMaterial);
  for (const [azDeg, dist, size] of cfg.stones) {
    const geometry = buildStoneGeometry(size, azDeg);
    const stone = new THREE.Mesh(geometry, stoneMaterial);
    const az = azDeg * D2R;
    stone.position.set(Math.sin(az) * dist, size * 0.25, -Math.cos(az) * dist);
    stone.rotation.y = azDeg * 0.37;
    group.add(stone);
    disposables.push(geometry);
  }

  // Optional woodpile of unburned branches.
  if (cfg.woodpile?.enabled) {
    const pileMaterial = new THREE.ShaderMaterial({
      vertexShader: litVertex,
      fragmentShader: branchFragment,
      uniforms: { ...lit, uBurn: { value: 0 }, uSeed: { value: 0.8 } },
    });
    disposables.push(pileMaterial);
    const pile = new THREE.Group();
    const rand = mulberry32(19);
    for (let i = 0; i < cfg.woodpile.count; i++) {
      const length = 0.8 + rand() * 0.5;
      const radius = 0.02 + rand() * 0.018;
      const geometry = buildBranchGeometry(length, radius, (rand() - 0.5) * 0.15, i * 5.1);
      const stick = new THREE.Mesh(geometry, pileMaterial);
      const layer = i < 4 ? 0 : 1;
      stick.position.set(-length / 2, radius + layer * 0.045, (i % 4) * 0.07 - 0.1 + layer * 0.035);
      stick.rotation.z = -Math.PI / 2 + (rand() - 0.5) * 0.12;
      stick.rotation.y = (rand() - 0.5) * 0.25;
      pile.add(stick);
      disposables.push(geometry);
    }
    const [px, pz] = cfg.woodpile.position;
    pile.position.set(px - origin.x, 0, pz - origin.z);
    pile.rotation.y = cfg.woodpile.yawDeg * D2R;
    group.add(pile);
  }

  // Optional plain clay pot.
  if (cfg.clayPot?.enabled) {
    const geometry = buildPotGeometry(cfg.clayPot.radius, cfg.clayPot.height);
    const material = new THREE.ShaderMaterial({
      vertexShader: litVertex,
      fragmentShader: clayFragment,
      uniforms: { ...lit, uAlbedo: { value: new THREE.Vector3(0.2, 0.1, 0.06) } },
    });
    const pot = new THREE.Mesh(geometry, material);
    const [px, pz] = cfg.clayPot.position;
    pot.position.set(px - origin.x, -0.01, pz - origin.z);
    group.add(pot);
    disposables.push(geometry, material);
  }

  // Flames: layered billboards turned toward the (fixed) eye.
  const flames = new THREE.Group();
  const toEye = new THREE.Vector3(eye.x - origin.x, 0, eye.z - origin.z).normalize();
  const flameYaw = Math.atan2(toEye.x, toEye.z);
  const rand = mulberry32(77);
  const flameUniforms = [];
  for (let i = 0; i < cfg.flameLayers; i++) {
    const core = i === 0;
    // A tall central tongue plus shorter licks rising from where the branches meet.
    const w = cfg.flameWidth * (core ? 0.8 : 0.45 + rand() * 0.4);
    const h = cfg.flameHeight * (core ? 1.0 : 0.45 + rand() * 0.5);
    const geometry = new THREE.PlaneGeometry(w, h);
    geometry.translate(0, h / 2, 0);
    const uniforms = {
      uTime: shared.uTime,
      uSeed: { value: rand() * 10 },
      uLevel: { value: 1 },
      uSpeed: { value: 0.85 + rand() * 0.4 },
      uBrightness: { value: core ? 0.62 : 0.34 + rand() * 0.2 },
    };
    flameUniforms.push(uniforms);
    const material = new THREE.ShaderMaterial({
      vertexShader: flameVertex,
      fragmentShader: flameFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const flame = new THREE.Mesh(geometry, material);
    const ring = core ? 0 : 0.07 + rand() * 0.06;
    const ang = (i / cfg.flameLayers) * Math.PI * 2 + rand() * 0.6;
    flame.position.set(Math.cos(ang) * ring, 0.02, Math.sin(ang) * ring);
    flame.rotation.y = flameYaw + (rand() - 0.5) * 0.5;
    flame.renderOrder = 30 + i;
    flames.add(flame);
    disposables.push(geometry, material);
  }
  group.add(flames);

  // Soft glow around the fire.
  const glowGeometry = new THREE.PlaneGeometry(cfg.glowRadius * 2, cfg.glowRadius * 2);
  glowGeometry.translate(0, cfg.glowRadius * 0.7, 0);
  const glowUniforms = { uColor: { value: new THREE.Vector3(...cfg.glowColor) }, uLevel: { value: 1 } };
  const glowMaterial = new THREE.ShaderMaterial({
    vertexShader: flameVertex,
    fragmentShader: glowFragment,
    uniforms: glowUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Mesh(glowGeometry, glowMaterial);
  glow.rotation.y = flameYaw;
  glow.renderOrder = 40;
  group.add(glow);
  disposables.push(glowGeometry, glowMaterial);

  // Sparks.
  const sparkGeometry = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(cfg.sparkCount * 3);
  const sparkSeed = new Float32Array(cfg.sparkCount);
  const srand = mulberry32(3);
  for (let i = 0; i < cfg.sparkCount; i++) {
    sparkPos.set([(srand() - 0.5) * 0.3, 0.1, (srand() - 0.5) * 0.3], i * 3);
    sparkSeed[i] = srand() * 100;
  }
  sparkGeometry.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeometry.setAttribute('aSeed', new THREE.BufferAttribute(sparkSeed, 1));
  const sparkMaterial = new THREE.ShaderMaterial({
    vertexShader: sparkVertex,
    fragmentShader: sparkFragment,
    uniforms: {
      uTime: shared.uTime,
      uPixelRatio: shared.uPixelRatio,
      uViewportHeight: shared.uViewportHeight,
      uFovY: shared.uFov,
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sparks = new THREE.Points(sparkGeometry, sparkMaterial);
  sparks.frustumCulled = false;
  sparks.renderOrder = 45;
  group.add(sparks);
  disposables.push(sparkGeometry, sparkMaterial);

  const anchor = origin.clone().add(new THREE.Vector3(0, cfg.labelHeight, 0));
  const pickCenter = origin.clone().add(new THREE.Vector3(0, 0.3, 0));
  const lightWorld = new THREE.Vector3();

  /** Advances the flicker. calm = reduced motion. */
  function update(timeSec, calm) {
    const ampScale = calm ? 0.4 : 1;
    const speedScale = calm ? 0.5 : 1;
    let level = 1;
    cfg.flicker.forEach((amp, i) => {
      level += amp * ampScale * noise1(timeSec * cfg.flickerSpeed[i] * speedScale, 31 + i);
    });
    light.intensity = cfg.lightIntensity * level;
    light.position.set(
      0.035 * ampScale * noise1(timeSec * 1.7 * speedScale, 51),
      cfg.lightHeight + 0.04 * ampScale * noise1(timeSec * 2.3 * speedScale, 52),
      0.035 * ampScale * noise1(timeSec * 1.9 * speedScale, 53),
    );
    light.getWorldPosition(lightWorld);
    shared.uFirePos.value.copy(lightWorld);
    shared.uFireColor.value.set(...cfg.lightColor).multiplyScalar(light.intensity);
    shared.uFireLevel.value = level;
    for (const u of flameUniforms) u.uLevel.value = 0.85 + 0.15 * level;
    glowUniforms.uLevel.value = level;
  }

  return {
    group,
    light,
    anchor,
    pickCenter,
    pickRadius: cfg.pickRadius,
    update,
    dispose() {
      disposables.forEach((d) => d.dispose());
      light.dispose();
    },
  };
}
