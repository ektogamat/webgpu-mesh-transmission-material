import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three/webgpu";
import { uniform } from "three/tsl";
import { glassSettings, applyGlassSettings } from "../glassSettings";
import {
  getTransmissionBackdropTextureNode,
  ensureTransmissionBackdrop,
} from "../transmissionBackdrop";
import { buildTransmissionBackdropNode } from "./transmissionNodes";
import TransmissionPhysicalLightingModel from "./TransmissionPhysicalLightingModel";

class GlassPhysicalNodeMaterial extends THREE.MeshPhysicalNodeMaterial {
  constructor(parameters) {
    super(parameters);
    this.transmissionBackdropNode = null;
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

export default function GlassMaterial({ materialName = "Glass" } = {}) {
  const { scene, camera, gl } = useThree();

  const { material, uniforms } = useMemo(() => {
    ensureTransmissionBackdrop(scene, camera, gl);

    const uTime = uniform(0);
    const uTransmission = uniform(glassSettings.transmission);

    const transmissionUniforms = {
      ior: uniform(glassSettings.ior),
      thickness: uniform(glassSettings.thickness),
      backsideThickness: uniform(glassSettings.backsideThickness),
      samples: uniform(glassSettings.samples),
      chromaticAberration: uniform(glassSettings.chromaticAberration),
      anisotropicBlur: uniform(glassSettings.anisotropicBlur),
      distortion: uniform(glassSettings.distortion),
      distortionScale: uniform(glassSettings.distortionScale),
      temporalDistortion: uniform(glassSettings.temporalDistortion),
      attenuationDistance: uniform(glassSettings.attenuationDistance),
      attenuationColor: uniform(new THREE.Color(glassSettings.attenuationColor)),
      time: uTime,
    };

    const material = new GlassPhysicalNodeMaterial({
      name: materialName,
      color: new THREE.Color(glassSettings.color),
      roughness: glassSettings.roughness,
      metalness: glassSettings.metalness,
      ior: glassSettings.ior,
      thickness: glassSettings.thickness,
      transmission: 0,
      dispersion: 0,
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
      side: glassSettings.backside ? THREE.DoubleSide : THREE.FrontSide,
    });

    material.transmissionNode = uTransmission;
    material.thicknessNode = transmissionUniforms.thickness;
    material.iorNode = transmissionUniforms.ior;
    material.attenuationDistanceNode =
      transmissionUniforms.attenuationDistance;
    material.attenuationColorNode = transmissionUniforms.attenuationColor;

    const backdropTextureNode = getTransmissionBackdropTextureNode();
    material.transmissionBackdropNode = buildTransmissionBackdropNode(
      backdropTextureNode,
      transmissionUniforms,
    );

    const uniforms = {
      uTime,
      transmission: uTransmission,
      transmissionParams: transmissionUniforms,
    };

    return { material, uniforms };
  }, [materialName, scene, camera, gl]);

  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    applyGlassSettings(material, uniforms);
  });

  return <primitive object={material} attach="material" />;
}
