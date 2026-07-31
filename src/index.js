import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { App as Canvas } from "./Canvas";
import Overlay from "./Overlay";
import { GlassPanel } from "./glass-panel/GlassPanel";
import { applyScenePreset, DEFAULT_SCENE } from "./scenePresets";

// Applied before mount so the glass material compiles with the right preset.
applyScenePreset(DEFAULT_SCENE);

function App() {
  const [scene, setScene] = useState(DEFAULT_SCENE);

  const changeScene = (next) => {
    if (next === scene) return;
    applyScenePreset(next);
    setScene(next);
  };

  return (
    <>
      <Canvas scene={scene} />
      <Overlay scene={scene} onSceneChange={changeScene} />
      {import.meta.env.DEV && <GlassPanel />}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
