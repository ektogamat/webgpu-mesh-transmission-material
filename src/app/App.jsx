import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import SceneCanvas from "../canvas/Canvas";
import Overlay from "./Overlay";
import InfoOverlay from "./InfoOverlay";
import { GlassPanel } from "../glass-panel/GlassPanel";
import { applyScenePreset, DEFAULT_SCENE } from "../scenes/scenePresets";

// Applied before mount so the glass material compiles with the right preset.
applyScenePreset(DEFAULT_SCENE);

function waitForPaint() {
  // Two RAFs: first schedules the paint, second runs after it has been committed.
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}

const OVERLAY_HOLD_MS = 500;

export default function App() {
  const [scene, setScene] = useState(DEFAULT_SCENE);
  const [compiling, setCompiling] = useState(true);
  const sceneRef = useRef(scene);
  const switchingRef = useRef(false);
  const holdTimeoutRef = useRef(null);
  sceneRef.current = scene;

  useEffect(() => {
    return () => {
      if (holdTimeoutRef.current != null) {
        clearTimeout(holdTimeoutRef.current);
      }
    };
  }, []);

  const changeScene = async (next) => {
    if (next === sceneRef.current || switchingRef.current || compiling) return;

    switchingRef.current = true;

    if (holdTimeoutRef.current != null) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }

    // Cover immediately on click, before any shader work blocks the main thread.
    flushSync(() => {
      setCompiling(true);
    });
    await waitForPaint();

    applyScenePreset(next);
    setScene(next);
    switchingRef.current = false;
  };

  const handleCompiled = useCallback((readyScene) => {
    if (readyScene !== sceneRef.current) return;

    if (holdTimeoutRef.current != null) {
      clearTimeout(holdTimeoutRef.current);
    }

    holdTimeoutRef.current = window.setTimeout(() => {
      holdTimeoutRef.current = null;
      if (readyScene === sceneRef.current) setCompiling(false);
    }, OVERLAY_HOLD_MS);
  }, []);

  return (
    <>
      <SceneCanvas
        scene={scene}
        compiling={compiling}
        onCompiled={handleCompiled}
      />
      <Overlay
        scene={scene}
        compiling={compiling}
        onSceneChange={changeScene}
      />
      <GlassPanel />
      <InfoOverlay />
    </>
  );
}
