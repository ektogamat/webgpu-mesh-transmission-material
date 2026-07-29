export default function SceneLighting() {
  return (
    <directionalLight
      shadow-mapSize={1024}
      shadow-bias={-0.001}
      shadow-normalBias={0.03}
      castShadow
      position={[2.5, 8, -2.5]}
      intensity={Math.PI}
    />
  );
}
