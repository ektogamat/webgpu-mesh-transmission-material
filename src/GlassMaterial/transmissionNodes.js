import {
  Fn,
  Loop,
  float,
  vec2,
  vec3,
  vec4,
  refract,
  normalize,
  length,
  clamp,
  log,
  log2,
  exp,
  mix,
  pow,
  max,
  select,
  div,
  rand,
  screenSize,
  textureBicubicLevel,
  cameraPosition,
  cameraViewMatrix,
  cameraProjectionMatrix,
  modelWorldMatrix,
  positionWorld,
  normalWorld,
  diffuseColor,
  specularColor,
  specularF90,
  metalness,
  roughness,
  triNoise3D,
  DFGLUT,
  frontFacing,
} from "three/tsl";

const MAX_TRANSMISSION_SAMPLES = 16;

const getVolumeTransmissionRay = Fn(
  ([n, v, thicknessVal, iorVal, modelMatrix]) => {
    const refractionVector = vec3(
      refract(v.negate(), normalize(n), div(1.0, iorVal)),
    );
    const modelScale = vec3(
      length(modelMatrix[0].xyz),
      length(modelMatrix[1].xyz),
      length(modelMatrix[2].xyz),
    );
    return normalize(refractionVector).mul(thicknessVal.mul(modelScale));
  },
).setLayout({
  name: "getVolumeTransmissionRay",
  type: "vec3",
  inputs: [
    { name: "n", type: "vec3" },
    { name: "v", type: "vec3" },
    { name: "thicknessVal", type: "float" },
    { name: "iorVal", type: "float" },
    { name: "modelMatrix", type: "mat4" },
  ],
});

const applyIorToRoughness = Fn(([roughnessVal, iorVal]) =>
  roughnessVal.mul(clamp(iorVal.mul(2.0).sub(2.0), 0.0, 1.0)),
).setLayout({
  name: "applyIorToRoughness",
  type: "float",
  inputs: [
    { name: "roughnessVal", type: "float" },
    { name: "iorVal", type: "float" },
  ],
});

const volumeAttenuation = Fn(
  ([transmissionDistance, attColor, attDistance]) => {
    const attenuationCoefficient = log(attColor).negate().div(attDistance);
    const transmittance = exp(
      attenuationCoefficient.negate().mul(transmissionDistance),
    );
    return select(attDistance.notEqual(0.0), transmittance, vec3(1.0));
  },
).setLayout({
  name: "volumeAttenuation",
  type: "vec3",
  inputs: [
    { name: "transmissionDistance", type: "float" },
    { name: "attColor", type: "vec3" },
    { name: "attDistance", type: "float" },
  ],
});

function createGetTransmissionSample(backdropTextureNode) {
  return Fn(([fragCoord, roughnessVal, iorVal]) => {
    const sharpSample = backdropTextureNode.sample(fragCoord);
    const roughnessLod = applyIorToRoughness(roughnessVal, iorVal);
    const lod = log2(screenSize.x).mul(roughnessLod);
    const blurredSample = textureBicubicLevel(sharpSample, lod);
    const raw = select(roughnessLod.greaterThan(0.001), blurredSample, sharpSample);

    // Backdrop RT is HDR (HalfFloat + env). Mixing raw values into lighting
    // blows out to white without the post pipeline absorbing the energy.
    const compressed = raw.rgb.div(raw.rgb.add(1.0));
    return vec4(compressed, raw.a);
  });
}

function createRefractSample(getTransmissionSample) {
  return Fn(
    ([
      n,
      v,
      roughnessVal,
      iorVal,
      thicknessVal,
      smearUV,
      position,
      modelMatrix,
      viewMatrix,
      projMatrix,
    ]) => {
      const transmissionRay = getVolumeTransmissionRay(
        n,
        v,
        thicknessVal,
        iorVal,
        modelMatrix,
      );
      const refractedRayExit = position.add(transmissionRay);
      const ndcPos = projMatrix.mul(
        viewMatrix.mul(vec4(refractedRayExit, 1.0)),
      );
      const refractionCoords = vec2(ndcPos.xy.div(ndcPos.w)).toVar();
      refractionCoords.addAssign(1.0);
      refractionCoords.divAssign(2.0);
      refractionCoords.assign(
        vec2(refractionCoords.x, refractionCoords.y.oneMinus()),
      );
      refractionCoords.addAssign(smearUV);

      // Roughness drives mip LOD blur on the backdrop (MTM / physical path)
      return getTransmissionSample(refractionCoords, roughnessVal, iorVal);
    },
  );
}

export function createMtmVolumeRefraction(backdropTextureNode, uniforms) {
  const getTransmissionSample =
    createGetTransmissionSample(backdropTextureNode);
  const refractSample = createRefractSample(getTransmissionSample);

  return Fn(() => {
    const n = normalWorld;
    const position = positionWorld;
    const v = cameraPosition.sub(positionWorld).normalize();
    const roughnessVal = roughness;
    const diffuse = diffuseColor;
    const specColor = mix(specularColor, diffuseColor.rgb, metalness);
    const specF90 = specularF90;
    const modelMatrix = modelWorldMatrix;
    const viewMatrix = cameraViewMatrix;
    const projMatrix = cameraProjectionMatrix;
    const iorVal = uniforms.ior;
    const thicknessVal = select(
      frontFacing,
      uniforms.thickness,
      uniforms.backsideThickness,
    );
    const attColor = uniforms.attenuationColor;
    const attDistance = uniforms.attenuationDistance;
    const sampleCount = uniforms.samples;

    const transmissionAccum = vec3(0.0).toVar();
    const runningSeed = float(0.0).toVar();
    const randomCoords = rand(runningSeed);
    runningSeed.addAssign(1.0);

    const thicknessSmear = thicknessVal.mul(
      max(pow(roughnessVal, 0.33), uniforms.anisotropicBlur),
    );

    const distortionAmt = uniforms.distortion;
    const temporalOffset = vec3(
      uniforms.time,
      uniforms.time.negate(),
      uniforms.time.negate(),
    ).mul(uniforms.temporalDistortion);
    const noisePos = position.mul(uniforms.distortionScale).add(temporalOffset);
    const distortionNormal = distortionAmt.mul(
      vec3(
        triNoise3D(noisePos, float(0.2), uniforms.time),
        triNoise3D(noisePos.zxy, float(0.2), uniforms.time),
        triNoise3D(noisePos.yxz, float(0.2), uniforms.time),
      ),
    );

    Loop(
      {
        start: 0,
        end: MAX_TRANSMISSION_SAMPLES,
        type: "float",
        condition: "<",
      },
      ({ i }) => {
        const active = float(i.lessThan(sampleCount));

        const jx = rand(runningSeed.addAssign(1.0)).sub(0.5);
        const jy = rand(runningSeed.addAssign(1.0)).sub(0.5);
        const jz = rand(runningSeed.addAssign(1.0)).sub(0.5);
        const jlen = pow(rand(runningSeed.addAssign(1.0)), 0.33);
        const jitter = normalize(vec3(jx, jy, jz)).mul(jlen);

        const sampleNorm = normalize(
          n
            .add(roughnessVal.mul(roughnessVal).mul(2.0).mul(jitter))
            .add(distortionNormal),
        );

        const sampleOffset = i.add(randomCoords).div(sampleCount);
        const sampleThickness = thicknessVal.add(
          thicknessSmear.mul(sampleOffset),
        );
        // UV smear scaled by anisotropicBlur — readable even when modelScale is small
        const smearUV = vec2(
          uniforms.anisotropicBlur.mul(sampleOffset).mul(0.04),
          uniforms.anisotropicBlur.mul(sampleOffset).mul(-0.02),
        );

        const iorR = iorVal;
        const iorG = iorVal.mul(
          float(1.0).add(uniforms.chromaticAberration.mul(sampleOffset)),
        );
        const iorB = iorVal.mul(
          float(1.0).add(
            uniforms.chromaticAberration.mul(2.0).mul(sampleOffset),
          ),
        );

        const sampleR = refractSample(
          sampleNorm,
          v,
          roughnessVal,
          iorR,
          sampleThickness,
          smearUV,
          position,
          modelMatrix,
          viewMatrix,
          projMatrix,
        ).r;

        const sampleG = refractSample(
          sampleNorm,
          v,
          roughnessVal,
          iorG,
          sampleThickness,
          smearUV,
          position,
          modelMatrix,
          viewMatrix,
          projMatrix,
        ).g;

        const sampleB = refractSample(
          sampleNorm,
          v,
          roughnessVal,
          iorB,
          sampleThickness,
          smearUV,
          position,
          modelMatrix,
          viewMatrix,
          projMatrix,
        ).b;

        transmissionAccum.addAssign(
          vec3(sampleR, sampleG, sampleB).mul(active),
        );
      },
    );

    transmissionAccum.divAssign(sampleCount);

    const transmissionRay = getVolumeTransmissionRay(
      n,
      v,
      thicknessVal,
      iorVal,
      modelMatrix,
    );
    const attenuatedColor = diffuse
      .mul(volumeAttenuation(length(transmissionRay), attColor, attDistance))
      .mul(transmissionAccum);

    const dotNV = n.dot(v).clamp();
    const fab = DFGLUT({ dotNV, roughness: roughnessVal });
    const F = specColor.mul(fab.x).add(specF90.mul(fab.y));
    const transmittanceFactor = diffuse.r
      .add(diffuse.g)
      .add(diffuse.b)
      .div(3.0);

    const rgb = F.oneMinus().mul(attenuatedColor);
    return vec4(rgb.x, rgb.y, rgb.z, float(1.0).sub(transmittanceFactor));
  });
}

export function buildTransmissionBackdropNode(backdropTextureNode, uniforms) {
  if (!backdropTextureNode) return null;

  const mtmVolumeRefraction = createMtmVolumeRefraction(
    backdropTextureNode,
    uniforms,
  );

  return mtmVolumeRefraction();
}
