import { Suspense, useEffect, useMemo } from "react";
import { Canvas, extend, useThree, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Center } from "@react-three/drei";
import * as THREE from "three/webgpu";
import { GelatinousCube } from "./GelatinousCube";
import { Aquarium } from "./Aquarium";
import TransmissionBubbles from "./TransmissionBubbles";
import { inspectorSettings } from "./inspectorSettings";
import SceneLighting from "./SceneLighting";
import { enableInspector } from "./devSettings";
import { SCENE_PRESETS, DEFAULT_SCENE } from "./scenePresets";

const HDR_URL = "/hdri/dancing_hall_1k.hdr";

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

// Re-asserted every frame because <Environment> resets scene.background to the
// value it captured on mount, which would otherwise clear the preset color.
function SceneBackground({ color }) {
  const { scene } = useThree();
  const background = useMemo(() => new THREE.Color(color), [color]);

  useFrame(() => {
    if (scene.background !== background) {
      scene.background = background;
    }
  }, -2);

  return null;
}

export const App = ({ scene = DEFAULT_SCENE }) => {
  const preset = SCENE_PRESETS[scene];
  const { ground } = preset;

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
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
        minDistance={15}
        maxDistance={30}
        dampingFactor={0.1}
        maxPolarAngle={Math.PI / 2}
        autoRotate
        autoRotateSpeed={0.05}
      />
      <Suspense fallback={null}>
        {preset.solidBackground && (
          <SceneBackground color={preset.solidBackground} />
        )}
        <ambientLight intensity={preset.ambientIntensity} />
        <SceneLighting key={scene} sceneKey={scene} light={preset.light} />

        {scene === "aquarium" ? (
          <Aquarium position={[0, 0.25, 0]} />
        ) : (
          <group position={[0, ground.y, 0]}>
            <Center top>
              <GelatinousCube />
            </Center>
            <TransmissionBubbles sceneKey={scene} />
          </group>
        )}

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, ground.y, 0]}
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
          files={HDR_URL}
          background={!preset.solidBackground}
          backgroundBlurriness={preset.backgroundBlurriness}
          backgroundIntensity={1}
          environmentIntensity={1}
        />
      </Suspense>
    </Canvas>
  );
};
