// Procedural de Chelly sandstone: cross-bedded laminae, desert varnish streaks, soot above
// the hearth, fine grain and bump, lit by the fire. Optional defines:
//   USE_MOUTH    the shelter vault: mouth cut, varnish, pale ceiling and soot
//   USE_DISSOLVE burn away with the ceiling transition
//   BAKE_ALBEDO / BAKE_DATA  bake pass: rasterize the vault into the plan-projected textures
//                (albedo and relief; burn field, soot and mouth margin)
//   USE_BAKED    render the vault from those textures; only the fine grain and soot specks
//                are evaluated per pixel
import { noiseGLSL, outputGLSL } from './noise.js';
import {
  bakeGLSL,
  dissolveFieldGLSL,
  dissolveGLSL,
  dissolveUniforms,
  fireLightGLSL,
  fireLightUniforms,
} from './common.js';

// Smoke blackening from the content's soot patches, in ceiling plan coordinates (the same
// plan-to-vault mapping as the painted stars). The edge follows the bedding ledges: the plan
// is cut into long diagonal bands (a wavy bedding coordinate), each band pushing the edge in
// or out by its own amount, so the boundary runs along the ledges in steps rather than as a
// round blob. Needs noiseGLSL and uEyePos. Shared with the ceiling markers so they can pick
// the pigment that contrasts with the rock under them.
export const sootGLSL = /* glsl */ `
  uniform vec3 uSootPatches[4];   // ceiling plan x, y, radius
  uniform int uSootCount;
  uniform float uPaintMaxZenith;  // radians: plan radius 1 maps to this zenith angle
  float sootAmount(vec3 P) {
    vec3 dir = normalize(P - uEyePos);
    float az = atan(dir.x, -dir.z);
    float zen = acos(clamp(dir.y, -1.0, 1.0));
    vec2 plan = (zen / uPaintMaxZenith) * vec2(sin(az), cos(az));
    float edgeNoise = fbm3(P * 2.2) * 0.6 + fbm3(P * 7.0) * 0.4;
    vec2 bandAxis = vec2(0.82, 0.57);
    vec2 bandPerp = vec2(-bandAxis.y, bandAxis.x);
    float bedCoord = dot(plan, bandPerp) * 4.0 + 0.3 * fbm2(vec2(dot(plan, bandAxis) * 1.3, 4.0)) + P.y * 0.5;
    float bandId = floor(bedCoord);
    float bandShift = mix(hash12(vec2(bandId, 1.7)), hash12(vec2(bandId + 1.0, 1.7)), smoothstep(0.55, 1.0, fract(bedCoord))) - 0.5;
    float soot = 0.0;
    for (int i = 0; i < 4; i++) {
      if (i >= uSootCount) break;
      vec3 patchAmt = uSootPatches[i];
      vec2 rel = (plan - patchAmt.xy) / max(patchAmt.z, 1e-3);
      // Stretched along the bands.
      vec2 relB = vec2(dot(rel, bandAxis) * 0.86, dot(rel, bandPerp) * 1.1);
      float r = length(relB) + 0.24 * bandShift + 0.1 * edgeNoise;
      soot = max(soot, 1.0 - smoothstep(0.84, 1.0, r));
    }
    return soot;
  }
`;

export const rockVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vCavity;
  #ifdef USE_MOUTH
    attribute float aCavity;
  #endif
  #if defined(BAKE_ALBEDO) || defined(BAKE_DATA)
    uniform vec3 uEyePos;
    ${bakeGLSL}
  #endif
  void main() {
    #ifdef USE_MOUTH
      vCavity = aCavity;
    #else
      vCavity = 0.0;
    #endif
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    #if defined(BAKE_ALBEDO) || defined(BAKE_DATA)
      // Rasterize the vault in plan space: texel = direction from the eye.
      gl_Position = vec4(bakePlan(normalize(world.xyz - uEyePos)), 0.0, 1.0);
    #else
      gl_Position = projectionMatrix * viewMatrix * world;
    #endif
  }
`;

export const rockFragment = /* glsl */ `
  ${fireLightUniforms}
  ${dissolveUniforms}
  uniform vec3 uRockColor;
  uniform vec3 uRockLight;
  uniform float uLaminae;         // 1 for the bedded walls, lower for loose stones
  uniform vec3 uVarnish;
  uniform vec3 uSoot;
  uniform vec3 uCeilingPale;
  uniform vec3 uCeilingSalmon;
  uniform sampler2D uLip;
  uniform float uMouthAz;
  uniform float uMouthHalfWidth;
  #ifdef USE_BAKED
    uniform sampler2D uBakeAlbedo;
  #endif
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vCavity;
  ${noiseGLSL}
  ${fireLightGLSL}
  ${bakeGLSL}
  ${dissolveFieldGLSL}
  ${dissolveGLSL}
  ${sootGLSL}

  const float PI = 3.141592653589793;

  float sandTone(vec3 P) {
    return 0.5 + 0.5 * fbm3(P * 1.7 + 11.0);
  }

  // Fine sand grain: the only detail too small to bake. Fades out where a pixel covers more
  // than one grain, so the rock never sparkles with aliasing.
  float sandGrain(vec3 P) {
    float footprint = length(fwidth(P));
    float grainFade = 1.0 - smoothstep(0.25, 0.7, footprint * 55.0);
    return grainFade > 0.0 ? snoise(P * 55.0) * grainFade : 0.0;
  }

  // Sandstone albedo without the grain. Cross-bedding: sets of inclined laminae between
  // near-horizontal bounding surfaces, each set with its own dip direction.
  vec3 sandstone(vec3 P, out float height) {
    float warp = fbm2(P.xz * 0.35) * 0.5;
    float setCoord = P.y * 1.15 + warp;
    float setId = floor(setCoord);
    float setFrac = fract(setCoord);
    float dipAngle = hash12(vec2(setId, 3.1)) * 6.2832;
    float dip = 0.25 + 0.55 * hash12(vec2(setId, 8.7));
    float lam = P.y + dip * dot(P.xz, vec2(cos(dipAngle), sin(dipAngle)));
    float laminae = 0.5 + 0.5 * sin(lam * 30.0 + fbm2(P.xz * 1.7 + setId) * 3.0);
    float bounding = 1.0 - smoothstep(0.0, 0.05, setFrac) * smoothstep(1.0, 0.95, setFrac);

    float footprint = length(fwidth(P));
    float broad = fbm3(P * 0.45) * 0.5 + 0.5;
    float mottling = fbm3(P * 3.5);
    laminae = mix(0.5, laminae, (1.0 - smoothstep(0.3, 0.8, footprint * 30.0)) * uLaminae);

    float medium = fbm3(P * 1.6 + 2.0) * 0.5 + 0.5;
    float tone = 0.12 + 0.45 * broad + 0.3 * medium + 0.22 * (laminae - 0.5) + 0.12 * mottling;
    vec3 col = mix(uRockColor, uRockLight, clamp(tone, 0.0, 1.0));
    col *= 1.0 - 0.3 * bounding * uLaminae;
    // Thin darker iron-rich laminae.
    float lamLine = 0.5 + 0.5 * sin(lam * 61.0 + medium * 4.0);
    col *= 1.0 - 0.18 * uLaminae * smoothstep(0.82, 0.98, lamLine) * (1.0 - smoothstep(0.3, 0.8, footprint * 61.0));
    // Iron banding: some laminae slightly redder, some paler.
    col *= mix(vec3(1.0), vec3(1.08, 0.94, 0.88), smoothstep(0.6, 1.0, laminae) * 0.6);

    height = laminae * 0.2 + mottling * 0.6;
    return col;
  }

  #ifdef USE_MOUTH
    // Elevation margin above the ragged lip of the mouth (radians; negative = open sky).
    float lipMargin(vec3 dir, float az, float el) {
      float u = fract(az / (2.0 * PI));
      float lip = radians(texture2D(uLip, vec2(u, 0.5)).r);
      lip += radians(0.55) * snoise(dir * 38.0) + radians(0.25) * snoise(dir * 120.0);
      return el - lip;
    }

    // The vault's static albedo (without grain), relief height and soot amount.
    vec3 vaultAlbedo(vec3 P, vec3 dir, float az, float el, float lipDist, out float h, out float soot) {
      vec3 albedo = sandstone(P, h);
      // Desert varnish: dark streaks hanging from the lip of the mouth and seeping down
      // the walls, drawn as vertically stretched noise in (azimuth, height).
      float azDiff = abs(mod(az - uMouthAz + PI, 2.0 * PI) - PI);
      float nearMouth = 1.0 - smoothstep(uMouthHalfWidth * 0.8, uMouthHalfWidth * 1.35, azDiff);
      float hang = nearMouth * (1.0 - smoothstep(0.0, radians(26.0), lipDist));
      float wall = smoothstep(radians(48.0), radians(12.0), el) * 0.35;
      float warpAz = az * 24.0 + 1.6 * fbm2(vec2(az * 6.0, P.y * 0.8));
      float streakNoise = fbm2(vec2(warpAz, P.y * 0.3));
      float clusters = smoothstep(0.0, 0.5, fbm3(P * 0.35 + 5.0));
      float streaks = smoothstep(0.55, 0.85, streakNoise) * clusters;
      float varnish = streaks * max(hang, wall * smoothstep(0.8, 3.2, P.y));
      albedo = mix(albedo, uVarnish, clamp(varnish, 0.0, 0.9));
      h -= varnish * 0.3;

      // The ceiling facets are pale buff-to-salmon sandstone, lighter than the red walls,
      // so black crosses read clearly in firelight. Strong layered bedding: alternating
      // buff and salmon laminae in thin wavy bands.
      float ceilingness = smoothstep(radians(24.0), radians(42.0), el);
      float bedWarp = fbm3(P * 0.5 + 1.7) * 2.2 + fbm2(P.xz * 2.4) * 0.5;
      float beds = 0.5 + 0.5 * sin(P.y * 16.0 + 7.0 * P.x - 4.5 * P.z + bedWarp * 3.0);
      float bedFine = 0.5 + 0.5 * sin(P.y * 47.0 + 19.0 * P.x - 12.0 * P.z + bedWarp * 7.0);
      bedFine = mix(0.5, bedFine, 1.0 - smoothstep(0.3, 0.8, length(fwidth(P)) * 47.0));
      float tint = clamp(0.25 + 0.4 * fbm3(P * 0.6 + 3.0) + 0.55 * (beds - 0.5) + 0.25, 0.0, 1.0);
      vec3 pale = mix(uCeilingPale, uCeilingSalmon, tint) * (0.8 + 0.2 * (sandTone(P) - 0.5) + 0.3 * (beds - 0.5) + 0.14 * (bedFine - 0.5));
      albedo = mix(albedo, pale, ceilingness * 0.9);

      // Smoke-blackened patches from the content (matte charcoal, denser and thinner areas).
      soot = sootAmount(P);
      vec3 sootColor = uSoot * (0.6 + 0.8 * (fbm3(P * 4.0 + 9.0) * 0.5 + 0.5));
      albedo = mix(albedo, sootColor, clamp(soot, 0.0, 1.0));
      h *= 1.0 - 0.7 * soot;
      return albedo;
    }
  #endif

  void main() {
    vec3 P = vWorld;
    vec3 toEye = uEyePos - P;
    vec3 dir = normalize(-toEye);

    #if defined(BAKE_ALBEDO) || defined(BAKE_DATA)
      float az = atan(dir.x, -dir.z);
      float el = asin(clamp(dir.y, -1.0, 1.0));
      float lipDist = lipMargin(dir, az, el);
      #ifdef BAKE_DATA
        float hD, sootD;
        // The soot amount comes from the same function the albedo uses.
        sootD = sootAmount(P);
        gl_FragColor = vec4(dissolveField(P), sootD, lipDist, 1.0);
      #else
        float h, soot;
        vec3 albedo = vaultAlbedo(P, dir, az, el, lipDist, h, soot);
        // sqrt encoding keeps the dark soot and varnish free of banding in 8 bits.
        gl_FragColor = vec4(sqrt(max(albedo, 0.0)), clamp(h * 0.25 + 0.5, 0.0, 1.0));
      #endif
      return;
    #else

    float h;
    vec3 albedo;
    float soot = 0.0;
    #if defined(USE_BAKED)
      vec2 buv = bakeUv(dir);
      vec4 data = texture2D(uBakeData, buv);
      if (data.b < 0.0) discard;
      vec4 baked = texture2D(uBakeAlbedo, buv);
      albedo = baked.rgb * baked.rgb;
      h = (baked.a - 0.5) * 4.0;
      soot = data.g;
    #elif defined(USE_MOUTH)
      float az = atan(dir.x, -dir.z);
      float el = asin(clamp(dir.y, -1.0, 1.0));
      float lipDist = lipMargin(dir, az, el);
      if (lipDist < 0.0) discard;
      albedo = vaultAlbedo(P, dir, az, el, lipDist, h, soot);
    #else
      albedo = sandstone(P, h);
    #endif

    // Per-pixel fine detail: sand grain everywhere, and on the soot fine lighter specks
    // where grains of rock poke through the charcoal.
    float grain = sandGrain(P);
    albedo *= 1.0 + 0.07 * grain;
    h += grain * 0.12 * (1.0 - 0.7 * soot);
    if (soot > 0.01) {
      float footprintS = length(fwidth(P));
      float speckFade = 1.0 - smoothstep(0.3, 0.9, footprintS * 140.0);
      if (speckFade > 0.0) {
        float specks = smoothstep(0.45, 0.85, snoise(P * 140.0) * 0.5 + 0.5) * speckFade;
        albedo *= 1.0 + 2.2 * specks * soot;
      }
    }

    vec3 N = normalize(vNormalW);
    if (dot(N, toEye) < 0.0) N = -N;
    N = bumpNormal(N, P, h, 0.008);
    vec3 color = albedo * fireLight(N, P) * (1.0 - 0.6 * vCavity);
    #ifdef USE_DISSOLVE
      if (applyDissolve(color, P) <= 0.0) discard;
    #endif
    gl_FragColor = vec4(color, 1.0);
    ${outputGLSL}
    #endif
  }
`;
