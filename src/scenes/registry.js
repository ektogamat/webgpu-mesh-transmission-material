import GelatinousCubeScene from "./GelatinousCubeScene";
import AquariumScene from "./AquariumScene";
import ShaderBallScene from "./ShaderBallScene";

export const SCENE_REGISTRY = {
  gelatinousCube: {
    id: "gelatinousCube",
    Component: GelatinousCubeScene,
    getProps: (preset) => ({ groundY: preset.ground.y }),
  },
  aquarium: {
    id: "aquarium",
    Component: AquariumScene,
    getProps: () => ({}),
  },
  shaderBall: {
    id: "shaderBall",
    Component: ShaderBallScene,
    getProps: (preset) => ({
      ground: preset.ground,
      checker: preset.checker,
      modelScale: preset.modelScale,
    }),
  },
};

export function getSceneEntry(sceneId) {
  return SCENE_REGISTRY[sceneId] ?? SCENE_REGISTRY.gelatinousCube;
}
