// The sandy shelter floor (which reads as open ground once the rock is gone) and a few low
// sandstone blocks.
import * as THREE from 'three';
import { fbm3, mulberry32 } from './util/random.js';
import { noiseGLSL, outputGLSL } from './shaders/noise.js';
import { fireLightGLSL, fireLightUniforms } from './shaders/common.js';
import { createLooseRockUniforms, createRockMaterial } from './shelter.js';

const groundVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const groundFragment = /* glsl */ `
  ${fireLightUniforms}
  uniform vec3 uSand;
  uniform vec3 uSandDark;
  uniform vec3 uAsh;
  uniform float uAshRadius;
  uniform vec3 uFar;
  varying vec3 vWorld;
  ${noiseGLSL}
  ${fireLightGLSL}
  void main() {
    vec3 P = vWorld;
    vec2 q = P.xz;
    // Sand: broad patches, faint wind ripples, scattered grit and small pebbles.
    float broad = fbm2(q * 0.35) ;
    float footprint = length(fwidth(q));
    float ripples = 0.5 + 0.5 * sin(dot(q, vec2(0.8, 0.6)) * 9.0 + fbm2(q * 0.8) * 6.0);
    ripples = mix(0.5, ripples, 1.0 - smoothstep(0.15, 0.5, footprint * 9.0));
    float grit = mix(0.5, vnoise(q * 90.0), 1.0 - smoothstep(0.3, 0.8, footprint * 90.0));
    float pebbles = smoothstep(0.82, 0.9, vnoise(q * 14.0 + 3.0));
    vec3 albedo = mix(uSandDark, uSand, 0.35 + 0.45 * broad + 0.1 * ripples);
    albedo *= 0.88 + 0.24 * grit;
    albedo = mix(albedo, uSand * 1.15, pebbles * 0.35);

    // Ash and charcoal around the hearth.
    vec2 fromFire = q - uFirePos.xz;
    float r = length(fromFire) / uAshRadius;
    float ash = 1.0 - smoothstep(0.55, 1.15, r + 0.25 * (fbm2(q * 3.0) - 0.5));
    albedo = mix(albedo, uAsh * (0.7 + 0.6 * vnoise(q * 30.0)), ash);

    float h = grit * 0.4 + ripples * 0.25;
    vec3 N = bumpNormal(vec3(0.0, 1.0, 0.0), P, h, 0.006);
    vec3 color = albedo * fireLight(N, P);
    // Far ground fades into the night.
    float dist = length(q);
    color = mix(color, uFar, smoothstep(25.0, 120.0, dist));
    gl_FragColor = vec4(color, 1.0);
    ${outputGLSL}
  }
`;

/** A low, weathered block of sandstone: a subdivided box with rounded, noisy edges. */
function buildBlockGeometry(w, h, d, seed) {
  const geometry = new THREE.BoxGeometry(w, h, d, 10, 6, 10);
  const pos = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Round toward an ellipsoid, then roughen.
    const e = new THREE.Vector3(v.x / (w / 2), v.y / (h / 2), v.z / (d / 2));
    const len = e.length();
    v.multiplyScalar(THREE.MathUtils.lerp(1, 1 / Math.max(len, 1e-3), 0.72));
    const n = fbm3(v.x * 2.5 + seed, v.y * 2.5, v.z * 2.5 - seed, 4);
    v.multiplyScalar(1 + 0.22 * n);
    // Flattened top and a slightly undercut, wind-worn base.
    if (v.y > h * 0.25) v.y = h * 0.25 + (v.y - h * 0.25) * 0.6;
    v.y += h / 2;
    pos.setXYZ(i, v.x, Math.max(v.y, -0.05), v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createGround({ config, shared }) {
  const cfg = config.ground;
  const group = new THREE.Group();
  group.name = 'ground';
  const disposables = [];

  const floorGeometry = new THREE.CircleGeometry(cfg.radius, 96);
  floorGeometry.rotateX(-Math.PI / 2);
  const floorMaterial = new THREE.ShaderMaterial({
    vertexShader: groundVertex,
    fragmentShader: groundFragment,
    uniforms: {
      uFirePos: shared.uFirePos,
      uFireColor: shared.uFireColor,
      uFireLevel: shared.uFireLevel,
      uAmbient: shared.uAmbient,
      uSkyFill: { value: new THREE.Vector3(...config.shelter.skyFill) },
      uSand: { value: new THREE.Vector3(...cfg.sandColor) },
      uSandDark: { value: new THREE.Vector3(...cfg.sandColorDark) },
      uAsh: { value: new THREE.Vector3(...cfg.ashColor) },
      uAshRadius: { value: cfg.ashRadius },
      uFar: { value: new THREE.Vector3(...cfg.farColor) },
    },
  });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.name = 'floor';
  group.add(floor);
  disposables.push(floorGeometry, floorMaterial);

  const blockMaterial = createRockMaterial(createLooseRockUniforms(config, shared));
  disposables.push(blockMaterial);
  const rand = mulberry32(5);
  for (const [x, z, w, h, d, yaw, seed] of cfg.blocks) {
    const geometry = buildBlockGeometry(w, h, d, seed);
    const block = new THREE.Mesh(geometry, blockMaterial);
    block.position.set(x, -0.04 - rand() * 0.04, z);
    block.rotation.y = THREE.MathUtils.degToRad(yaw);
    group.add(block);
    disposables.push(geometry);
  }

  return {
    group,
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
