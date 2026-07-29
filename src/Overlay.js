import { useEffect, useState } from "react";
import { inspectorSettings } from "./inspectorSettings";

export default function Overlay() {
  const [inspectorVisible, setInspectorVisible] = useState(false);
  const isDev = import.meta.env.DEV;

  useEffect(() => {
    if (!isDev) return;

    const syncInspector = () => {
      setInspectorVisible((prev) =>
        prev === inspectorSettings.visible ? prev : inspectorSettings.visible,
      );
    };

    const id = window.setInterval(syncInspector, 200);
    return () => window.clearInterval(id);
  }, [isDev]);

  const toggleInspector = () => {
    inspectorSettings.toggle();
    setInspectorVisible(inspectorSettings.visible);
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
          <h2>WEBGPU</h2>
          <h1>MESH TRANSMISSION MATERIAL</h1>
          <span className="bottom-bar-badge">REACT THREE FIBER</span>
        </div>
      </div>

      {isDev && (
        <button
          className="ctaButton contact soundToggle inspector-toggle ui-chrome"
          onClick={toggleInspector}
          type="button"
        >
          {inspectorVisible ? "HIDE INSPECTOR" : "SHOW INSPECTOR"}
        </button>
      )}
    </div>
  );
}
