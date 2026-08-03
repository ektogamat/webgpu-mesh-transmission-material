import { Suspense, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import SceneCamera from "./SceneCamera";
import SceneMount from "./SceneMount";
import ShadowGround from "./ShadowGround";
import SceneLighting from "./SceneLighting";
import ShaderCompileGate from "./ShaderCompileGate";
import SceneBackground from "../scenes/SceneBackground";
import SceneEnvironmentIntensity from "../scenes/SceneEnvironmentIntensity";
import { SCENE_PRESETS, DEFAULT_SCENE } from "../scenes/scenePresets";
import { glassSettings } from "../glass/glassSettings";
import { createWebGPURenderer } from "./createWebGPURenderer";

export default function SceneCanvas({
  scene = DEFAULT_SCENE,
  compiling = false,
  onCompiled,
}) {
  const preset = SCENE_PRESETS[scene];
  const { ground, environment, controls } = preset;
  const useSolidBackground = Boolean(preset.solidBackground);

  const handleCompiled = useCallback(
    (readyScene) => {
      onCompiled?.(readyScene);
    },
    [onCompiled],
  );

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={preset.camera}
      gl={createWebGPURenderer}
      // Freeze the render loop while compiling so the first frame cannot
      // sync-compile shaders before the overlay has a chance to paint.
      frameloop={compiling ? "never" : "always"}
    >
      <SceneCamera camera={preset.camera} />
      <OrbitControls
        key={scene}
        makeDefault
        minPolarAngle={0}
        minDistance={controls.minDistance}
        maxDistance={controls.maxDistance}
        dampingFactor={0.1}
        maxPolarAngle={Math.PI / 2}
        autoRotate
        autoRotateSpeed={0.1}
      />
      <Suspense fallback={null}>
        {useSolidBackground && (
          <SceneBackground color={preset.solidBackground} />
        )}
        <ambientLight intensity={preset.ambientIntensity} />
        <SceneLighting key={scene} sceneKey={scene} light={preset.light} />

        <SceneMount scene={scene} preset={preset} />
        <ShadowGround ground={ground} />

        <Environment
          files={environment.files}
          background={!useSolidBackground}
          backgroundBlurriness={preset.backgroundBlurriness}
          backgroundIntensity={environment.backgroundIntensity}
          environmentIntensity={glassSettings.envMapIntensity}
        />
        <SceneEnvironmentIntensity />

        <ShaderCompileGate sceneKey={scene} onCompiled={handleCompiled} />
      </Suspense>
    </Canvas>
  );
}
