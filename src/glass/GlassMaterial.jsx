import { useEffect, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three/webgpu";
import { uniform } from "three/tsl";
import {
  glassSettings,
  applyGlassSettings,
  subscribeGlassSettings,
} from "./glassSettings";
import {
  captureTransmissionBackdrop,
  getTransmissionBackdropTextureNode,
  registerTransmissionGlassMaterial,
  unregisterTransmissionGlassMaterial,
} from "./transmissionBackdrop";
import { buildTransmissionBackdropNode } from "./transmissionNodes";
import TransmissionPhysicalLightingModel from "./TransmissionPhysicalLightingModel";

class GlassPhysicalNodeMaterial extends THREE.MeshPhysicalNodeMaterial {
  constructor(parameters) {
    super(parameters);
    this.transmissionBackdropNode = null;
    this.isTransmissionGlassMaterial = true;
  }

  setupLightingModel() {
    return new TransmissionPhysicalLightingModel(
      this.useClearcoat,
      this.useSheen,
      this.useIridescence,
      this.useAnisotropy,
      this.useTransmission,
      this.transmissionBackdropNode,
    );
  }
}

export function useGlassMaterial(materialName = "Glass") {
  const { scene, camera, gl } = useThree();
  const [compiledSamples, setCompiledSamples] = useState(glassSettings.samples);
  const [compiledSpectral, setCompiledSpectral] = useState(
    glassSettings.spectralDispersion,
  );

  const { material, uniforms } = useMemo(() => {
    const uTime = uniform(0);
    const uTransmission = uniform(glassSettings.transmission);

    const transmissionUniforms = {
      ior: uniform(glassSettings.ior),
      thickness: uniform(glassSettings.thickness),
      backsideThickness: uniform(glassSettings.backsideThickness),
      samples: uniform(glassSettings.samples),
      anisotropicBlur: uniform(glassSettings.anisotropicBlur),
      distortion: uniform(glassSettings.distortion),
      distortionScale: uniform(glassSettings.distortionScale),
      temporalDistortion: uniform(glassSettings.temporalDistortion),
      attenuationDistance: uniform(glassSettings.attenuationDistance),
      attenuationColor: uniform(new THREE.Color(glassSettings.attenuationColor)),
      time: uTime,
    };

    const nextMaterial = new GlassPhysicalNodeMaterial({
      name: materialName,
      color: new THREE.Color(glassSettings.color),
      roughness: glassSettings.roughness,
      metalness: glassSettings.metalness,
      ior: glassSettings.ior,
      thickness: glassSettings.thickness,
      transmission: 0,
      dispersion: glassSettings.dispersion,
      attenuationDistance: glassSettings.attenuationDistance,
      attenuationColor: new THREE.Color(glassSettings.attenuationColor),
      envMapIntensity: glassSettings.envMapIntensity,
      specularIntensity: glassSettings.specularIntensity,
      specularColor: new THREE.Color(glassSettings.specularColor),
      clearcoat: glassSettings.clearcoat,
      clearcoatRoughness: glassSettings.clearcoatRoughness,
      iridescence: glassSettings.iridescence,
      iridescenceIOR: glassSettings.iridescenceIOR,
      iridescenceThicknessRange: [
        glassSettings.iridescenceThicknessMin,
        glassSettings.iridescenceThicknessMax,
      ],
      sheen: glassSettings.sheen,
      sheenRoughness: glassSettings.sheenRoughness,
      sheenColor: new THREE.Color(glassSettings.sheenColor),
      anisotropy: glassSettings.anisotropy,
      anisotropyRotation: glassSettings.anisotropyRotation,
      side: THREE.FrontSide,
      forceSinglePass: glassSettings.forceSinglePass,
    });

    nextMaterial.transmissionUniforms = transmissionUniforms;
    nextMaterial.transmissionNode = uTransmission;
    nextMaterial.thicknessNode = transmissionUniforms.thickness;
    nextMaterial.iorNode = transmissionUniforms.ior;
    nextMaterial.attenuationDistanceNode =
      transmissionUniforms.attenuationDistance;
    nextMaterial.attenuationColorNode = transmissionUniforms.attenuationColor;

    const backdropTextureNode = getTransmissionBackdropTextureNode(gl);
    nextMaterial.transmissionBackdropNode = buildTransmissionBackdropNode(
      backdropTextureNode,
      transmissionUniforms,
      compiledSamples,
      { spectral: compiledSpectral },
    );

    registerTransmissionGlassMaterial(nextMaterial, scene, camera, gl);

    return {
      material: nextMaterial,
      uniforms: {
        uTime,
        transmission: uTransmission,
        transmissionParams: transmissionUniforms,
      },
    };
  }, [materialName, scene, camera, gl, compiledSamples, compiledSpectral]);

  useEffect(() => {
    return () => {
      unregisterTransmissionGlassMaterial(material, gl);
    };
  }, [material, gl]);

  useEffect(() => {
    applyGlassSettings(material, uniforms);
    return subscribeGlassSettings(() => {
      applyGlassSettings(material, uniforms);
    });
  }, [material, uniforms]);

  useFrame((state) => {
    captureTransmissionBackdrop(gl, scene, camera, state.clock.elapsedTime);
  }, -1);

  useFrame((state, dt) => {
    uniforms.uTime.value += dt;

    if (glassSettings.samples !== compiledSamples) {
      setCompiledSamples(glassSettings.samples);
    }

    if (glassSettings.spectralDispersion !== compiledSpectral) {
      setCompiledSpectral(glassSettings.spectralDispersion);
    }
  });

  return material;
}

export default function GlassMaterial({ materialName = "Glass" } = {}) {
  const material = useGlassMaterial(materialName);
  return <primitive object={material} attach="material" />;
}
