import { Suspense, useState } from "react";
import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Environment, Center } from "@react-three/drei";
import * as THREE from "three/webgpu";
import { GelatinousCube } from "./GelatinousCube";
import { setupGlassInspector } from "./setupGlassInspector";
import { inspectorSettings } from "./inspectorSettings";
import { glassSettings } from "./glassSettings";
import SceneLighting from "./SceneLighting";

const HDR_URL = "/hdri/dancing_hall_1k.hdr";

function FlatSceneBackground() {
  const { scene } = useThree();

  useFrame(() => {
    if (glassSettings.backgroundMode !== "flat") return;

    if (!(scene.background instanceof THREE.Color)) {
      scene.background = new THREE.Color(glassSettings.bg);
    } else {
      scene.background.set(glassSettings.bg);
    }
  });

  return null;
}

function SceneEnvironment() {
  const [env, setEnv] = useState(() => ({
    backgroundMode: glassSettings.backgroundMode,
    backgroundBlurriness: glassSettings.backgroundBlurriness,
    backgroundIntensity: glassSettings.backgroundIntensity,
    environmentIntensity: glassSettings.environmentIntensity,
  }));

  useFrame(() => {
    const next = {
      backgroundMode: glassSettings.backgroundMode,
      backgroundBlurriness: glassSettings.backgroundBlurriness,
      backgroundIntensity: glassSettings.backgroundIntensity,
      environmentIntensity: glassSettings.environmentIntensity,
    };

    setEnv((prev) => {
      if (
        prev.backgroundMode === next.backgroundMode &&
        prev.backgroundBlurriness === next.backgroundBlurriness &&
        prev.backgroundIntensity === next.backgroundIntensity &&
        prev.environmentIntensity === next.environmentIntensity
      ) {
        return prev;
      }
      return next;
    });
  });

  const isHdri = env.backgroundMode === "hdri";

  return (
    <>
      <FlatSceneBackground />
      <Environment
        key={env.backgroundMode}
        background={isHdri}
        files={HDR_URL}
        backgroundBlurriness={env.backgroundBlurriness}
        backgroundIntensity={env.backgroundIntensity}
        environmentIntensity={env.environmentIntensity}
      />
    </>
  );
}

export const App = () => (
  <Canvas
    shadows
    dpr={[1, 1.5]}
    camera={{ position: [15, 0, 15], fov: 25 }}
    gl={async (props) => {
      extend(THREE);
      const renderer = new THREE.WebGPURenderer(props);
      renderer.toneMapping = THREE.LinearToneMapping;
      renderer.toneMappingExposure = 0.8;
      renderer.alpha = true;

      if (import.meta.env.DEV) {
        const { Inspector } =
          await import("three/addons/inspector/Inspector.js");
        renderer.inspector = new Inspector();
      }

      await renderer.init();

      if (import.meta.env.DEV) {
        globalThis.__inspector = renderer.inspector;
        setupGlassInspector(renderer.inspector);
        inspectorSettings.attach(renderer.inspector);
      }

      return renderer;
    }}
  >
    <OrbitControls
      makeDefault
      minPolarAngle={0}
      maxPolarAngle={Math.PI / 2}
      autoRotate
      autoRotateSpeed={0.05}
    />
    <Suspense fallback={null}>
      <ambientLight intensity={Math.PI} />
      <SceneLighting />
      <group position={[0, -2.5, 0]}>
        <Center top>
          <GelatinousCube />
        </Center>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial transparent opacity={0.35} />
        </mesh>
      </group>
      <SceneEnvironment />
    </Suspense>
  </Canvas>
);
