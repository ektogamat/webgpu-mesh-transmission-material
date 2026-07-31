/*
Source: https://github.com/mrdoob/three.js/blob/master/examples/models/gltf/ShaderBall2.glb
Decoded out of KHR_draco_mesh_compression with @gltf-transform/cli.
Single mesh with three primitives. Only `white` (the outer shell) is rendered;
the opaque `black` interior and `logo` primitives are intentionally omitted.
*/

import { useGLTF } from "@react-three/drei";
import GlassMaterial from "./GlassMaterial/GlassMaterial";

const MODEL_URL = "/shaderball.glb";

export function ShaderBall(props) {
  const { nodes, materials } = useGLTF("/shaderball.glb");

  return (
    <mesh {...props} geometry={nodes.ball.geometry} castShadow dispose={null}>
      <GlassMaterial materialName="ShaderBall-Glass" />
    </mesh>
  );
}

useGLTF.preload(MODEL_URL);
