import { useEffect, useState } from "react";
import { inspectorSettings } from "./inspectorSettings";
import { SCENE_PRESETS } from "./scenePresets";

const SCENES = Object.entries(SCENE_PRESETS).map(([id, preset]) => ({
  id,
  label: preset.label,
}));

export default function Overlay({ scene, onSceneChange }) {
  const [inspectorVisible, setInspectorVisible] = useState(false);
  const [inspectorLoading, setInspectorLoading] = useState(false);
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    if (!isDev) return;

    const syncInspector = () => {
      setInspectorVisible((prev) =>
        prev === inspectorSettings.visible ? prev : inspectorSettings.visible,
      );
      setInspectorLoading((prev) =>
        prev === inspectorSettings.loading ? prev : inspectorSettings.loading,
      );
    };

    const id = window.setInterval(syncInspector, 200);
    return () => window.clearInterval(id);
  }, [isDev]);

  const toggleInspector = async () => {
    setInspectorLoading(true);

    try {
      await inspectorSettings.toggle();
      setInspectorVisible(inspectorSettings.visible);
    } finally {
      setInspectorLoading(inspectorSettings.loading);
    }
  };

  return (
    <div className="container">
      <header className="site-header ui-chrome">
        <div className="header-actions">
          <h3
            onClick={() => {
              window.open("https://andersonmancini.dev", "tab");
            }}
          >
            ANDERSONMANCINI.DEV
          </h3>
          <button
            className="ctaButton contact"
            onClick={() => {
              window.open("https://andersonmancini.dev", "tab");
            }}
            type="button"
          >
            GET IN TOUCH
          </button>
        </div>
      </header>

      <div className="bottom-bar ui-chrome">
        <div className="bottom-bar-copy">
          <h1>WEGPU GLASS MATERIAL</h1>
          <span className="bottom-bar-badge">MESH TRANSMISSION MATERIAL</span>
        </div>
        <div className="scene-switcher" aria-label="Choose scene">
          {SCENES.map(({ id, label }) => (
            <button
              key={id}
              className="scene-switcher-button"
              data-active={scene === id}
              aria-pressed={scene === id}
              onClick={() => onSceneChange(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isDev && (
        <button
          className="ctaButton contact soundToggle inspector-toggle ui-chrome"
          onClick={() => {
            void toggleInspector();
          }}
          type="button"
          disabled={inspectorLoading}
        >
          {inspectorLoading
            ? "LOADING INSPECTOR..."
            : inspectorVisible
              ? "HIDE INSPECTOR"
              : "SHOW INSPECTOR"}
        </button>
      )}
    </div>
  );
}
