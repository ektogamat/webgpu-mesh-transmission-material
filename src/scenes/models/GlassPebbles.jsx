import { useEffect, useMemo } from "react";
import * as THREE from "three/webgpu";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGlassMaterial } from "../../glass/GlassMaterial";

// Natural cluster of river-worn glass pebbles resting on the floor (y = 0).
// Positions and radii are chosen to avoid overlap while creating an organic
// composition of hero, companion, and accent stones.
const PEBBLE_SPECS = [
  {
    position: [-0.35, 0, -0.1],
    radii: [0.66, 0.33, 0.48],
    rotationY: 0.35,
    seed: 1.1,
    flatness: 0.24,
  },
  {
    position: [0.92, 0, 0.48],
    radii: [0.54, 0.27, 0.42],
    rotationY: -0.58,
    seed: 2.7,
    flatness: 0.22,
  },
  {
    position: [0.72, 0, -0.92],
    radii: [0.5, 0.28, 0.38],
    rotationY: 1.15,
    seed: 4.3,
    flatness: 0.2,
  },
  {
    position: [-0.98, 0, 0.96],
    radii: [0.44, 0.23, 0.34],
    rotationY: -1.05,
    seed: 6.1,
    flatness: 0.25,
  },
  {
    position: [-1.45, 0, -0.82],
    radii: [0.46, 0.25, 0.36],
    rotationY: 0.82,
    seed: 7.9,
    flatness: 0.22,
  },
  {
    position: [0.02, 0, 0.98],
    radii: [0.34, 0.19, 0.26],
    rotationY: 2.1,
    seed: 9.4,
    flatness: 0.2,
  },
  {
    position: [1.72, 0, -0.25],
    radii: [0.38, 0.2, 0.29],
    rotationY: -0.25,
    seed: 11.2,
    flatness: 0.23,
  },
  {
    position: [-1.68, 0, 0.22],
    radii: [0.32, 0.17, 0.25],
    rotationY: 1.65,
    seed: 13.5,
    flatness: 0.21,
  },
  {
    position: [-0.32, 0, -1.28],
    radii: [0.34, 0.19, 0.27],
    rotationY: -1.85,
    seed: 15.8,
    flatness: 0.22,
  },
  {
    position: [0.56, 0, 1.38],
    radii: [0.22, 0.13, 0.18],
    rotationY: 0.65,
    seed: 18.1,
    flatness: 0.18,
  },
  {
    position: [-1.02, 0, -1.55],
    radii: [0.24, 0.14, 0.19],
    rotationY: -0.9,
    seed: 20.6,
    flatness: 0.19,
  },
];

// Smoothly sculpts a pole-free icosphere into a river-worn pebble with a gently
// flattened underside so it rests naturally on y = 0.
function createPebbleGeometry({ radii, seed, flatness }) {
  const raw = new THREE.IcosahedronGeometry(1, 5);
  // IcosahedronGeometry is non-indexed and has UV seams; strip normal/uv before
  // welding so every shared vertex merges and computeVertexNormals() is silky smooth.
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const geometry = mergeVertices(raw, 1e-4);
  raw.dispose();

  const pos = geometry.attributes.position;
  const [rx, ry, rz] = radii;

  const p1 = seed * 1.37;
  const p2 = seed * 2.19;
  const p3 = seed * 3.07;

  let minY = Infinity;

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    // Smooth low-frequency harmonics give organic, asymmetric river-stone curves
    // without sharp creases that would distort glass refraction.
    const lobe1 = Math.sin(ux * 1.8 + p1) * Math.cos(uz * 1.6 + p2) * 0.075;
    const lobe2 = Math.sin(uy * 2.1 + p2) * Math.cos(ux * 1.9 - p3) * 0.05;
    const lobe3 = Math.cos(uz * 2.4 - p1) * Math.sin(ux * 1.3 + uy * 1.5) * 0.035;
    const radialScale = 1 + lobe1 + lobe2 + lobe3;

    // Slight egg-like taper along X so each pebble has a wider and narrower end.
    const taper = 1 + ux * 0.08 * Math.sin(p3);

    let x = ux * rx * radialScale;
    let z = uz * rz * radialScale * taper;
    let y = uy * ry * radialScale;

    // Gently compress the underside so the pebble has a natural resting belly
    // while keeping continuous normals for smooth glass refraction.
    if (uy < 0) {
      const bottomFactor = 1 - flatness * (-uy) ** 1.4;
      y *= bottomFactor;
    }

    pos.setXYZ(i, x, y, z);
    if (y < minY) minY = y;
  }

  // Shift geometry so the lowest point rests cleanly on y = 0.
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, pos.getY(i) - minY);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function GlassPebbles(props) {
  const glassMaterial = useGlassMaterial("Pebbles-Glass");

  const geometries = useMemo(
    () => PEBBLE_SPECS.map((spec) => createPebbleGeometry(spec)),
    [],
  );

  useEffect(() => {
    return () => {
      for (const geometry of geometries) {
        geometry.dispose();
      }
    };
  }, [geometries]);

  return (
    <group {...props}>
      {PEBBLE_SPECS.map((spec, index) => (
        <mesh
          key={spec.seed}
          geometry={geometries[index]}
          material={glassMaterial}
          position={spec.position}
          rotation={[0, spec.rotationY, 0]}
          castShadow
        />
      ))}
    </group>
  );
}
