import PebblesScene from "./PebblesScene";

export const SCENE_REGISTRY = {
  pebbles: {
    id: "pebbles",
    Component: PebblesScene,
    getProps: (preset) => ({
      ground: preset.ground,
      checker: preset.checker,
    }),
  },
};

export function getSceneEntry(sceneId) {
  return SCENE_REGISTRY[sceneId] ?? SCENE_REGISTRY.pebbles;
}
