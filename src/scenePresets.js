import { glassSettings, glassDefaults, notifyGlassSettings } from "./glassSettings";
import { bubbleSettings, bubbleDefaults } from "./bubbleSettings";

// Aquarium values mirror the MeshTransmissionMaterial props of
// https://github.com/pmndrs/examples/tree/main/demos/aquarium
// `dispersion` replaces MTM's chromaticAberration (0.025) because the WebGPU
// path uses the three.js per-channel IOR spread instead of a UV offset.
export const SCENE_PRESETS = {
  gelatinousCube: {
    label: "Gelatinous Cube",
    title: "Gelatinous Cube",
    camera: { position: [15, 0, 15], fov: 25, near: 0.1, far: 1000 },
    solidBackground: null,
    backgroundBlurriness: 1,
    ground: { y: -2.5, size: 120, opacity: 0.35, color: "#000000" },
    ambientIntensity: 0.35,
    light: {
      position: [2.5, 8, -2.5],
      intensity: 5.9,
      mapSize: 1024,
      bias: -0.001,
      normalBias: 0.03,
      lightSize: 3.5,
      frustum: 8,
      near: 0.15,
      far: 30,
    },
    glass: {},
    bubbles: {
      count: 96,
      emitters: [
        [-1.4, -1.35],
        [1.4, -1.2],
        [-1.3, 1.3],
        [1.3, 1.2],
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
      wobble: 1,
      rimPower: 0.05,
      rimAlpha: 0.1,
      baseAlpha: 0.09,
      specIntensity: 0.1,
      lightDir: [2.5, 8, -2.5],
    },
  },

  aquarium: {
    label: "Aquarium",
    title: "Kemp's Ridley Aquarium",
    // Pulled further back than the upstream [30, 0, -3] because the container
    // is larger here, and raised so the ground shadow stays in frame.
    camera: { position: [70, 0, 35], fov: 45, near: 1, far: 140 },
    solidBackground: "#c6e5db",
    backgroundBlurriness: 1,
    ground: { y: -5.8, size: 160, opacity: 0.5, color: "#3f6f86" },
    ambientIntensity: 0.6,
    light: {
      position: [-5, 20, 9],
      intensity: 1.6,
      mapSize: 2048,
      bias: -0.0006,
      normalBias: 0.05,
      lightSize: 2,
      frustum: 18,
      near: 0.5,
      far: 90,
    },
    glass: {
      color: "#ffffff",
      bg: "#c6e5db",
      ior: 1.5,
      thickness: 3,
      backside: true,
      backsideThickness: 0,
      samples: 8,
      dispersion: 2,
      backsideResolutionScale: 0.75,
      anisotropicBlur: 0.1,
      distortion: 0.18,
      distortionScale: 0.04,
      temporalDistortion: 0.04,
      attenuationDistance: 20,
      attenuationColor: "#ffffff",
      envMapIntensity: 1,
      roughness: 0,
      metalness: 0,
      specularIntensity: 1,
      clearcoat: 0,
      clearcoatRoughness: 0,
      anisotropy: 0,
      iridescence: 1,
      iridescenceIOR: 1,
      iridescenceThicknessMin: 0,
      iridescenceThicknessMax: 1400,
      sheen: 0,
    },
    bubbles: {
      count: 172,
      emitters: [
        [-2.5, -2.4],
        [2.5, -2.4],
        [-2.5, 2.3],
        [2.5, 2.3],
        [-2.6, 1.0],
        [2.6, 1.0],
      ],
      bottomY: -4,
      topY: 4,
      sizeMin: 0.06,
      sizeMax: 0.15,
      speedMin: 0.11,
      speedMax: 0.25,
      spreadMin: 0.89,
      spreadMax: 1.5,
      wobble: 1,
      rimPower: 0.5,
      rimAlpha: 1.5,
      baseAlpha: 0.19,
      specIntensity: 1,
      lightDir: [-5, 20, 9],
    },
  },
};

export const DEFAULT_SCENE = "gelatinousCube";

export function applyScenePreset(scene) {
  const preset = SCENE_PRESETS[scene] ?? SCENE_PRESETS[DEFAULT_SCENE];
  Object.assign(glassSettings, glassDefaults, preset.glass);
  Object.assign(bubbleSettings, bubbleDefaults, preset.bubbles);
  notifyGlassSettings();
  return preset;
}
