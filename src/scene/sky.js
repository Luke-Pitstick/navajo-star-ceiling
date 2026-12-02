// The night sky: the world-fixed gradient dome and the celestial sphere group (stars and
// Milky Way) that the astro rotation turns as one object.
import * as THREE from 'three';
import { raDecToVector } from '../astro/coords.js';
import { noiseGLSL, outputGLSL } from './shaders/noise.js';
import { createStars } from './stars.js';
import { createMilkyWay } from './milky-way.js';

const domeVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const domeFragment = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uAirglow;
  uniform vec3 uGround;
  varying vec3 vDir;
  ${noiseGLSL}
  void main() {
    vec3 dir = normalize(vDir);
    float h = max(dir.y, 0.0);
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
    col = mix(col, uZenith, smoothstep(0.18, 1.0, h));
    // Airglow: a faint warm layer hugging the horizon, a little patchy.
    float patchAmt = 0.75 + 0.25 * fbm2(vec2(atan(dir.x, -dir.z) * 3.0, h * 4.0));
    col += uAirglow * exp(-h / 0.07) * patchAmt;
    col = mix(uGround, col, smoothstep(-0.012, 0.004, dir.y));
    gl_FragColor = vec4(col, 1.0);
    ${outputGLSL}
  }
`;

function createDome(cfg) {
  const material = new THREE.ShaderMaterial({
    vertexShader: domeVertex,
    fragmentShader: domeFragment,
    uniforms: {
      uZenith: { value: new THREE.Vector3(...cfg.zenithColor) },
      uMid: { value: new THREE.Vector3(...cfg.midColor) },
      uHorizon: { value: new THREE.Vector3(...cfg.horizonColor) },
      uAirglow: { value: new THREE.Vector3(...cfg.airglowColor) },
      uGround: { value: new THREE.Vector3(...cfg.groundColor) },
    },
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(cfg.domeRadius, 64, 32), material);
  mesh.name = 'sky-dome';
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * @param {{config:object, starCatalog:{stars:Array}, renderer:THREE.WebGLRenderer, shared:object}} opts
 */
export function createSky({ config, starCatalog, renderer, shared }) {
  const dome = createDome(config.sky);

  const celestialSphere = new THREE.Group();
  celestialSphere.name = 'celestial-sphere';
  celestialSphere.matrixAutoUpdate = false;

  const stars = createStars({ config: config.stars, catalog: starCatalog.stars, shared });
  celestialSphere.add(stars.points);

  const milkyWay = createMilkyWay({ config: config.milkyWay, renderer, shared });
  celestialSphere.add(milkyWay.mesh);

  /** Equatorial unit vector of a catalog star by Hipparcos number, or null. */
  function starVector(hip) {
    const star = stars.byHip.get(hip);
    return star ? raDecToVector(star[1], star[2]) : null;
  }

  function dispose() {
    dome.geometry.dispose();
    dome.material.dispose();
    stars.dispose();
    milkyWay.dispose();
  }

  return {
    dome,
    celestialSphere,
    starVector,
    starByHip: stars.byHip,
    markPoiStars: stars.markMembers,
    rebake: milkyWay.rebake,
    dispose,
  };
}
