// Shaders for the hearth: flame billboards, sparks, glow, coal bed, branches and plain props.
import { noiseGLSL, outputAdditiveGLSL, outputGLSL } from './noise.js';
import { fireLightGLSL, fireLightUniforms } from './common.js';

export const flameVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Turbulent flame: a teardrop body whose x is pushed around by rising fractal noise and
// whose top is eaten into separate licks; color follows a blackbody-like ramp.
export const flameFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uLevel;
  uniform float uSpeed;
  uniform float uBrightness;
  varying vec2 vUv;
  ${noiseGLSL}
  void main() {
    float t = uTime * uSpeed;
    vec2 uv = vUv;
    float y = uv.y;
    // Two scales of turbulence rising at different speeds.
    float n1 = fbm2(vec2(uv.x * 3.0 + uSeed * 7.0, y * 2.0 - t * 2.1));
    float n2 = fbm2(vec2(uv.x * 6.5 - uSeed * 3.0, y * 4.2 - t * 3.6) + n1 * 0.8);
    float sway = sin(t * 1.7 + uSeed * 9.0 + y * 2.5) * 0.05 * y;
    float x = uv.x - 0.5 + (n1 - 0.5) * 0.55 * y + sway;

    // Teardrop body, rounded at the base and narrowing to a point.
    float width = 0.3 * pow(max(1.0 - y, 0.0), 0.8) * smoothstep(-0.04, 0.16, y) + 0.01;
    float body = 1.0 - smoothstep(width * 0.2, width, abs(x));
    // The upper flame tears into separate tongues where the turbulence drops below height.
    float tongues = smoothstep(y * 0.95 - 0.12, y * 0.95 + 0.18, n2 * 0.6 + n1 * 0.6);
    float f = body * tongues * smoothstep(0.0, 0.05, y);
    if (f < 0.004) discard;

    // Temperature falls with height and toward the edges; blackbody-like ramp from deep
    // red through orange to a yellow (never white) core.
    float heat = f * (1.0 - y * 0.75) * (0.85 + 0.15 * uLevel);
    vec3 col = mix(vec3(0.32, 0.03, 0.004), vec3(1.1, 0.26, 0.03), smoothstep(0.05, 0.4, heat));
    col = mix(col, vec3(1.6, 0.72, 0.16), smoothstep(0.4, 0.75, heat));
    col = mix(col, vec3(1.9, 1.15, 0.45), smoothstep(0.78, 1.0, heat));
    gl_FragColor = vec4(col * f * uBrightness * uLevel, 1.0);
    ${outputAdditiveGLSL}
  }
`;

export const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uLevel;
  varying vec2 vUv;
  ${noiseGLSL}
  void main() {
    vec2 p = (vUv - vec2(0.5, 0.3)) * 2.0;
    p.y *= 1.4;
    float r2 = dot(p, p);
    float g = exp(-r2 * 9.0) * 0.6 + exp(-r2 * 30.0) * 0.5;
    gl_FragColor = vec4(uColor * g * uLevel, 1.0);
    ${outputAdditiveGLSL}
  }
`;

export const sparkVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uViewportHeight;
  uniform float uFovY;
  attribute float aSeed;
  varying float vAlpha;
  varying float vHeat;
  float h(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float life = 1.6 + h(aSeed * 3.1) * 1.8;
    float cycle = uTime / life + h(aSeed * 7.7);
    float age = fract(cycle);
    float id = floor(cycle);
    // Only some cycles emit a spark, so they come in irregular little bursts.
    float alive = step(0.45, h(id * 1.37 + aSeed * 11.0));
    float rise = 0.6 + h(aSeed * 5.3 + id) * 1.6;
    vec3 p = position;
    p.y += age * rise * (1.0 - 0.25 * age) + 0.1;
    float drift = h(aSeed * 2.9 + id) * 6.2832;
    p.x += sin(drift) * age * 0.35 + sin(uTime * 3.0 + aSeed * 20.0) * 0.04 * age;
    p.z += cos(drift) * age * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = alive * smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(0.45, 1.0, age));
    vHeat = 1.0 - age;
    float sizeM = 0.012 + 0.008 * h(aSeed * 9.1);
    float pxPerM = uViewportHeight / (2.0 * tan(radians(uFovY) * 0.5) * -mv.z);
    gl_PointSize = max(1.5 * uPixelRatio, sizeM * pxPerM);
    gl_Position = projectionMatrix * mv;
  }
`;

export const sparkFragment = /* glsl */ `
  varying float vAlpha;
  varying float vHeat;
  ${noiseGLSL}
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float a = exp(-dot(d, d) * 14.0) * vAlpha;
    if (a < 0.01) discard;
    vec3 col = mix(vec3(1.2, 0.25, 0.03), vec3(2.6, 1.3, 0.35), vHeat);
    gl_FragColor = vec4(col * a, 1.0);
    ${outputAdditiveGLSL}
  }
`;

export const litVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// Juniper/pinyon branch: shreddy bark with long fibers, charred and glowing toward the
// burning (inner) end. uBurn = 0 gives an unburned branch for the woodpile.
export const branchFragment = /* glsl */ `
  ${fireLightUniforms}
  uniform float uTime;
  uniform float uBurn;
  uniform float uSeed;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec2 vUv;
  ${noiseGLSL}
  ${fireLightGLSL}
  void main() {
    float along = vUv.y;
    float around = vUv.x;
    float fibers = vnoise(vec2(around * 26.0 + uSeed * 9.0, along * 3.0));
    float shreds = vnoise(vec2(around * 60.0, along * 14.0 + uSeed));
    vec3 bark = mix(vec3(0.07, 0.045, 0.03), vec3(0.16, 0.11, 0.075), fibers * 0.7 + shreds * 0.3);
    vec3 N = normalize(vNormalW);
    vec3 color = bark * fireLight(N, vWorld);

    float burnZone = smoothstep(0.35, 0.8, along + 0.12 * (vnoise(vec2(around * 8.0, along * 5.0)) - 0.5)) * uBurn;
    color = mix(color, vec3(0.006, 0.005, 0.005), burnZone);
    // Glowing cracks in the char.
    // Alligator cracks in charcoal: thin bright lines along the zero crossings of noise.
    // Long cracks along the grain crossed by short checks across it.
    float c1 = abs(snoise(vec3(around * 9.0 + uSeed, along * 2.5, uSeed)));
    float c2 = abs(snoise(vec3(around * 4.0 - uSeed, along * 16.0, 3.0 + uSeed)));
    float cracks = (1.0 - smoothstep(0.0, 0.07, c1)) + 0.6 * (1.0 - smoothstep(0.0, 0.05, c2));
    float heat = smoothstep(0.72, 1.0, along) * uBurn;
    float pulse = 0.65 + 0.35 * sin(uTime * 1.3 + around * 20.0 + uSeed * 5.0);
    color += vec3(1.2, 0.26, 0.03) * cracks * heat * pulse * (0.4 + 0.6 * uFireLevel);
    color += vec3(0.9, 0.2, 0.02) * smoothstep(0.9, 1.0, along) * uBurn * 0.8;
    gl_FragColor = vec4(color, 1.0);
    ${outputGLSL}
  }
`;

export const coalFragment = /* glsl */ `
  ${fireLightUniforms}
  uniform float uTime;
  uniform float uRadius;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec2 vUv;
  ${noiseGLSL}
  ${fireLightGLSL}
  void main() {
    vec2 q = vWorld.xz - uFirePos.xz;
    float r = length(q) / uRadius;
    if (r > 1.0) discard;
    float lumps = vnoise(q * 34.0);
    vec3 ash = mix(vec3(0.03, 0.028, 0.026), vec3(0.09, 0.085, 0.08), lumps);
    vec3 color = ash * fireLight(vec3(0.0, 1.0, 0.0), vWorld);
    float coals = smoothstep(0.42, 0.75, fbm2(q * 11.0 + vec2(0.0, uTime * 0.03)));
    float breathe = 0.6 + 0.4 * sin(uTime * 0.9 + fbm2(q * 6.0) * 9.0);
    float heat = coals * breathe * (1.0 - smoothstep(0.35, 1.0, r)) * (0.5 + 0.5 * uFireLevel);
    color += mix(vec3(0.6, 0.06, 0.01), vec3(2.2, 0.75, 0.12), heat) * heat;
    float alpha = 1.0 - smoothstep(0.55, 1.0, r + 0.15 * (vnoise(q * 12.0) - 0.5));
    gl_FragColor = vec4(color, alpha);
    ${outputGLSL}
  }
`;

// Plain unpatterned fired clay.
export const clayFragment = /* glsl */ `
  ${fireLightUniforms}
  uniform vec3 uAlbedo;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying vec2 vUv;
  ${noiseGLSL}
  ${fireLightGLSL}
  void main() {
    vec3 N = normalize(vNormalW);
    float grain = snoise(vWorld * 70.0);
    float fireClouds = fbm3(vWorld * 9.0);
    vec3 albedo = uAlbedo * (0.9 + 0.08 * grain) * (0.85 + 0.25 * fireClouds);
    N = bumpNormal(N, vWorld, grain, 0.004);
    gl_FragColor = vec4(albedo * fireLight(N, vWorld), 1.0);
    ${outputGLSL}
  }
`;
