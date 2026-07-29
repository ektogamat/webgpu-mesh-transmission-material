import { Suspense } from "react";
import { Canvas, extend } from "@react-three/fiber";
import { OrbitControls, Environment, Center } from "@react-three/drei";
import * as THREE from "three/webgpu";
import { GelatinousCube } from "./GelatinousCube";
import { setupGlassInspector } from "./setupGlassInspector";
import { inspectorSettings } from "./inspectorSettings";
import TransmissionBackdropPass from "./TransmissionBackdropPass";
import SceneLighting from "./SceneLighting";

const HDR_URL = "/hdri/dancing_hall_1k.hdr";

export const App = () => (
  <Canvas
    shadows
    dpr={1.5}
    camera={{ position: [15, 0, 15], fov: 25 }}
    gl={async (props) => {
      extend(THREE);
      const renderer = new THREE.WebGPURenderer(props);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      renderer.alpha = false;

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
      {/* <color attach="background" args={["#B3C8B1"]} /> */}
      <TransmissionBackdropPass />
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
      <Environment
        background
        files={HDR_URL}
        backgroundBlurriness={1}
        backgroundIntensity={1}
        environmentIntensity={1}
      />
    </Suspense>
  </Canvas>
);
