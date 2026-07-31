import {
  glassSettings,
  glassDefaults,
  notifyGlassSettings,
} from "../glass/glassSettings";
import {
  bubbleSettings,
  bubbleDefaults,
  notifyBubbleSettings,
} from "../bubbles/bubbleSettings";

// Environment lighting strength lives in `glass.envMapIntensity`, which
// SceneEnvironmentIntensity pushes into scene.environmentIntensity.
//
// Each preset groups:
// - staging: camera, background, environment, controls, ground, light, ambient
// - scene-specific staging: checker, modelScale, uiOnDark
// - glass: material overrides (merged into glassSettings on scene switch)
// - bubbles: bubble overrides (null = no bubbles)

export const SCENE_PRESETS = {
  gelatinousCube: {
    label: "Gelatinous Cube",
    title: "Gelatinous Cube",

    // --- staging ---
    camera: { position: [15, 0, 15], fov: 25, near: 0.1, far: 120 },
    solidBackground: null,
    backgroundBlurriness: 1,
    environment: {
      files: "/hdri/dancing_hall_1k.hdr",
      backgroundIntensity: 0.85,
    },
    controls: {
      minDistance: 15,
      maxDistance: 30,
    },
    ground: { y: -2.5, size: 120, opacity: 0.18, color: "#000000" },
    ambientIntensity: 1.5,
    light: {
      position: [2.5, 8, -2.5],
      intensity: 3.2,
      mapSize: 1024,
      bias: -0.001,
      normalBias: 0.03,
      lightSize: 0.6,
      frustum: 10,
      near: 0.5,
      far: 20,
    },

    // --- glass ---
    glass: {
      spectralDispersion: true,
      dispersion: 0.1,
      temporalDistortion: 0.2,
      iridescence: 0.45,
      metalness: 0,
      envMapIntensity: 0.85,
      fresnelIntensity: 0.12,
    },

    // --- bubbles ---
    bubbles: {
      count: 56,
      emitters: [
        [-1.4, -1.35],
        [1.4, -1.2],
        [0, 0.8],
      ],
      bottomY: 0.25,
      topY: 4.8,
      sizeMin: 0.01,
      sizeMax: 0.08,
      speedMin: 0.11,
      speedMax: 0.25,
      spreadMin: 0.08,
      spreadMax: 0.28,
      wobble: 0.7,
      rimPower: 0.05,
      rimAlpha: 0.08,
      baseAlpha: 0.07,
      specIntensity: 0.08,
      lightDir: [2.5, 8, -2.5],
    },
  },

  aquarium: {
    label: "Aquarium",
    title: "Kemp's Ridley Aquarium",

    // --- staging ---
    camera: { position: [70, 0, 35], fov: 45, near: 1, far: 140 },
    solidBackground: "#c6e5db",
    backgroundBlurriness: 1,
    environment: {
      files: "/hdri/dancing_hall_1k.hdr",
      backgroundIntensity: 0.85,
    },
    controls: {
      minDistance: 15,
      maxDistance: 30,
    },
    ground: { y: -5.8, size: 160, opacity: 0.18, color: "#9fc4bc" },
    ambientIntensity: 0.65,
    light: {
      position: [-5, 20, 9],
      intensity: 1.4,
      mapSize: 2048,
      bias: -0.0006,
      normalBias: 0.05,
      lightSize: 2.5,
      frustum: 18,
      near: 0.5,
      far: 90,
    },

    // --- glass ---
    glass: {
      spectralDispersion: true,
      color: "#ffffff",
      bg: "#c6e5db",
      ior: 1.5,
      thickness: 3,
      backside: true,
      backsideThickness: 0,
      samples: 8,
      dispersion: 0.8,
      backsideResolutionScale: 0.75,
      anisotropicBlur: 0.1,
      distortion: 0.1,
      distortionScale: 0.04,
      temporalDistortion: 0.02,
      attenuationDistance: 20,
      attenuationColor: "#ffffff",
      envMapIntensity: 0.9,
      roughness: 0,
      metalness: 0,
      specularIntensity: 1,
      clearcoat: 0,
      clearcoatRoughness: 0,
      anisotropy: 0,
      iridescence: 0.5,
      iridescenceIOR: 1,
      iridescenceThicknessMin: 0,
      iridescenceThicknessMax: 900,
      sheen: 0,
    },

    // --- bubbles ---
    bubbles: {
      count: 72,
      emitters: [
        [-2.5, -2.4],
        [2.5, -2.4],
        [-2.5, 2.3],
        [2.5, 2.3],
      ],
      bottomY: -4,
      topY: 4,
      sizeMin: 0.05,
      sizeMax: 0.12,
      speedMin: 0.11,
      speedMax: 0.22,
      spreadMin: 0.5,
      spreadMax: 0.9,
      wobble: 0.6,
      rimPower: 0.4,
      rimAlpha: 0.55,
      baseAlpha: 0.08,
      specIntensity: 0.3,
      lightDir: [-5, 20, 9],
    },
  },

  shaderBall: {
    label: "Shader Ball",
    title: "Shader Ball",
    uiOnDark: true,

    // --- staging ---
    camera: { position: [2.8, 0.8, 4.2], fov: 35, near: 0.1, far: 100 },
    solidBackground: "#141414",
    backgroundBlurriness: 0,
    environment: {
      files: "/hdri/dancing_hall_1k.hdr",
      backgroundIntensity: 1,
    },
    controls: {
      minDistance: 3,
      maxDistance: 8,
    },
    checker: {
      radius: 8,
      floorRepeat: 32,
      domeRepeat: [128, 32],
      dark: "#2F2F2F",
      light: "#222222",
    },
    modelScale: 2,
    ground: { y: -0.5, size: 20, opacity: 0.2, color: "#000000" },
    ambientIntensity: 0.2,
    light: {
      position: [-2, 4, 2],
      intensity: 4,
      mapSize: 1024,
      bias: -0.0005,
      normalBias: 0.02,
      lightSize: 2,
      frustum: 6,
      near: 0.5,
      far: 20,
    },

    // --- glass ---
    glass: {
      spectralDispersion: false,
      color: "#ffffff",
      bg: "#141414",
      dispersion: 12,
      ior: 1.32,
      thickness: 0.55,
      backside: true,
      backsideThickness: 0.4,
      transmission: 1,
      samples: 8,
      anisotropicBlur: 0,
      backdropResolutionScale: 1,
      backsideResolutionScale: 0.75,
      forceSinglePass: false,
      distortion: 0,
      distortionScale: 0.3,
      temporalDistortion: 0,
      attenuationDistance: 5,
      attenuationColor: "#ffffff",
      envMapIntensity: 0.8,
      fresnelIntensity: 0.01,
      fresnelColor: "#f2f7ff",
      roughness: 0,
      metalness: 0,
      specularIntensity: 1,
      specularColor: "#ffffff",
      clearcoat: 0.1,
      clearcoatRoughness: 0,
      anisotropy: 0,
      anisotropyRotation: 0,
      iridescence: 0,
      iridescenceIOR: 1.3,
      iridescenceThicknessMin: 100,
      iridescenceThicknessMax: 800,
      sheen: 0,
    },

    // --- bubbles (none) ---
    bubbles: null,
  },
};

export const DEFAULT_SCENE = "gelatinousCube";

export function applyScenePreset(scene) {
  const preset = SCENE_PRESETS[scene] ?? SCENE_PRESETS[DEFAULT_SCENE];

  Object.assign(glassSettings, glassDefaults, preset.glass);
  notifyGlassSettings();

  if (preset.bubbles) {
    Object.assign(bubbleSettings, bubbleDefaults, preset.bubbles);
  } else {
    Object.assign(bubbleSettings, bubbleDefaults);
  }
  notifyBubbleSettings();

  return preset;
}
