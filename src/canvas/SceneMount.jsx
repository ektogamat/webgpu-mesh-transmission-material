import { getSceneEntry } from "../scenes/registry";

export default function SceneMount({ scene, preset }) {
  const entry = getSceneEntry(scene);
  const { Component } = entry;
  const props = entry.getProps(preset);

  return <Component {...props} />;
}
