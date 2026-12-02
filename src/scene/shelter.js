// The sandstone vault overhead, opening to the night on the south-east, with the painted
// ceiling. setVisibility() drives the burn-away dissolve that reveals the sky.
import * as THREE from 'three';
import { createShelterShape } from './shelter-shape.js';
import { rockFragment, rockVertex } from './shaders/rock.js';
import { createPaintedCeiling } from './painted-ceiling.js';

const D2R = Math.PI / 180;
const LIP_SAMPLES = 1024;

function buildVaultGeometry(shape, cfg) {
  const nAz = cfg.segmentsAz;
  const nEl = cfg.segmentsZenith;
  const minEl = -16;
  const positions = [];
  const normals = [];
  const cavities = [];
  for (let j = 0; j <= nEl; j++) {
    const el = (minEl + ((90 - minEl) * j) / nEl) * D2R;
    for (let i = 0; i <= nAz; i++) {
      const az = (i / nAz) * 2 * Math.PI;
      const d = [Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)];
      positions.push(...shape.point(d));
      normals.push(...shape.normal(d));
      cavities.push(shape.cavity(d));
    }
  }
  const index = [];
  const row = nAz + 1;
  for (let j = 0; j < nEl; j++) {
    for (let i = 0; i < nAz; i++) {
      const a = j * row + i;
      // Wound to face the eye at the center (front faces point inward).
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('aCavity', new THREE.Float32BufferAttribute(cavities, 1));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

function buildLipTexture(shape) {
  const data = new Uint16Array(LIP_SAMPLES * 4);
  for (let i = 0; i < LIP_SAMPLES; i++) {
    const az = ((i + 0.5) / LIP_SAMPLES) * 360;
    data[i * 4] = THREE.DataUtils.toHalfFloat(shape.lipAltitudeDeg(az));
    data[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
  }
  const texture = new THREE.DataTexture(data, LIP_SAMPLES, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.wrapS = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Uniforms shared by every material that is lit by the fire and/or burns away. */
export function createRockUniforms(config, shared) {
  const s = config.shelter;
  return {
    uFirePos: shared.uFirePos,
    uFireColor: shared.uFireColor,
    uFireLevel: shared.uFireLevel,
    uAmbient: shared.uAmbient,
    uSkyFill: { value: new THREE.Vector3(...s.skyFill) },
    uEyePos: shared.uEyePos,
    uTime: shared.uTime,
    uDissolve: shared.uDissolve,
    uDissolveScale: { value: s.dissolveNoiseScale },
    uEdgeWidth: { value: s.dissolveEdgeWidth },
    uCharWidth: { value: s.charWidth },
    uEmberColor: { value: new THREE.Vector3(...s.emberColor) },
    uCharColor: { value: new THREE.Vector3(...s.charColor) },
    uRockColor: { value: new THREE.Vector3(...s.rockColor) },
    uRockLight: { value: new THREE.Vector3(...s.rockColorLight) },
    uLaminae: { value: 1 },
    uVarnish: { value: new THREE.Vector3(...s.varnishColor) },
    uSoot: { value: new THREE.Vector3(...s.sootColor) },
    uCeilingPale: { value: new THREE.Vector3(...s.ceilingPaleColor) },
    uCeilingSalmon: { value: new THREE.Vector3(...s.ceilingSalmonColor) },
    uSootPatches: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) },
    uSootCount: { value: 0 },
    uPaintMaxZenith: { value: s.paintMaxZenithDeg * D2R },
    uLip: { value: null },
    uMouthAz: { value: s.openingAzimuthDeg * D2R },
    uMouthHalfWidth: { value: (s.openingWidthDeg / 2) * D2R },
    uBakeZenMax: { value: s.bakeZenithMaxDeg * D2R },
    uBakeAlbedo: { value: null },
    uBakeData: { value: null },
  };
}

/**
 * Uniforms for loose, weathered stones and blocks: darker and duller than the bedded wall,
 * with the laminae mostly worn away (they otherwise read as wood grain on small rounded
 * shapes).
 */
export function createLooseRockUniforms(config, shared) {
  const uniforms = createRockUniforms(config, shared);
  const s = config.shelter;
  uniforms.uRockColor.value.set(...s.looseRockColor);
  uniforms.uRockLight.value.set(...s.looseRockColorLight);
  uniforms.uLaminae.value = s.looseRockLaminae;
  return uniforms;
}

export function createRockMaterial(uniforms, defines = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: rockVertex,
    fragmentShader: rockFragment,
    uniforms,
    defines,
  });
}

/**
 * Bakes everything static about the vault into two plan-projected textures (see bakeGLSL):
 * albedo + relief (RGBA8, sqrt-encoded) and burn field + soot + mouth margin (RGBA16F).
 * The procedural sandstone costs dozens of noise evaluations per pixel; baked, the vault
 * costs two texture reads and one noise octave for the grain.
 */
function createVaultBake(renderer, geometry, uniforms, size) {
  const common = { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false };
  const albedoTarget = new THREE.WebGLRenderTarget(size, size, { ...common, type: THREE.UnsignedByteType });
  const dataTarget = new THREE.WebGLRenderTarget(size, size, { ...common, type: THREE.HalfFloatType });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const albedoMaterial = createRockMaterial(uniforms, { USE_MOUTH: '', BAKE_ALBEDO: '' });
  const dataMaterial = createRockMaterial(uniforms, { USE_MOUTH: '', BAKE_DATA: '' });
  for (const m of [albedoMaterial, dataMaterial]) m.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geometry, albedoMaterial);
  mesh.frustumCulled = false;
  scene.add(mesh);

  function bake() {
    const previousTarget = renderer.getRenderTarget();
    const previousClear = renderer.getClearColor(new THREE.Color());
    const previousAlpha = renderer.getClearAlpha();
    const previousToneMapping = renderer.toneMapping;
    renderer.toneMapping = THREE.NoToneMapping;
    // Texels outside the vault: plain rock that never burns and is never cut away.
    renderer.setClearColor(0x804020, 0.5);
    mesh.material = albedoMaterial;
    renderer.setRenderTarget(albedoTarget);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setClearColor(new THREE.Color(1.5, 0, 1), 0);
    mesh.material = dataMaterial;
    renderer.setRenderTarget(dataTarget);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(previousTarget);
    renderer.setClearColor(previousClear, previousAlpha);
    renderer.toneMapping = previousToneMapping;
    uniforms.uBakeAlbedo.value = albedoTarget.texture;
    uniforms.uBakeData.value = dataTarget.texture;
  }

  return {
    bake,
    dispose() {
      albedoTarget.dispose();
      dataTarget.dispose();
      albedoMaterial.dispose();
      dataMaterial.dispose();
    },
  };
}

/**
 * @param {{config:object, shared:object, content:object, ceilingPois:Array, renderer:THREE.WebGLRenderer}} opts
 */
export function createShelter({ config, shared, content, ceilingPois, renderer }) {
  const cfg = config.shelter;
  const shape = createShelterShape(cfg, config.camera.eyeHeight);
  const group = new THREE.Group();
  group.name = 'shelter';

  const lipTexture = buildLipTexture(shape);
  const uniforms = createRockUniforms(config, shared);
  uniforms.uLip.value = lipTexture;
  const patches = (content.ceiling?.sootPatches ?? []).filter(
    (p) => Number.isFinite(p?.x) && Number.isFinite(p?.y) && Number.isFinite(p?.radius),
  );
  if (patches.length > 4) console.warn(`[scene] ${patches.length} soot patches given; only the first 4 are drawn.`);
  patches.slice(0, 4).forEach((p, i) => uniforms.uSootPatches.value[i].set(p.x, p.y, p.radius));
  uniforms.uSootCount.value = Math.min(4, patches.length);
  const geometry = buildVaultGeometry(shape, cfg);
  const vaultBake = createVaultBake(renderer, geometry, uniforms, cfg.bakeSize);
  vaultBake.bake();
  const material = createRockMaterial(uniforms, { USE_MOUTH: '', USE_BAKED: '', DISSOLVE_BAKED: '', USE_DISSOLVE: '' });
  const vault = new THREE.Mesh(geometry, material);
  vault.name = 'vault';
  vault.frustumCulled = false;
  group.add(vault);

  const painted = createPaintedCeiling({
    config,
    shape,
    uniforms,
    paintedStars: content.ceiling?.paintedStars ?? [],
    sootPatches: patches,
    ceilingPois,
  });
  group.add(painted.group);

  /** visibility 1 = solid rock, 0 = gone (and not rendered). */
  const bounce = new THREE.Vector3();
  function setVisibility(v) {
    shared.uDissolve.value = 1 - v;
    group.visible = v > 0.0005;
    shared.uAmbient.value.set(...cfg.ambient).addScaledVector(bounce.set(...cfg.bounce), v);
  }

  function dispose() {
    vault.geometry.dispose();
    material.dispose();
    vaultBake.dispose();
    lipTexture.dispose();
    painted.dispose();
  }

  return { group, shape, painted, setVisibility, update: painted.update, rebake: vaultBake.bake, dispose };
}
