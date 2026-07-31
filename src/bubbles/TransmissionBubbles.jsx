import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three/webgpu";
import {
  uniform,
  uniformArray,
  hash,
  instanceIndex,
  positionGeometry,
  normalView,
  positionViewDirection,
  varyingProperty,
  vec3,
  float,
  mix,
  fract,
  sin,
  cos,
  smoothstep,
  Fn,
  time,
  transformNormalToView,
} from "three/tsl";
import {
  bubbleSettings,
  subscribeBubbleSettings,
} from "./bubbleSettings";
import { TRANSMISSION_BACKDROP_LAYER } from "../glass/transmissionBackdrop";

const lightDirScratch = new THREE.Vector3();

function normalizeLightDir([x, y, z]) {
  return lightDirScratch.set(x, y, z).normalize().clone();
}

function createBubbleGeometry(count) {
  const sphere = new THREE.SphereGeometry(1, 12, 8);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.copy(sphere);
  geometry.instanceCount = count;
  sphere.dispose();
  return geometry;
}

function createBubbleMaterial(uniforms, emitterCount) {
  const {
    uSizeMin,
    uSizeMax,
    uSpeedMin,
    uSpeedMax,
    uSpreadMin,
    uSpreadMax,
    uWobble,
    uBottomY,
    uTopY,
    uRimPower,
    uRimAlpha,
    uBaseAlpha,
    uSpecIntensity,
    uLightDirWorld,
    emitterPositions,
  } = uniforms;

  const vFade = varyingProperty("float", "vBubbleFade");

  const positionNode = Fn(() => {
    const seed = (offset) => hash(instanceIndex.add(offset));

    const emitterIdx = instanceIndex.mod(float(emitterCount));
    const emitter = emitterPositions.element(emitterIdx);

    const radius = mix(uSizeMin, uSizeMax, seed(0));
    const speed = mix(uSpeedMin, uSpeedMax, seed(1));
    const travel = fract(time.mul(speed).add(seed(2)));
    const y = mix(uBottomY, uTopY, travel);
    const spread = mix(uSpreadMin, uSpreadMax, travel);

    const wobbleX = sin(time.mul(1.7).add(seed(3).mul(20))).mul(
      spread.mul(uWobble),
    );
    const wobbleZ = cos(time.mul(1.3).add(seed(4).mul(17))).mul(
      spread.mul(uWobble),
    );

    const scale = radius.mul(mix(float(0.55), float(1), travel));

    vFade.assign(
      smoothstep(0, 0.05, travel).mul(smoothstep(1, 0.92, travel)),
    );

    return positionGeometry
      .mul(scale)
      .add(vec3(emitter.x.add(wobbleX), y, emitter.z.add(wobbleZ)));
  })();

  const lightDirView = transformNormalToView(uLightDirWorld);
  const fresnel = normalView.dot(positionViewDirection).abs().oneMinus();
  const rim = fresnel.pow(uRimPower);
  const spec = normalView
    .dot(lightDirView)
    .clamp()
    .pow(32)
    .mul(uSpecIntensity);

  const material = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.FrontSide,
  });

  material.lights = false;
  material.positionNode = positionNode;
  material.colorNode = mix(vec3(0.88, 0.96, 1.0), vec3(1, 1, 1), rim);
  material.opacityNode = rim
    .mul(uRimAlpha)
    .add(uBaseAlpha)
    .add(spec)
    .mul(vFade)
    .clamp();

  return material;
}

function syncBubbleUniforms(uniforms) {
  const u = uniforms;
  if (!u) return;

  const s = bubbleSettings;
  u.uSizeMin.value = s.sizeMin;
  u.uSizeMax.value = s.sizeMax;
  u.uSpeedMin.value = s.speedMin;
  u.uSpeedMax.value = s.speedMax;
  u.uSpreadMin.value = s.spreadMin;
  u.uSpreadMax.value = s.spreadMax;
  u.uWobble.value = s.wobble;
  u.uBottomY.value = s.bottomY;
  u.uTopY.value = s.topY;
  u.uRimPower.value = s.rimPower;
  u.uRimAlpha.value = s.rimAlpha;
  u.uBaseAlpha.value = s.baseAlpha;
  u.uSpecIntensity.value = s.specIntensity;
  u.uLightDirWorld.value.copy(normalizeLightDir(s.lightDir));
}

export default function TransmissionBubbles({
  sceneKey,
  renderOrder = -1000,
  ...props
}) {
  const uniformsRef = useRef(null);

  const { geometry, material, uniforms } = useMemo(() => {
    const emitters = bubbleSettings.emitters;
    const uniformBag = {
      uSizeMin: uniform(bubbleSettings.sizeMin),
      uSizeMax: uniform(bubbleSettings.sizeMax),
      uSpeedMin: uniform(bubbleSettings.speedMin),
      uSpeedMax: uniform(bubbleSettings.speedMax),
      uSpreadMin: uniform(bubbleSettings.spreadMin),
      uSpreadMax: uniform(bubbleSettings.spreadMax),
      uWobble: uniform(bubbleSettings.wobble),
      uBottomY: uniform(bubbleSettings.bottomY),
      uTopY: uniform(bubbleSettings.topY),
      uRimPower: uniform(bubbleSettings.rimPower),
      uRimAlpha: uniform(bubbleSettings.rimAlpha),
      uBaseAlpha: uniform(bubbleSettings.baseAlpha),
      uSpecIntensity: uniform(bubbleSettings.specIntensity),
      uLightDirWorld: uniform(normalizeLightDir(bubbleSettings.lightDir)),
      emitterPositions: uniformArray(
        emitters.map(([x, z]) => new THREE.Vector3(x, 0, z)),
        "vec3",
      ),
    };

    return {
      geometry: createBubbleGeometry(bubbleSettings.count),
      material: createBubbleMaterial(uniformBag, emitters.length || 1),
      uniforms: uniformBag,
    };
  }, [sceneKey]);

  uniformsRef.current = uniforms;

  useEffect(() => {
    syncBubbleUniforms(uniformsRef.current);
    return subscribeBubbleSettings(() => {
      syncBubbleUniforms(uniformsRef.current);
    });
  }, [uniforms]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  if (bubbleSettings.count <= 0 || bubbleSettings.emitters.length === 0) {
    return null;
  }

  return (
    <mesh
      {...props}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      renderOrder={renderOrder}
      layers={TRANSMISSION_BACKDROP_LAYER}
    />
  );
}
