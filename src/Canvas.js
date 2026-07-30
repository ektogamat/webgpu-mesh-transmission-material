import { Suspense } from "react";
import { Canvas, extend } from "@react-three/fiber";
import { OrbitControls, Environment, Center } from "@react-three/drei";
import * as THREE from "three/webgpu";
import { GelatinousCube } from "./GelatinousCube";
import { inspectorSettings } from "./inspectorSettings";
import SceneLighting from "./SceneLighting";
import { enableInspector } from "./devSettings";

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
