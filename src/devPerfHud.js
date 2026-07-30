import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three/webgpu";
import { getTransmissionBackdropSize } from "./transmissionBackdrop";
import { enableInspector } from "./devSettings";
import { glassSettings } from "./glassSettings";

const perfState = {
  cpuMs: 0,
  gpuMs: null,
  fps: 0,
  drawCalls: 0,
  triangles: 0,
  backdropSize: null,
  backsidePass: false,
  inspectorOn: enableInspector,
  forceSinglePass: false,
};

if (import.meta.env.DEV) {
  globalThis.__devPerf = perfState;
}

function DevPerfOverlay() {
  const elRef = useRef(null);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;

    const el = document.createElement("div");
    el.className = "dev-perf-hud";
    document.body.appendChild(el);
    elRef.current = el;

    return () => {
      el.remove();
      elRef.current = null;
    };
  }, []);

  useFrame(() => {
    const el = elRef.current;
    if (!el) return;

    const gpu =
      perfState.gpuMs != null ? `${perfState.gpuMs.toFixed(2)} ms` : "n/a";
    const clean = perfState.backdropSize?.clean;
    const backside = perfState.backdropSize?.backside;
    const cleanLabel = clean ? `${clean.width}x${clean.height}` : "n/a";
    const backsideLabel = backside
      ? `${backside.width}x${backside.height}`
      : "n/a";

    el.innerHTML = [
      `FPS ${perfState.fps.toFixed(0)}`,
      `CPU ${perfState.cpuMs.toFixed(2)} ms`,
      `GPU ${gpu}`,
      `draws ${perfState.drawCalls}`,
      `tris ${perfState.triangles}`,
      `clean ${cleanLabel}`,
      `backside ${backsideLabel}`,
      `backsidePass ${perfState.backsidePass ? "on" : "off"}`,
      `inspector ${perfState.inspectorOn ? "on" : "off"} (?inspector=1)`,
      `singlePass ${perfState.forceSinglePass ? "on" : "off"}`,
      `samples ${glassSettings.samples}`,
    ].join("<br/>");
  });

  return null;
}

export default function DevPerfHud() {
  const { gl } = useThree();
  const frameStart = useRef(performance.now());
  const accum = useRef(0);
  const frames = useRef(0);
  const timestampFrame = useRef(0);

  useFrame(() => {
    if (!import.meta.env.DEV) return;

    const now = performance.now();
    perfState.cpuMs = now - frameStart.current;
    frameStart.current = now;

    accum.current += perfState.cpuMs;
    frames.current += 1;
    if (accum.current >= 500) {
      perfState.fps = (frames.current / accum.current) * 1000;
      accum.current = 0;
      frames.current = 0;
    }

    const info = gl.info.render;
    perfState.drawCalls = info.calls;
    perfState.triangles = info.triangles;
    const backdropSize = getTransmissionBackdropSize(gl);
    perfState.backdropSize = backdropSize;
    perfState.backsidePass = backdropSize?.backsidePass ?? false;
    perfState.forceSinglePass = glassSettings.forceSinglePass;

    timestampFrame.current += 1;
    if (timestampFrame.current >= 4 && gl.backend?.trackTimestamp) {
      timestampFrame.current = 0;
      gl.resolveTimestampsAsync(THREE.TimestampQuery.RENDER)
        .then((ms) => {
          perfState.gpuMs = ms;
        })
        .catch(() => {
          perfState.gpuMs = null;
        });
    }
    // Priority must stay <= 0: any positive priority makes r3f hand over the
    // render loop to userland and the scene stops being drawn. Counters read
    // here therefore describe the previous frame.
  }, 0);

  if (!import.meta.env.DEV) return null;

  return <DevPerfOverlay />;
}