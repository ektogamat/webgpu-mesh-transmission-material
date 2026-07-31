/*
Adapted from: https://github.com/pmndrs/examples/tree/main/demos/aquarium
Turtle author: DigitalLife3D (https://sketchfab.com/DigitalLife3D)
License: CC-BY-NC-4.0 (http://creativecommons.org/licenses/by-nc/4.0/)
Source: https://sketchfab.com/3d-models/model-52a-kemps-ridley-sea-turtle-no-id-7aba937dfbce480fb3aca47be3a9740b
Title: Model 52A - Kemps Ridley Sea Turtle (no ID)
*/

import { useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, useAnimations, useGLTF } from "@react-three/drei";
import GlassMaterial from "../../glass/GlassMaterial";
import TransmissionBubbles from "../../bubbles/TransmissionBubbles";
import * as THREE from "three/webgpu";

const SHAPES_URL = "/aquarium-shapes-transformed.glb";
const TURTLE_URL = "/aquarium-turtle-transformed.glb";

// Container proportions come from the GLB node scale (0.605, 0.8, 1); the
// multiplier only sets the overall size, so the baked bevel scales with it.
const CONTAINER_SIZE = 7;
const CONTAINER_SCALE = [0.9 * CONTAINER_SIZE, 0.8 * CONTAINER_SIZE, CONTAINER_SIZE];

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
          color="#E4F1F1"
          metalness={0.1}
          roughness={0.6}
          side={THREE.BackSide}
        />
        </mesh>

      <Float rotationIntensity={0.8} floatIntensity={3} speed={1}>
        <Turtle
          position={[0, -0.5, -1]}
          rotation={[0, Math.PI, 0]}
          scale={27}
        />
      </Float>

      <TransmissionBubbles sceneKey="aquarium" />
    </group>
  );
}

useGLTF.preload(SHAPES_URL);
useGLTF.preload(TURTLE_URL);
