/**
 * Glass panel controls schema - ranges mirror the former glass inspector setup
 */

export const GLASS_CONTROLS = {
  color: { label: 'Color' },
  ior: { min: 1, max: 2.5, step: 0.01, label: 'IOR' },
  thickness: { min: -2, max: 2, step: 0.01, label: 'Thickness' },
  dispersion: { min: 0, max: 20, step: 0.01, label: 'Dispersion' },
  transmission: { min: 0, max: 1, step: 0.01, label: 'Transmission' },
  anisotropicBlur: { min: 0, max: 1, step: 0.01, label: 'Anisotropic Blur' },
  attenuationDistance: { min: 0, max: 10, step: 0.01, label: 'Attenuation Distance' },
  attenuationColor: { label: 'Attenuation Color' },
  envMapIntensity: { min: 0, max: 5, step: 0.01, label: 'Environment Intensity' },
  // MeshPhysicalMaterial.reflectivity is an IOR alias; this controls specular strength.
  specularIntensity: { min: 0, max: 1, step: 0.01, label: 'Reflectivity' },

  roughness: { min: 0, max: 1, step: 0.01, label: 'Roughness' },
  metalness: { min: 0, max: 1, step: 0.01, label: 'Metalness' },
  clearcoat: { min: 0, max: 1, step: 0.01, label: 'Clearcoat' },
  clearcoatRoughness: { min: 0, max: 1, step: 0.01, label: 'Clearcoat Roughness' },

  distortion: { min: 0, max: 1, step: 0.01, label: 'Distortion' },
  distortionScale: { min: 0, max: 2, step: 0.01, label: 'Distortion Scale' },
  temporalDistortion: { min: 0, max: 1, step: 0.01, label: 'Temporal Distortion' },

  samples: { min: 1, max: 16, step: 1, label: 'Samples' },
  backside: { label: 'Backside' },
  backsideThickness: { min: 0, max: 10, step: 0.1, label: 'Backside Thickness' },
  backdropResolutionScale: { min: 0.25, max: 1, step: 0.05, label: 'Backdrop Resolution Scale' },
  backsideResolutionScale: { min: 0.25, max: 1, step: 0.05, label: 'Backside Resolution Scale' },
  forceSinglePass: { label: 'Force Single Pass' },
  spectralDispersion: { label: 'Spectral Dispersion' },
}
