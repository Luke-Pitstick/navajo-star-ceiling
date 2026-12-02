// GLSL shared by everything lit by the fire and everything that burns away with the rock.
// Requires noiseGLSL to be included first.

export const fireLightUniforms = /* glsl */ `
  uniform vec3 uFirePos;
  uniform vec3 uFireColor;   // color * intensity (already flickered)
  uniform float uFireLevel;  // flicker level, about 1
  uniform vec3 uAmbient;
  uniform vec3 uSkyFill;
`;

export const fireLightGLSL = /* glsl */ `
  // Diffuse light from the fire with inverse-square falloff and a little wrap, plus a dim
  // warm ambient (light bounced around the shelter) and a cold sky fill from above.
  vec3 fireLight(vec3 N, vec3 P) {
    vec3 L = uFirePos - P;
    float d2 = dot(L, L);
    L *= inversesqrt(d2);
    float ndl = max((dot(N, L) + 0.18) / 1.18, 0.0);
    vec3 direct = uFireColor * ndl / (d2 + 0.35);
    vec3 sky = uSkyFill * (0.5 + 0.5 * N.y);
    return direct + uAmbient * uFireLevel + sky;
  }

  // Bump mapping from a scalar height using screen-space derivatives (after Mikkelsen).
  vec3 bumpNormal(vec3 N, vec3 P, float h, float scale) {
    vec3 dpdx = dFdx(P);
    vec3 dpdy = dFdy(P);
    float dhx = dFdx(h) * scale;
    float dhy = dFdy(h) * scale;
    vec3 r1 = cross(dpdy, N);
    vec3 r2 = cross(N, dpdx);
    float det = dot(dpdx, r1);
    vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
    return normalize(abs(det) * N - grad);
  }
`;

export const dissolveUniforms = /* glsl */ `
  uniform float uDissolve;      // 0 = solid rock, 1 = completely gone
  uniform float uDissolveScale;
  uniform float uEdgeWidth;
  uniform float uCharWidth;
  uniform vec3 uEmberColor;
  uniform vec3 uCharColor;
  uniform vec3 uEyePos;
  uniform float uTime;
`;

// Everything about the rock that does not change from frame to frame (albedo, relief, soot,
// the mouth cut and the burn-away field) is baked once into two textures indexed by the
// direction from the fixed eye, in an azimuthal equidistant ("plan") projection centered on
// the zenith: no seam and no pole singularity. bakeUv maps a world direction to that texture.
export const bakeGLSL = /* glsl */ `
  uniform float uBakeZenMax;   // radians: zenith angle at the edge of the baked disc
  vec2 bakePlan(vec3 d) {
    float zen = acos(clamp(d.y, -1.0, 1.0));
    vec2 h = vec2(d.x, -d.z);
    float l = length(h);
    vec2 axis = l > 1e-6 ? h / l : vec2(0.0, 1.0);
    return axis * (zen / uBakeZenMax);
  }
  vec2 bakeUv(vec3 d) {
    return bakePlan(d) * 0.5 + 0.5;
  }
`;

// The burn-away field: grows from the zenith (seen from the eye) outward, broken up by
// fractal noise so the front eats the rock in irregular tongues.
export const dissolveFieldGLSL = /* glsl */ `
  float dissolveField(vec3 P) {
    vec3 d = normalize(P - uEyePos);
    float zenith = acos(clamp(d.y, -1.0, 1.0)) / 1.5707963;
    float n = fbm3(P * uDissolveScale) * 0.5 + 0.5;
    float fine = snoise(P * uDissolveScale * 6.0) * 0.5 + 0.5;
    return zenith * 0.7 + n * 0.27 + fine * 0.03;
  }
`;

export const dissolveGLSL = /* glsl */ `
  #ifdef DISSOLVE_BAKED
    uniform sampler2D uBakeData;
  #endif
  // Distance (in field units) of P ahead of the burning front; negative = already burned.
  // With DISSOLVE_BAKED the field comes from the baked data texture (needs bakeGLSL).
  float dissolveMargin(vec3 P) {
    #ifdef DISSOLVE_BAKED
      float field = texture2D(uBakeData, bakeUv(normalize(P - uEyePos))).r;
    #else
      float field = dissolveField(P);
    #endif
    float front = mix(-0.08, 1.22, uDissolve);
    return field - front;
  }

  // Applies charring and the ember line to a lit color; returns the alpha (0 = burned).
  float applyDissolve(inout vec3 color, vec3 P) {
    if (uDissolve <= 0.0) return 1.0;
    float m = dissolveMargin(P);
    if (m < 0.0) return 0.0;
    float charring = 1.0 - smoothstep(0.0, uCharWidth, m);
    color = mix(color, uCharColor, charring * 0.85);
    float edge = 1.0 - smoothstep(0.0, uEdgeWidth, m);
    if (edge > 0.0) {
      float flicker = 0.75 + 0.25 * snoise(vec3(P.xz * 3.0, uTime * 1.7));
      color += uEmberColor * pow(edge, 2.6) * flicker;
    }
    return 1.0;
  }
`;
