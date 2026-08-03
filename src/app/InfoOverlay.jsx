import { useEffect, useId, useRef, useState } from "react";

export default function InfoOverlay() {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const closeRef = useRef(null);
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    previouslyFocused.current = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused.current instanceof HTMLElement) {
        previouslyFocused.current.focus();
      }
    };
  }, [open]);

  return (
    <>
      <div className="fab-actions">
        <button
          type="button"
          className="source-code-fab is-disabled"
          aria-disabled="true"
          aria-label="Source code coming soon.."
          data-tooltip="source code coming soon.."
          onClick={(event) => event.preventDefault()}
        >
          <svg
            className="source-code-fab-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 256 256"
            aria-hidden="true"
          >
            <path d="M69.12,94.15,28.5,128l40.62,33.85a8,8,0,1,1-10.24,12.29l-48-40a8,8,0,0,1,0-12.29l48-40a8,8,0,0,1,10.24,12.3Zm176,27.7-48-40a8,8,0,1,0-10.24,12.3L227.5,128l-40.62,33.85a8,8,0,1,0,10.24,12.29l48-40a8,8,0,0,0,0-12.29ZM162.73,32.48a8,8,0,0,0-10.25,4.79l-64,176a8,8,0,0,0,4.79,10.26A8.14,8.14,0,0,0,96,224a8,8,0,0,0,7.52-5.27l64-176A8,8,0,0,0,162.73,32.48Z" />
          </svg>
          <span>Source code</span>
        </button>

        <button
          type="button"
          className="info-fab"
          aria-label="About this glass material"
          aria-expanded={open}
          aria-controls="info-overlay"
          onClick={() => setOpen(true)}
        >
          <svg
            className="info-fab-icon"
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 256 256"
            aria-hidden="true"
          >
            <path d="M192,96c0,28.51-24.47,52.11-56,55.56V160a8,8,0,0,1-16,0V144a8,8,0,0,1,8-8c26.47,0,48-17.94,48-40s-21.53-40-48-40S80,73.94,80,96a8,8,0,0,1-16,0c0-30.88,28.71-56,64-56S192,65.12,192,96Zm-64,96a16,16,0,1,0,16,16A16,16,0,0,0,128,192Z" />
          </svg>
        </button>
      </div>

      <div
        id="info-overlay"
        className={`info-overlay${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <div className="info-overlay-panel">
          <div className="info-overlay-header">
            <p className="info-overlay-eyebrow">WebGPU · R3F</p>
            <h2 id={titleId}>Light, bent into wonder</h2>
            <button
              ref={closeRef}
              type="button"
              className="info-overlay-close"
              aria-label="Close info"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="info-overlay-body">
            <p className="info-overlay-lead">
              This is not a transparent trick. It is glass that remembers what
              sits behind it, and lets light travel through like a living
              material.
            </p>

            <section>
              <h3>A new era of glass on the web</h3>
              <p>
                Built for React Three Fiber and rendered with WebGPU, this Mesh
                Transmission Material treats refraction as something physical:
                thickness, color in the deep parts, rainbow edges, soft frost,
                and reflections that sit on the surface while the world warps
                underneath.
              </p>
            </section>

            <section>
              <h3>It sees what is behind</h3>
              <p>
                Before each frame, the scene behind the glass is captured into a
                hidden backdrop, a quiet second camera pass. The material then
                samples that world through the shape of the object, so every
                curve bends reality in a believable way.
              </p>
              <p>
                Turn on the backside pass and the glass gains a second surface:
                light enters, travels through the volume, and exits with a sense
                of real thickness, as if you could almost touch the inside.
              </p>
            </section>

            <section>
              <h3>Rainbows, frost &amp; living motion</h3>
              <p>
                Dispersion splits light into spectral color along sharp edges,
                that prismatic flare you see in crystal and gemstones. Soften
                the surface and the backdrop blurs into a milky glow. Add a
                bit of distortion and the volume starts to breathe, like gel
                or liquid held in mid-air.
              </p>
            </section>

            <section>
              <h3>Tune the magic</h3>
              <p>
                Open the Glass Config panel and sculpt the look live: index of
                refraction, thickness, dispersion, attenuation tint, clearcoat,
                iridescence, samples, and more. Switch scenes (gelatinous cube,
                aquarium, shader ball) and watch the same material tell a
                different story.
              </p>
            </section>

            <section>
              <h3>Made to inspire</h3>
              <p>
                This demo is an invitation: play with the parameters, study the
                feel of the glass, and imagine it in your own worlds. Real-time
                transmission that used to feel impossible in the browser,
                finally within reach.
              </p>
            </section>

            <section>
              <h3>References</h3>
              <p>
                Built on techniques and projects that made this possible:
              </p>
              <ul className="info-overlay-links">
                <li>
                  <a
                    href="https://github.com/pmndrs/drei"
                    target="_blank"
                    rel="noreferrer"
                  >
                    @react-three/drei — MeshTransmissionMaterial
                  </a>
                  <span>
                    {" "}
                    — the classic WebGL glass this demo reimagines for WebGPU
                  </span>
                </li>
                <li>
                  <a
                    href="https://github.com/mrdoob/three.js"
                    target="_blank"
                    rel="noreferrer"
                  >
                    three.js
                  </a>
                  <span>
                    {" "}
                    — WebGPU renderer, NodeMaterial / TSL, physical lighting
                  </span>
                </li>
                <li>
                  <a
                    href="https://github.com/mrdoob/three.js/blob/master/examples/webgpu_backdrop.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    webgpu_backdrop
                  </a>
                  {", "}
                  <a
                    href="https://github.com/mrdoob/three.js/blob/master/examples/webgpu_backdrop_area.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    backdrop_area
                  </a>
                  {", "}
                  <a
                    href="https://github.com/mrdoob/three.js/blob/master/examples/webgpu_backdrop_water.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    backdrop_water
                  </a>
                  {", "}
                  <a
                    href="https://github.com/mrdoob/three.js/blob/master/examples/webgpu_reflection_blurred.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    reflection_blurred
                  </a>
                  <span> — Three.js WebGPU examples for transmission, blur, and depth</span>
                </li>
                <li>
                  <a
                    href="https://threejs.org/docs/TSL.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Three.js Shading Language (TSL)
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/pmndrs/react-three-fiber"
                    target="_blank"
                    rel="noreferrer"
                  >
                    React Three Fiber
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/pmndrs/examples/tree/main/demos/aquarium"
                    target="_blank"
                    rel="noreferrer"
                  >
                    pmndrs aquarium demo
                  </a>
                  <span> — aquarium scene</span>
                </li>
                <li>
                  <a
                    href="https://sketchfab.com/3d-models/gelatinous-cube-e08385238f4d4b59b012233a9fbdca21"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Gelatinous Cube
                  </a>
                  <span> by glenatron (CC-BY-NC-4.0)</span>
                </li>
                <li>
                  <a
                    href="https://github.com/mrdoob/three.js/blob/master/examples/models/gltf/ShaderBall2.glb"
                    target="_blank"
                    rel="noreferrer"
                  >
                    ShaderBall
                  </a>
                  <span> — three.js example model</span>
                </li>
              </ul>
            </section>

            <footer className="info-overlay-footer">
              <a
                href="https://andersonmancini.dev"
                target="_blank"
                rel="noreferrer"
              >
                andersonmancini.dev
              </a>
              <span aria-hidden="true">·</span>
              <span>Mesh Transmission Material for R3F</span>
            </footer>
          </div>
        </div>
      </div>
    </>
  );
}
