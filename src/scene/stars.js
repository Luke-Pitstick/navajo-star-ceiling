// All catalog stars as one THREE.Points with a physically motivated point-spread shader.
import * as THREE from 'three';
import { raDecToVector } from '../astro/coords.js';
import { outputAdditiveGLSL } from './shaders/noise.js';

/** B-V color index to an approximate linear RGB tint of unit luminance. */
export function colorIndexToRgb(bv, saturation) {
  const b = Math.max(-0.4, Math.min(2.0, Number.isFinite(bv) ? bv : 0.6));
  // Ballesteros (2012) temperature, then a blackbody fit (Tanner Helland) in sRGB.
  const temp = 4600 * (1 / (0.92 * b + 1.7) + 1 / (0.92 * b + 0.62));
  const t = temp / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const bl = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const toLinear = (c) => Math.pow(Math.max(0, Math.min(255, c)) / 255, 2.2);
  let rgb = [toLinear(r), toLinear(g), toLinear(bl)];
  const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  rgb = rgb.map((c) => 1 + (c / lum - 1) * saturation);
  const lum2 = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  return rgb.map((c) => Math.max(0, c / lum2));
}

const vertexShader = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uFov;
  uniform float uTime;
  uniform float uTwinkleScale;
  uniform float uEnergyScale;
  uniform float uCompression;
  uniform float uMinSigma;
  uniform float uMaxSigma;
  uniform float uRefFov;
  uniform float uZoomGain;
  uniform float uTwinkle;
  uniform float uTwinkleHorizon;
  uniform float uTwinkleSpeed;
  uniform float uExtinction;
  uniform float uHorizonFade;
  uniform float uPoiMaxExtinction;
  uniform float uPoiFadeFrom;
  uniform float uPoiFadeTo;
  attribute float aMag;
  attribute float aMember;
  attribute vec3 aColor;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vPeak;
  varying float vSigma;
  varying float vSize;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec3 dir = normalize(world.xyz - cameraPosition);
    float sinAlt = dir.y;
    float altDeg = degrees(asin(clamp(sinAlt, -1.0, 1.0)));
    if (altDeg < 0.05) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      return;
    }
    // Atmospheric extinction (Kasten-Young style airmass, capped near the horizon).
    float s = max(sinAlt, 0.0);
    float airmass = min(1.0 / (s + 0.025 * exp(-11.0 * s)), 30.0);
    float extinction = uExtinction * (airmass - 1.0);
    // Members of sky POIs must stay visible (if faint and red) right down to the horizon.
    extinction = mix(extinction, min(extinction, uPoiMaxExtinction), aMember);
    float mag = aMag + extinction;

    // Scintillation: stronger through the thick air near the horizon.
    float amp = uTwinkleScale * mix(uTwinkle, uTwinkleHorizon, pow(1.0 - s, 5.0));
    float t = uTime * uTwinkleSpeed;
    float tw = sin(t * 7.3 + aSeed * 41.0) * 0.5 + sin(t * 12.9 + aSeed * 17.0) * 0.3 + sin(t * 23.1 + aSeed * 91.0) * 0.2;

    float zoom = pow(uRefFov / uFov, uZoomGain);
    float energy = uEnergyScale * pow(10.0, -0.4 * mag * uCompression) * zoom * max(0.0, 1.0 + amp * tw);

    // Unresolved stars keep the minimum PSF and get brighter; bright stars widen instead.
    float sigma = clamp(sqrt(energy), uMinSigma, uMaxSigma);
    float peak = energy / (sigma * sigma);
    // Pixel-integrated PSF: widen by the pixel footprint so faint stars do not shimmer as
    // they cross pixel boundaries, keeping the total energy constant.
    float sigmaDev = sigma * uPixelRatio;
    float sigmaEff = sqrt(sigmaDev * sigmaDev + 0.22);
    peak *= (sigmaDev * sigmaDev) / (sigmaEff * sigmaEff);

    float horizon = mix(smoothstep(0.0, uHorizonFade, altDeg), smoothstep(uPoiFadeFrom, uPoiFadeTo, altDeg), aMember);
    // Atmosphere reddens low stars slightly.
    vec3 redden = mix(vec3(1.0, 0.78, 0.6), vec3(1.0), smoothstep(0.0, 0.35, s));
    vColor = aColor * redden;
    vPeak = peak * horizon;
    vSigma = sigmaEff;
    vSize = ceil(sigmaEff * 7.0) + 2.0;
    gl_PointSize = vSize;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vPeak;
  varying float vSigma;
  varying float vSize;
  void main() {
    vec2 d = (gl_PointCoord - 0.5) * vSize;
    float r2 = dot(d, d);
    float core = exp(-r2 / (2.0 * vSigma * vSigma));
    // A very faint, wider wing for the brightest stars (the eye's own glare).
    float wing = 0.035 * exp(-sqrt(r2) / (vSigma * 1.6)) * smoothstep(0.6, 1.6, vPeak);
    float i = vPeak * (core + wing);
    if (i < 0.0004) discard;
    gl_FragColor = vec4(vColor * i, 1.0);
    ${outputAdditiveGLSL}
  }
`;

/**
 * @param {{config:object, catalog:Array, shared:object}} opts
 */
export function createStars({ config, catalog, shared }) {
  const count = catalog.length;
  const positions = new Float32Array(count * 3);
  const mags = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const members = new Float32Array(count);
  const byHip = new Map();
  const indexByHip = new Map();

  catalog.forEach((star, i) => {
    const [hip, ra, dec, mag, bv] = star;
    const v = raDecToVector(ra, dec);
    positions.set([v[0] * config.radius, v[1] * config.radius, v[2] * config.radius], i * 3);
    mags[i] = mag;
    colors.set(colorIndexToRgb(bv, config.colorSaturation), i * 3);
    seeds[i] = ((i * 0.618034) % 1) + (hip % 97) / 970;
    if (hip > 0 && !byHip.has(hip)) {
      byHip.set(hip, star);
      indexByHip.set(hip, i);
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aMag', new THREE.BufferAttribute(mags, 1));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  const memberAttribute = new THREE.BufferAttribute(members, 1);
  geometry.setAttribute('aMember', memberAttribute);

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uPixelRatio: shared.uPixelRatio,
      uFov: shared.uFov,
      uTime: shared.uTime,
      uTwinkleScale: shared.uTwinkleScale,
      uEnergyScale: { value: config.energyScale },
      uCompression: { value: config.magnitudeCompression },
      uMinSigma: { value: config.minSigmaPx },
      uMaxSigma: { value: config.maxSigmaPx },
      uRefFov: { value: config.refFov },
      uZoomGain: { value: config.zoomGain },
      uTwinkle: { value: config.twinkleAmount },
      uTwinkleHorizon: { value: config.twinkleHorizonAmount },
      uTwinkleSpeed: { value: config.twinkleSpeed },
      uExtinction: { value: config.extinctionPerAirmass },
      uHorizonFade: { value: config.horizonFadeDeg },
      uPoiMaxExtinction: { value: config.poiMaxExtinctionMag },
      uPoiFadeFrom: { value: config.poiFadeFromDeg },
      uPoiFadeTo: { value: config.poiFadeToDeg },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.name = 'stars';
  points.frustumCulled = false;
  points.renderOrder = -80;

  /** Flags the stars that belong to sky POIs (they resist horizon extinction). */
  function markMembers(hips) {
    members.fill(0);
    for (const hip of hips) {
      const i = indexByHip.get(hip);
      if (i !== undefined) members[i] = 1;
    }
    memberAttribute.needsUpdate = true;
  }

  return {
    points,
    byHip,
    markMembers,
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
