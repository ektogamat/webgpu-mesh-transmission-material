// Tweaked live in dev via the WebGPU Glass Config panel, or `__glassSettings` in the console.
import * as THREE from "three/webgpu";

const defaults = {
  color: '#c9ffa1',
  bg: '#839681',
  dispersion: 6.5,
  ior: 1.25,
  thickness: 3.5,
  backside: true,
  backsideThickness: 1.5,
  transmission: 1,
  samples: 8,
  anisotropicBlur: 0.47,
  backdropResolutionScale: 0.75,
  backsideResolutionScale: 0.5,
  forceSinglePass: false,
  distortion: 0,
  distortionScale: 0.3,
  temporalDistortion: 0.2,
  attenuationDistance: 0.5,
  attenuationColor: '#ffffff',
  envMapIntensity: 0.85,
  fresnelIntensity: 0.12,
  fresnelColor: '#f2f7ff',

  roughness: 0.0,
  metalness: 0,
  specularIntensity: 1,
  specularColor: '#ffffff',
  anisotropyRotation: 0,

  clearcoat: 0.2,
  clearcoatRoughness: 0.0,

  anisotropy: 0.1,

  iridescence: 0.45,
  iridescenceIOR: 1.14,
  iridescenceThicknessMin: 0,
  iridescenceThicknessMax: 1000,

  sheen: 0,
  sheenRoughness: 0.29,
  sheenColor: '#ffffff',
  spectralDispersion: false,
}

export const glassDefaults = Object.freeze({ ...defaults })

export const glassSettings = { ...defaults }

const subscribers = new Set()
let version = 0

export function getGlassSettingsVersion() {
  return version
}

export function subscribeGlassSettings(callback) {
  subscribers.add(callback)
  return () => subscribers.delete(callback)
}

export function notifyGlassSettings() {
  version += 1
  subscribers.forEach((cb) => cb())
}

export function setGlassSetting(key, value) {
  glassSettings[key] = value
  notifyGlassSettings()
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
  params.samples.value = s.samples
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
  material.side = THREE.FrontSide
  material.forceSinglePass = s.forceSinglePass
}

if (import.meta.env.DEV) {
  globalThis.__glassSettings = glassSettings
}
