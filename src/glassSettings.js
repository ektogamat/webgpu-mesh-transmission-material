// Tweaked live in dev via Inspector → Parameters → Glass, or `__glassSettings` in the console.
import * as THREE from "three/webgpu";

export const glassSettings = {
  color: '#c9ffa1',
  bg: '#839681',
  dispersion: 7.5,
  ior: 1.25,
  thickness: 3.5,
  backside: true,
  backsideThickness: 1.5,
  transmission: 1,
  anisotropicBlur: 0.47,
  blurAnglePower: 1.5,
  blurDepthFalloff: 0.003,
  dispersionBlur: 0.65,
  distortion: 0,
  distortionScale: 0.3,
  temporalDistortion: 0.5,
  attenuationDistance: 0.5,
  attenuationColor: '#ffffff',
  envMapIntensity: 1.0,
  fresnelIntensity: 0.2,
  fresnelColor: '#f2f7ff',

  roughness: 0.0,
  metalness: 0.1,
  specularIntensity: 1,
  specularColor: '#ffffff',
  anisotropyRotation: 0,

  clearcoat: 1,
  clearcoatRoughness: 0.0,

  anisotropy: 0.1,

  iridescence: 0,
  iridescenceIOR: 1.36,
  iridescenceThicknessMin: 0,
  iridescenceThicknessMax: 1000,

  sheen: 0,
  sheenRoughness: 0.29,
  sheenColor: '#ffffff',
}

Object.defineProperty(glassSettings, 'internalBlur', {
  get() {
    return glassSettings.anisotropicBlur
  },
  set(value) {
    glassSettings.anisotropicBlur = value
  },
  enumerable: true,
  configurable: true,
})

export function applyGlassSettings(material, uniforms) {
  const s = glassSettings
  const params = uniforms.transmissionParams

  uniforms.transmission.value = s.transmission
  params.anisotropicBlur.value = s.anisotropicBlur
  params.blurAnglePower.value = s.blurAnglePower
  params.blurDepthFalloff.value = s.blurDepthFalloff
  params.dispersionBlur.value = s.dispersionBlur
  params.distortion.value = s.distortion
  params.distortionScale.value = s.distortionScale
  params.temporalDistortion.value = s.temporalDistortion
  params.attenuationDistance.value = s.attenuationDistance
  params.attenuationColor.value.set(s.attenuationColor)
  params.ior.value = s.ior
  params.thickness.value = s.thickness
  params.backsideThickness.value = s.backsideThickness

  material.color.set(s.color)
  material.ior = s.ior
  material.thickness = s.thickness
  material.dispersion = s.dispersion
  material.attenuationDistance = s.attenuationDistance
  material.attenuationColor.set(s.attenuationColor)
  material.envMapIntensity = s.envMapIntensity
  material.roughness = s.roughness
  material.metalness = s.metalness
  material.specularIntensity = s.specularIntensity
  material.specularColor.set(s.specularColor)
  material.clearcoat = s.clearcoat
  material.clearcoatRoughness = s.clearcoatRoughness
  material.iridescence = s.iridescence
  material.iridescenceIOR = s.iridescenceIOR
  material.iridescenceThicknessRange = [
    s.iridescenceThicknessMin,
    s.iridescenceThicknessMax,
  ]
  material.sheen = s.sheen
  material.sheenRoughness = s.sheenRoughness
  material.sheenColor.set(s.sheenColor)
  material.anisotropy = s.anisotropy
  material.anisotropyRotation = s.anisotropyRotation
  material.side = s.backside ? THREE.DoubleSide : THREE.FrontSide
}

if (import.meta.env.DEV) {
  globalThis.__glassSettings = glassSettings
}
