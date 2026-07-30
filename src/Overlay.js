import { useEffect, useState } from "react";
import { inspectorSettings } from "./inspectorSettings";

export default function Overlay() {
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
          <h1>Gelatinous Cube</h1>
          <span className="bottom-bar-badge">WebGPU Glass Transmission</span>
          <p className="bottom-bar-hint">Drag to orbit · auto-rotate enabled</p>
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
