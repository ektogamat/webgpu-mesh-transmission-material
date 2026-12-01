import {
  glassSettings,
  glassDefaults,
  notifyGlassSettings,
} from "../glass/glassSettings";

// Environment lighting strength lives in `glass.envMapIntensity`, which
// SceneEnvironmentIntensity pushes into scene.environmentIntensity.
export const SCENE_PRESETS = {
  pebbles: {
    label: "Glass Pebbles",
    title: "Glass Pebbles",
    uiOnDark: true,

    // --- staging ---
    camera: { position: [2.6, 2.3, 4.3], fov: 35, near: 0.1, far: 100 },
    solidBackground: "#141414",
    backgroundBlurriness: 0,
    environment: {
      files: "/hdri/dancing_hall_1k.hdr",
      backgroundIntensity: 1.5,
    },
    controls: {
      minDistance: 2.5,
      maxDistance: 9,
    },
    checker: {
      radius: 8,
      floorRepeat: 32,
      domeRepeat: [128, 32],
      dark: "#2F2F2F",
      light: "#222222",
    },
    ground: { y: -0.25, size: 20, opacity: 0.25, color: "#000000" },
    ambientIntensity: 0.2,
    light: {
      position: [-2.5, 5, 2.5],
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
      spectralDispersion: true,
      color: "#ffffff",
      bg: "#141414",
      dispersion: 5,
      ior: 1.08,
      thickness: 0.45,
      backside: true,
      backsideThickness: 8,
      transmission: 1,
      samples: 4,
      anisotropicBlur: 0,
      backdropResolutionScale: 1,
      backsideResolutionScale: 0.75,
      forceSinglePass: false,
      distortion: 0,
      distortionScale: 0.3,
      temporalDistortion: 0,
      attenuationDistance: 5,
      attenuationColor: "#ffffff",
      envMapIntensity: 5,
      fresnelIntensity: 0.01,
      fresnelColor: "#f2f7ff",
      roughness: 0,
      metalness: 0,
      specularIntensity: 0.3,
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
  },
};

export const DEFAULT_SCENE = "pebbles";

export function applyScenePreset(scene) {
  const preset = SCENE_PRESETS[scene] ?? SCENE_PRESETS[DEFAULT_SCENE];

  Object.assign(glassSettings, glassDefaults, preset.glass);
  notifyGlassSettings();

  return preset;
}
