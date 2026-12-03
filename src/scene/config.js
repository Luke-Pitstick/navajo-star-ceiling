// Every tunable number of the scene lives here. Colors are LINEAR RGB triples unless noted.
// Angles in degrees, distances in meters, durations in milliseconds.

export const config = {
  renderer: {
    // The scene is rendered at most at this pixel ratio (labels are DOM and stay crisp);
    // the adaptive scaler below moves between minPixelRatio and this cap.
    maxPixelRatio: 1.5,
    minPixelRatio: 1,
    toneMappingExposure: 1.0,
    clearColor: 0x000000,
  },

  post: {
    bloom: true,
    bloomStrength: 0.42,
    bloomRadius: 0.55,
    bloomThreshold: 0.78,
    // Bloom runs on a buffer this fraction of the drawing buffer size (per axis).
    bloomResolutionScale: 0.5,
    // MSAA on the HDR scene buffer, used only below this pixel ratio.
    msaaSamples: 4,
    msaaBelowPixelRatio: 1.25,
    // Adaptive quality: the average frame interval is measured over windows of
    // sampleFrames. A slow window (> slowFrameMs) lowers the pixel ratio by pixelRatioStep;
    // at the minimum pixel ratio, bloom is switched off. After fastWindowsToRecover fast
    // windows (< fastFrameMs) the pixel ratio creeps back up; a recovery that turns out slow
    // again is not retried.
    autoFallback: true,
    sampleFrames: 60,
    slowFrameMs: 18,
    fastFrameMs: 17.5,
    fastWindowsToRecover: 8,
    pixelRatioStep: 0.25,
  },

  camera: {
    eyeHeight: 1.3,
    near: 0.05,
    far: 3000,
    initialView: { azimuthDeg: 8, altitudeDeg: 16, fovDeg: 72 },
    defaultFov: 70,
    minFov: 18,
    maxFov: 80,
    minPitch: -8,
    maxPitch: 89.5,
    // Programmatic framing (e.g. focusing the fire) may look a little further down.
    minPitchProgrammatic: -32,
    dragInertiaDecay: 6.5, // 1/s
    keyRotateDegPerSec: 55,
    keyZoomPerSec: 1.6, // multiplicative per second
    wheelZoomPerPixel: 0.0012,
    clickMoveThresholdPx: 6,
    userLookEventIntervalMs: 250,
  },

  focus: {
    durationMs: 1800,
    skyFovFactor: 2.6,
    skyFovMin: 18,
    skyFovMax: 55,
    ceilingFov: 38,
    groundFov: 45,
    lowAltitudeDeg: 15,
    clearFocusDurationMs: 1400,
    lookAtDurationMs: 1800,
  },

  time: {
    sweepDurationMs: 2500,
    eventIntervalMs: 100,
    idleEventIntervalMs: 1000,
  },

  ceilingTransition: {
    durationMs: 3500,
  },

  reducedMotion: {
    cameraDurationMs: 250,
    sweepDurationMs: 400,
    // The rock-to-sky fade moves nothing, so it stays a real (shorter) fade.
    ceilingDurationMs: 2000,
  },

  sky: {
    domeRadius: 1000,
    zenithColor: [0.00055, 0.0009, 0.0024],
    midColor: [0.0011, 0.0016, 0.0034],
    horizonColor: [0.0062, 0.0062, 0.0068],
    // Faint warm natural airglow hugging the horizon.
    airglowColor: [0.0042, 0.003, 0.0016],
    groundColor: [0.0006, 0.0005, 0.0005],
  },

  stars: {
    radius: 900,
    // Energy of a star relative to magnitude 0, compressed for display: E = 10^(-0.4 m * k).
    magnitudeCompression: 0.8,
    // Gaussian sigma (CSS px) of an unresolved star and the brightest allowed size.
    minSigmaPx: 0.68,
    maxSigmaPx: 2.4,
    // Energy (peak x sigma^2, linear, CSS px) of a magnitude-0 star.
    energyScale: 3.6,
    // Brightness/size response to zooming (binocular effect), exponent on (refFov / fov).
    refFov: 60,
    zoomGain: 0.38,
    colorSaturation: 0.55,
    twinkleAmount: 0.12,
    twinkleHorizonAmount: 0.55,
    twinkleSpeed: 1.0,
    // Atmospheric extinction (magnitudes per airmass) and the fade right at the horizon.
    extinctionPerAirmass: 0.22, // a high (1.9 km), dry site
    horizonFadeDeg: 1.5,
    // Stars that belong to a sky POI stay visible (dimmed, reddened) right down to the
    // horizon notch, e.g. a constellation that has only just risen.
    poiMaxExtinctionMag: 2.4,
    poiFadeFromDeg: 0.2,
    poiFadeToDeg: 0.6,
  },

  milkyWay: {
    radius: 950,
    intensity: 0.085,
    color: [0.82, 0.86, 1.0],
    coreColor: [1.0, 0.9, 0.78],
    baseWidthDeg: 7.5,
    coreWidthDeg: 11,
    riftStrength: 0.78,
  },

  constellations: {
    crossSizePx: 15,
    crossColor: [0.86, 0.9, 1.0],
    lineColor: [0.78, 0.84, 1.0],
    lineWidthPx: 2.1,
    lineGapPx: 9,
    lineArcStepDeg: 0.75,
    wobbleFraction: 0.006,
    // Opacity per state.
    quiet: 0.26,
    dimmed: 0.1,
    hover: 0.62,
    highlighted: 0.72,
    focused: 0.95,
    stateFadePerSec: 6,
    defaultExtentDeg: 6,
    minExtentDeg: 3,
  },

  shelter: {
    radius: 7.0, // horizontal radius of the vault
    height: 4.5, // height of the vault at its center
    segmentsAz: 160,
    segmentsZenith: 72,
    lumpAmplitude: 0.32,
    detailAmplitude: 0.09,
    // The mouth: an arched opening onto the night sky.
    openingAzimuthDeg: 135, // south-east
    openingWidthDeg: 112,
    // Altitude of the lip above the center of the opening. Keep it below 90 - paintMaxZenithDeg
    // (22 deg) minus the lip irregularity so no painted star can fall into the mouth.
    openingHeightDeg: 17,
    lipIrregularityDeg: 2.4,
    // Plan-to-vault mapping for painted stars: zenith angle = r * maxZenithDeg.
    paintMaxZenithDeg: 68,
    // Static rock detail is baked into plan-projected textures of this size, covering zenith
    // angles up to bakeZenithMaxDeg (the vault reaches 16 deg below the horizon).
    bakeSize: 2048,
    bakeZenithMaxDeg: 108,
    rockColor: [0.36, 0.115, 0.045],
    rockColorLight: [0.5, 0.215, 0.1],
    looseRockColor: [0.2, 0.1, 0.055],
    looseRockColorLight: [0.34, 0.2, 0.13],
    looseRockLaminae: 0.15,
    varnishColor: [0.035, 0.018, 0.012],
    sootColor: [0.026, 0.024, 0.023],
    // Bare ceiling facets: pale buff to salmon (lighter than the red walls).
    ceilingPaleColor: [0.7, 0.57, 0.46],
    ceilingSalmonColor: [0.72, 0.44, 0.32],
    // Stepped bedding facets of the ceiling: terrace height (m) and how flat each step is.
    facetStepM: 0.3,
    facetFlatness: 0.72,
    ambient: [0.0055, 0.0038, 0.0032],
    // Firelight bounced off the floor and walls of the shelter (scaled by rock visibility).
    bounce: [0.1, 0.072, 0.05],
    skyFill: [0.0008, 0.001, 0.0016],
    emberColor: [1.7, 0.46, 0.09],
    charColor: [0.012, 0.008, 0.006],
    dissolveNoiseScale: 1.35,
    dissolveEdgeWidth: 0.035,
    charWidth: 0.09,
  },

  paint: {
    // size 1 = a cross about 10 cm across (the plane is a little larger than the cross).
    baseSizeM: 0.118,
    surfaceOffsetM: 0.012,
    colors: {
      black: [0.012, 0.011, 0.011],
      red: [0.3, 0.035, 0.018],
      white: [0.9, 0.89, 0.85],
      yellow: [0.62, 0.36, 0.06],
    },
    markerSizeM: 0.32,
    markerGlowColor: [1.0, 0.62, 0.3],
    markerPulseHz: 0.55,
  },

  ground: {
    radius: 140,
    sandColor: [0.42, 0.22, 0.12],
    sandColorDark: [0.24, 0.12, 0.065],
    ashColor: [0.05, 0.045, 0.042],
    ashRadius: 0.95,
    farColor: [0.0011, 0.0009, 0.0008],
    blocks: [
      // [x, z, width, height, depth, yawDeg, seed]
      [-2.3, -3.6, 0.9, 0.42, 0.6, 20, 3],
      [3.1, -2.4, 0.7, 0.32, 0.55, -35, 7],
      [-3.9, 1.2, 1.1, 0.5, 0.7, 65, 11],
      [1.6, 3.6, 0.55, 0.26, 0.45, 10, 17],
      [-1.1, -5.4, 1.3, 0.6, 0.8, -12, 23],
    ],
  },

  horizon: {
    radius: 620,
    maxAltitudeDeg: 3.9,
    baseAltitudeDeg: 0.7,
    bottomAltitudeDeg: -25,
    color: [0.0009, 0.0008, 0.0008],
    rimLightColor: [0.0026, 0.0026, 0.003],
    nearRidgeRadius: 140,
    nearRidgeMaxDeg: 1.4,
    junipers: 9,
    juniperSeed: 41,
    // Due south the horizon dips to essentially flat so Canopus can graze it.
    notch: { fromAzDeg: 165, toAzDeg: 195, maxDeg: 0.22, edgeSoftDeg: 7 },
  },

  fire: {
    position: [0, 0, -2.4], // due north of the camera
    labelHeight: 0.85,
    pickRadius: 0.55,
    // Small open ground fire of juniper and pinyon: long branches fed in toward the center
    // like the spokes of a wheel, over a glowing coal bed. No torches anywhere.
    // [azimuthDeg around the fire (0 = away from the camera), length, radius,
    //  tilt (deg, inner end raised), bend]
    logs: [
      [-25, 1.25, 0.04, 9, 0.06],
      [48, 1.05, 0.034, 11, -0.05],
      [118, 1.35, 0.045, 8, 0.04],
      [192, 0.95, 0.03, 12, -0.07],
      [262, 1.15, 0.038, 10, 0.05],
    ],
    // Inner ends stop short of the center so the branches feed a coal bed.
    logInnerRadius: 0.1,
    coalBedRadius: 0.36,
    // A few plain stones beside the fire (not a tidy ring): [azimuthDeg, distance, size].
    stones: [
      [70, 0.62, 0.13],
      [150, 0.58, 0.1],
      [300, 0.66, 0.15],
      [225, 0.7, 0.09],
    ],
    // Optional plain props near the fire.
    woodpile: { enabled: true, position: [-1.15, -2.0], yawDeg: 25, count: 7 },
    clayPot: { enabled: true, position: [0.95, -1.75], radius: 0.13, height: 0.22 },
    lightColor: [1.0, 0.68, 0.44],
    lightIntensity: 3.0,
    lightHeight: 0.55,
    flicker: [0.11, 0.065, 0.035], // amplitudes of three noise layers
    flickerSpeed: [1.1, 3.7, 9.3],
    flameHeight: 0.62,
    flameWidth: 0.42,
    flameLayers: 8,
    sparkCount: 46,
    glowColor: [0.12, 0.04, 0.01],
    glowRadius: 0.7,
  },

  labels: {
    offsetPx: { x: 0, y: 14 },
    // Sky labels of POIs lower than this are placed above the anchor, not below it.
    aboveBelowAltitudeDeg: 8,
    minSkyAltitudeDeg: 0.3,
    marginPx: 40,
  },

  picking: {
    starThresholdPx: 16,
    starThresholdMinDeg: 0.6,
    lineThresholdPx: 11,
    anchorThresholdPx: 22,
    anchorExtentFraction: 0.32,
    markerThresholdPx: 26,
    minSkyAltitudeDeg: 0.3,
  },
};

export default config;
