import { SCENE_PRESETS } from "../scenes/scenePresets";

const SCENES = Object.entries(SCENE_PRESETS).map(([id, preset]) => ({
  id,
  label: preset.label,
}));

export default function Overlay({ scene, compiling, onSceneChange }) {
  const onDark = SCENE_PRESETS[scene]?.uiOnDark ?? false;

  return (
    <div className={`container${onDark ? " container--on-dark" : ""}`}>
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

      <div
        className={`compiling-overlay${compiling ? " is-visible" : ""}`}
        aria-live="polite"
        aria-busy={compiling}
      >
        <span className="compiling-overlay-label">Compiling shaders</span>
      </div>

      <div className="bottom-bar ui-chrome">
        <div className="bottom-bar-copy">
          <h1>WEGPU GLASS MATERIAL</h1>
          <span className="bottom-bar-badge">
            MESH TRANSMISSION MATERIAL FOR R3F
          </span>
        </div>
        {SCENES.length > 1 && (
          <div className="scene-switcher" aria-label="Choose scene">
            {SCENES.map(({ id, label }) => (
              <button
                key={id}
                className="scene-switcher-button"
                data-active={scene === id}
                aria-pressed={scene === id}
                disabled={compiling}
                onClick={() => onSceneChange(id)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
