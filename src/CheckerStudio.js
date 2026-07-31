import { useEffect, useMemo } from "react";
import * as THREE from "three/webgpu";

// WebGPURenderer clamps to the device limit, so a fixed request is safe here.
const CHECKER_ANISOTROPY = 16;
const CHECKER_TEXTURE_SIZE = 512;
// Three surfaces meet at floorY: the model's flat base, the shadow catcher and
// this floor. WebGPURenderer has no polygon offset, so they are separated by
// hand. The floor goes lowest, since the shadow catcher must draw on top of it.
const FLOOR_DEPTH_OFFSET = -0.01;

// Two by two cells, so `repeat` maps directly to the checker pair count.
function createCheckerTexture(darkColor, lightColor, repeatX, repeatY) {
  const canvas = document.createElement("canvas");
  canvas.width = CHECKER_TEXTURE_SIZE;
  canvas.height = CHECKER_TEXTURE_SIZE;

  const ctx = canvas.getContext("2d");
  const cell = CHECKER_TEXTURE_SIZE / 2;

  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? darkColor : lightColor;
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = CHECKER_ANISOTROPY;
  texture.repeat.set(repeatX, repeatY);
  texture.needsUpdate = true;
  return texture;
}

export default function CheckerStudio({
  radius = 10,
  floorY = 0,
  floorRepeat = 10,
  domeRepeat = [32, 8],
  dark = "#141414",
  light = "#242424",
}) {
  const [domeRepeatX, domeRepeatY] = domeRepeat;

  const { floorMaterial, domeMaterial } = useMemo(
    () => ({
      floorMaterial: new THREE.MeshBasicMaterial({
        map: createCheckerTexture(dark, light, floorRepeat, floorRepeat),
      }),
      domeMaterial: new THREE.MeshBasicMaterial({
        map: createCheckerTexture(dark, light, domeRepeatX, domeRepeatY),
        side: THREE.BackSide,
      }),
    }),
    [dark, light, floorRepeat, domeRepeatX, domeRepeatY],
  );

  useEffect(() => {
    return () => {
      for (const material of [floorMaterial, domeMaterial]) {
        material.map?.dispose();
        material.dispose();
      }
    };
  }, [floorMaterial, domeMaterial]);

  return (
    <group position={[0, floorY, 0]}>
      <mesh material={domeMaterial}>
        <sphereGeometry
          args={[radius, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]}
        />
      </mesh>
      <mesh
        material={floorMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, FLOOR_DEPTH_OFFSET, 0]}
      >
        <circleGeometry args={[radius, 64]} />
      </mesh>
    </group>
  );
}
