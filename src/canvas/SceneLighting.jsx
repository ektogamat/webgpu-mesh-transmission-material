import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  createPCSSFilter,
  computeDirectionalFrustumScale,
} from "./pcssShadow";

export default function SceneLighting({ light, sceneKey }) {
  const lightRef = useRef(null);

  const pcss = useMemo(
    () =>
      createPCSSFilter({
        lightSize: light.lightSize,
        nearPlane: light.near ?? 0.5,
        frustumScale: light.frustum,
        samples: light.pcssSamples ?? 16,
        sampling: light.pcssSampling ?? "vogel",
      }),
    [sceneKey],
  );

  useEffect(() => {
    const directional = lightRef.current;
    if (!directional) return;

    directional.shadow.filterNode = pcss.filter;
  }, [pcss]);

  useEffect(() => {
    pcss.lightSize.value = light.lightSize;
  }, [pcss, light.lightSize]);

  useFrame(() => {
    const directional = lightRef.current;
    if (!directional) return;

    const { camera } = directional.shadow;
    pcss.nearPlane.value = camera.near;
    pcss.frustumScale.value = computeDirectionalFrustumScale(directional);
  });

  return (
    <directionalLight
      ref={lightRef}
      castShadow
      position={light.position}
      intensity={light.intensity}
      shadow-mapSize={light.mapSize}
      shadow-bias={light.bias}
      shadow-normalBias={light.normalBias}
      shadow-camera-left={-light.frustum}
      shadow-camera-right={light.frustum}
      shadow-camera-top={light.frustum}
      shadow-camera-bottom={-light.frustum}
      shadow-camera-near={light.near ?? 0.5}
      shadow-camera-far={light.far}
      shadow-intensity={0.8}
    />
  );
}
