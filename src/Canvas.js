import { Suspense, useEffect } from "react";
import { Canvas, extend, useThree } from "@react-three/fiber";
import { OrbitControls, Environment } from "@react-three/drei";
import * as THREE from "three/webgpu";
import { inspectorSettings } from "./inspectorSettings";
import SceneLighting from "./SceneLighting";
import { enableInspector } from "./devSettings";
import { SCENE_PRESETS, DEFAULT_SCENE } from "./scenePresets";
import { getSceneEntry } from "./scenes/registry";
import SceneBackground from "./scenes/SceneBackground";
import SceneEnvironmentIntensity from "./scenes/SceneEnvironmentIntensity";

// Models sit with their base exactly on ground.y, which leaves the catcher
// coplanar with any flat underside. WebGPURenderer offers no polygon offset, so
// the catcher is nudged under the contact plane instead.
const SHADOW_PLANE_OFFSET = -0.005;

function SceneCamera({ camera: settings }) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(...settings.position);
    camera.fov = settings.fov;
    camera.near = settings.near;
    camera.far = settings.far;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, settings]);

  return null;
}

function SceneMount({ scene, preset }) {
  const entry = getSceneEntry(scene);
  const { Component } = entry;
  const props = entry.getProps(preset);

  return <Component {...props} />;
}

export const App = ({ scene = DEFAULT_SCENE }) => {
  const preset = SCENE_PRESETS[scene];
  const { ground, environment, controls } = preset;
  const useSolidBackground = Boolean(preset.solidBackground);

  return (
    <Canvas
      shadows
      dpr={1}
      camera={preset.camera}
      gl={async (props) => {
        extend(THREE);
        const renderer = new THREE.WebGPURenderer({
          ...props,
        });
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1;
        renderer.alpha = false;

        await renderer.init();

        if (import.meta.env.DEV) {
          inspectorSettings.registerRenderer(renderer);

          if (enableInspector) {
            void inspectorSettings.show();
          }
        }

        return renderer;
      }}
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
        autoRotateSpeed={0.05}
      />
      <Suspense fallback={null}>
        {useSolidBackground && (
          <SceneBackground color={preset.solidBackground} />
        )}
        <SceneEnvironmentIntensity />
        <ambientLight intensity={preset.ambientIntensity} />
        <SceneLighting key={scene} sceneKey={scene} light={preset.light} />

        <SceneMount scene={scene} preset={preset} />

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, ground.y + SHADOW_PLANE_OFFSET, 0]}
          receiveShadow
        >
          <planeGeometry args={[ground.size, ground.size]} />
          <shadowMaterial
            transparent
            opacity={ground.opacity}
            color={ground.color}
          />
        </mesh>

        <Environment
          files={environment.files}
          background={!useSolidBackground}
          backgroundBlurriness={preset.backgroundBlurriness}
          backgroundIntensity={environment.backgroundIntensity}
        />
      </Suspense>
    </Canvas>
  );
};
