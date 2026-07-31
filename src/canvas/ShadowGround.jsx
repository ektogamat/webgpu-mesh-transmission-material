// Models sit with their base exactly on ground.y, which leaves the catcher
// coplanar with any flat underside. WebGPURenderer offers no polygon offset, so
// the catcher is nudged under the contact plane instead.
const SHADOW_PLANE_OFFSET = -0.005;

export default function ShadowGround({ ground }) {
  return (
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
  );
}
