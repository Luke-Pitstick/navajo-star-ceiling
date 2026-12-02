// The Milky Way: a procedural band baked once into a galactic-coordinate texture
// (l = -180..180, b = -45..45) and drawn on a sphere inside the celestial group.
import * as THREE from 'three';
import { equatorialToGalacticRows } from '../astro/galactic.js';
import { noiseGLSL, outputAdditiveGLSL } from './shaders/noise.js';

const BAKE_WIDTH = 3072;
const BAKE_HEIGHT = 1024;
const B_RANGE_DEG = 45;

const bakeFragment = /* glsl */ `
  uniform float uBaseWidth;
  uniform float uCoreWidth;
  uniform float uRift;
  varying vec2 vUv;
  ${noiseGLSL}
  float gauss(float x, float s) { return exp(-0.5 * (x * x) / (s * s)); }
  void main() {
    float lDeg = (vUv.x - 0.5) * 360.0;
    float bDeg = (vUv.y - 0.5) * ${(2 * B_RANGE_DEG).toFixed(1)};
    float l = radians(lDeg);
    float b = radians(bDeg);
    vec3 g = vec3(cos(b) * cos(l), cos(b) * sin(l), sin(b));

    // Brightness along the plane: the bulge in Sagittarius/Scorpius, the Cygnus star
    // clouds, a weaker Carina arm and a faint anticenter.
    float core = gauss(lDeg, 24.0);
    float profile = 0.26 + 0.42 * gauss(lDeg, 58.0) + 0.34 * gauss(lDeg - 76.0, 20.0)
                  + 0.16 * gauss(lDeg + 72.0, 24.0) + 0.55 * core;

    float width = mix(uBaseWidth, uCoreWidth, core) * (1.0 + 0.28 * fbm3(g * 3.1 + 7.0));
    float center = 1.4 * fbm3(g * 2.3 + 3.0);
    float band = gauss(bDeg - center, width);
    float halo = gauss(bDeg, width * 2.7) * 0.2;

    // Star clouds and fine mottling.
    float clouds = 0.5 + 0.5 * smoothstep(-0.55, 0.75, fbm3x5(g * 7.5));
    float grain = 0.82 + 0.18 * snoise(g * 70.0);

    // The Great Rift from Cygnus to Sagittarius, bending north over Ophiuchus.
    float riftReach = smoothstep(-24.0, -4.0, lDeg) * smoothstep(92.0, 72.0, lDeg);
    float riftCenter = 0.9 + 4.5 * gauss(lDeg - 6.0, 14.0) + 1.6 * fbm3(g * 5.0 + 1.0);
    float riftWidth = 1.6 + 1.1 * (0.5 + 0.5 * fbm3(g * 4.0 + 9.0)) + 2.0 * gauss(lDeg - 6.0, 12.0);
    float rift = gauss(bDeg - riftCenter, riftWidth) * riftReach;
    rift *= 0.55 + 0.45 * smoothstep(-0.3, 0.5, fbm3(g * 9.0 + 4.0));
    float dust = 0.5 * smoothstep(0.05, 0.7, fbm3x5(g * 12.0 + 2.0));

    float intensity = (band * clouds * grain + halo) * profile;
    intensity *= (1.0 - uRift * rift) * (1.0 - dust * band);
    gl_FragColor = vec4(clamp(intensity / 1.25, 0.0, 1.0), core, 0.0, 1.0);
  }
`;

const bakeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function bakeTexture(renderer, cfg) {
  const target = new THREE.WebGLRenderTarget(BAKE_WIDTH, BAKE_HEIGHT, {
    type: THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false,
  });
  const material = new THREE.ShaderMaterial({
    vertexShader: bakeVertex,
    fragmentShader: bakeFragment,
    uniforms: {
      uBaseWidth: { value: cfg.baseWidthDeg },
      uCoreWidth: { value: cfg.coreWidthDeg },
      uRift: { value: cfg.riftStrength },
    },
    depthTest: false,
    depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(previous);

  quad.geometry.dispose();
  material.dispose();
  return target;
}

const vertexShader = /* glsl */ `
  varying vec3 vEq;
  varying vec3 vWorldDir;
  void main() {
    vEq = normalize(position);
    vWorldDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform mat3 uEqToGal;
  uniform float uIntensity;
  uniform vec3 uColor;
  uniform vec3 uCoreColor;
  varying vec3 vEq;
  varying vec3 vWorldDir;
  const float PI = 3.141592653589793;
  void main() {
    vec3 g = uEqToGal * normalize(vEq);
    float bDeg = degrees(asin(clamp(g.z, -1.0, 1.0)));
    if (abs(bDeg) > ${B_RANGE_DEG.toFixed(1)}) discard;
    float u = atan(g.y, g.x) / (2.0 * PI) + 0.5;
    float v = bDeg / ${(2 * B_RANGE_DEG).toFixed(1)} + 0.5;
    // Pick derivatives from a copy of u shifted by half a turn so the l = 180 seam does not
    // produce a huge derivative (and a line of lowest-mip texels).
    float u2 = fract(u + 0.5) - 0.5;
    vec2 dx = vec2(dFdx(u), dFdx(v));
    vec2 dy = vec2(dFdy(u), dFdy(v));
    vec2 dx2 = vec2(dFdx(u2), dFdx(v));
    vec2 dy2 = vec2(dFdy(u2), dFdy(v));
    if (abs(dx2.x) + abs(dy2.x) < abs(dx.x) + abs(dy.x)) { dx = dx2; dy = dy2; }
    vec4 texel = textureGrad(uMap, vec2(u, v), dx, dy);

    float sinAlt = normalize(vWorldDir).y;
    // Diffuse light suffers more from the long air path than stars do.
    float horizon = smoothstep(0.0, 0.2, sinAlt);
    vec3 col = mix(uColor, uCoreColor, texel.g) * texel.r * uIntensity * horizon;
    gl_FragColor = vec4(col, 1.0);
    ${outputAdditiveGLSL}
  }
`;

export function createMilkyWay({ config, renderer }) {
  let target = bakeTexture(renderer, config);
  const rows = equatorialToGalacticRows();
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uMap: { value: target.texture },
      uEqToGal: { value: new THREE.Matrix3().set(...rows) },
      uIntensity: { value: config.intensity },
      uColor: { value: new THREE.Vector3(...config.color) },
      uCoreColor: { value: new THREE.Vector3(...config.coreColor) },
    },
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(config.radius, 96, 48), material);
  mesh.name = 'milky-way';
  mesh.renderOrder = -90;
  mesh.frustumCulled = false;
  return {
    mesh,
    /** Re-renders the baked band (render target contents are lost with the GL context). */
    rebake() {
      target.dispose();
      target = bakeTexture(renderer, config);
      material.uniforms.uMap.value = target.texture;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      target.dispose();
    },
  };
}
