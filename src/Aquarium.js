/*
Adapted from: https://github.com/pmndrs/examples/tree/main/demos/aquarium
Turtle author: DigitalLife3D (https://sketchfab.com/DigitalLife3D)
License: CC-BY-NC-4.0 (http://creativecommons.org/licenses/by-nc/4.0/)
Source: https://sketchfab.com/3d-models/model-52a-kemps-ridley-sea-turtle-no-id-7aba937dfbce480fb3aca47be3a9740b
Title: Model 52A - Kemps Ridley Sea Turtle (no ID)
*/

import { useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Float,
  Instance,
  Instances,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import GlassMaterial from "./GlassMaterial/GlassMaterial";
import * as THREE from "three/webgpu";

const SHAPES_URL = "/aquarium-shapes-transformed.glb";
const TURTLE_URL = "/aquarium-turtle-transformed.glb";

// Container proportions come from the GLB node scale (0.605, 0.8, 1); the
// multiplier only sets the overall size, so the baked bevel scales with it.
const CONTAINER_SIZE = 7;
const CONTAINER_SCALE = [0.9 * CONTAINER_SIZE, 0.8 * CONTAINER_SIZE, CONTAINER_SIZE];

const SPHERES = [
  [0.6, "orange", 0.05, [-2.8, -1.2, -1]],
  [0.5, "hotpink", 0.1, [-1.8, 2, -2]],
  [0.75, "aquamarine", 0.2, [2.6, -2.2, 2]],
  [0.65, "lightblue", 0.3, [-2.4, -1.8, -3]],
  [0.8, "pink", 0.3, [-1.2, 1.8, -4]],
  [0.55, "skyblue", 0.3, [2.4, 1.4, -3]],
];

function FloatingSphere({ position, scale, speed, color }) {
  return (
    <Float rotationIntensity={8} floatIntensity={2} speed={speed}>
      <Instance position={position} scale={scale} color={color} />
    </Float>
  );
}

function Turtle(props) {
  const { scene, animations } = useGLTF(TURTLE_URL);
  const { actions, mixer } = useAnimations(animations, scene);

  // The turtle stays visible during the backdrop capture, so its shadow is the
  // one that reads through the glass.
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) child.castShadow = true;
    });
  }, [scene]);

  useEffect(() => {
    const swim = actions["Swim Cycle"];
    mixer.timeScale = 0.5;
    swim?.reset().play();

    return () => {
      swim?.stop();
    };
  }, [actions, mixer]);

  useFrame((state) => {
    scene.rotation.z = Math.sin(state.clock.elapsedTime / 4) / 2;
  });

  return <primitive object={scene} {...props} />;
}

export function Aquarium(props) {
  const { nodes } = useGLTF(SHAPES_URL);

  return (
    <group {...props} dispose={null}>
      <mesh receiveShadow  scale={CONTAINER_SCALE} geometry={nodes.Cube.geometry}>
        <GlassMaterial materialName="Aquarium-Glass" />
      </mesh>

      <mesh
        castShadow
        renderOrder={-100}
        scale={[0.85 * CONTAINER_SIZE, 0.75 * CONTAINER_SIZE, CONTAINER_SIZE * 0.95]} 
        geometry={nodes.Cube.geometry}
      >
        <meshPhysicalMaterial
          color={'#E4F1F1'}
          metalness={0.6}
          roughness={0.3}
          side={THREE.BackSide}
        />
        </mesh>

      <Float rotationIntensity={2} floatIntensity={10} speed={2}>
        <Turtle
          position={[0, -0.5, -1]}
          rotation={[0, Math.PI, 0]}
          scale={27}
        />
      </Float>

      <Instances renderOrder={-1000}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial depthTest={false} />
        {SPHERES.map(([scale, color, speed, position], index) => (
          <FloatingSphere
            key={`${color}-${index}`}
            scale={scale}
            color={color}
            speed={speed}
            position={position}
          />
        ))}
      </Instances>
    </group>
  );
}

useGLTF.preload(SHAPES_URL);
useGLTF.preload(TURTLE_URL);
