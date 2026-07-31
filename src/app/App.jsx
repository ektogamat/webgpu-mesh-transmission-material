import { useState } from "react";
import SceneCanvas from "../canvas/Canvas";
import Overlay from "./Overlay";
import { GlassPanel } from "../glass-panel/GlassPanel";
import { applyScenePreset, DEFAULT_SCENE } from "../scenes/scenePresets";

// Applied before mount so the glass material compiles with the right preset.
applyScenePreset(DEFAULT_SCENE);

export default function App() {
  const [scene, setScene] = useState(DEFAULT_SCENE);

  const changeScene = (next) => {
    if (next === scene) return;
    applyScenePreset(next);
    setScene(next);
  };

  return (
    <>
      <SceneCanvas scene={scene} />
      <Overlay scene={scene} onSceneChange={changeScene} />
      {import.meta.env.DEV && <GlassPanel />}
    </>
  );
}
