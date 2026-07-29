import { BackSide } from "three/webgpu";
import {
  Fn,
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
  pow,
  exp,
  mix,
  max,
  select,
  div,
  If,
  and,
  smoothstep,
  screenSize,
  screenUV,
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
  dispersion,
  linearDepth,
  viewportDepthTexture,
  viewportMipTexture,
  viewportOpaqueMipTexture,
} from "three/tsl";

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

const viewportBackSideTexture = viewportMipTexture();
const viewportFrontSideTexture = viewportOpaqueMipTexture();

const projectRefractedUV = Fn(
  ([n, v, thicknessVal, iorVal, position, modelMatrix, viewMatrix, projMatrix]) => {
    const transmissionRay = getVolumeTransmissionRay(
      n,
      v,
      thicknessVal,
      iorVal,
      modelMatrix,
    );
    const refractedRayExit = position.add(transmissionRay);
    const ndcPos = projMatrix.mul(viewMatrix.mul(vec4(refractedRayExit, 1.0)));
    const refractionCoords = vec2(ndcPos.xy.div(ndcPos.w)).toVar();
    refractionCoords.addAssign(1.0);
    refractionCoords.divAssign(2.0);
    refractionCoords.assign(
      vec2(refractionCoords.x, refractionCoords.y.oneMinus()),
    );
    return refractionCoords;
  },
);

function createSampleTransmissionAtUV(uniforms) {
  return Fn(([uv, lod], { material }) => {
    const vTexture =
      material.side === BackSide
        ? viewportBackSideTexture
        : viewportFrontSideTexture;

    const transmissionSample = vTexture.sample(uv);
    const result = transmissionSample.toVar();

    If(
      and(
        uniforms.anisotropicBlur.greaterThan(0.0),
        lod.greaterThan(0.0001),
      ),
      () => {
        result.assign(textureBicubicLevel(transmissionSample, lod));
      },
    );

    return result;
  });
}

function createDirectionalLod(uniforms) {
  return Fn(([baseLod, angleFactor, depthTest]) => {
    const depthGap = max(depthTest, float(0.0));
    const depthFactor = smoothstep(
      float(0.0),
      uniforms.blurDepthFalloff,
      depthGap,
    );
    return baseLod.mul(max(angleFactor, depthFactor));
  });
}

function createComputeTransmissionColor(uniforms, sampleTransmissionAtUV) {
  const directionalLod = createDirectionalLod(uniforms);

  return Fn(
    (
      [
        n,
        v,
        thicknessVal,
        iorVal,
        position,
        modelMatrix,
        viewMatrix,
        projMatrix,
        baseLod,
        angleFactor,
      ],
      { material },
    ) => {
      if (material.side === BackSide) {
        const refractionCoords = projectRefractedUV(
          n,
          v,
          thicknessVal,
          iorVal,
          position,
          modelMatrix,
          viewMatrix,
          projMatrix,
        );

        const depth = linearDepth();
        const depthTest = linearDepth(
          viewportDepthTexture(refractionCoords),
        ).sub(depth);
        const finalUV = depthTest.lessThan(0).select(screenUV, refractionCoords);
        const finalLod = directionalLod(baseLod, angleFactor, depthTest);

        return sampleTransmissionAtUV(finalUV, finalLod).rgb;
      }

      const halfSpread = iorVal.sub(1.0).mul(dispersion.mul(0.025));
      const iorR = iorVal.sub(halfSpread);
      const iorG = iorVal;
      const iorB = iorVal.add(halfSpread);

      const uvR = projectRefractedUV(
        n,
        v,
        thicknessVal,
        iorR,
        position,
        modelMatrix,
        viewMatrix,
        projMatrix,
      );
      const uvG = projectRefractedUV(
        n,
        v,
        thicknessVal,
        iorG,
        position,
        modelMatrix,
        viewMatrix,
        projMatrix,
      );
      const uvB = projectRefractedUV(
        n,
        v,
        thicknessVal,
        iorB,
        position,
        modelMatrix,
        viewMatrix,
        projMatrix,
      );

      const depth = linearDepth();
      const depthTest = linearDepth(viewportDepthTexture(uvG)).sub(depth);
      const useScreenUV = depthTest.lessThan(0);
      const finalUvR = useScreenUV.select(screenUV, uvR);
      const finalUvG = useScreenUV.select(screenUV, uvG);
      const finalUvB = useScreenUV.select(screenUV, uvB);
      const finalLod = directionalLod(baseLod, angleFactor, depthTest);

      const sampleR = sampleTransmissionAtUV(finalUvR, finalLod).r;
      const sampleG = sampleTransmissionAtUV(finalUvG, finalLod).g;
      const sampleB = sampleTransmissionAtUV(finalUvB, finalLod).b;

      return vec3(sampleR, sampleG, sampleB);
    },
  );
}

export function createHybridVolumeRefraction(uniforms) {
  const sampleTransmissionAtUV = createSampleTransmissionAtUV(uniforms);
  const computeTransmissionColor = createComputeTransmissionColor(
    uniforms,
    sampleTransmissionAtUV,
  );

  return Fn(() => {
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

    const sampleNorm = normalWorld.toVar();
    If(uniforms.distortion.greaterThan(0.0), () => {
      const temporalOffset = vec3(
        uniforms.time,
        uniforms.time.negate(),
        uniforms.time.negate(),
      ).mul(uniforms.temporalDistortion);
      const noisePos = position
        .mul(uniforms.distortionScale)
        .add(temporalOffset);
      const distortionNormal = uniforms.distortion.mul(
        vec3(
          triNoise3D(noisePos, float(0.2), uniforms.time),
          triNoise3D(noisePos.zxy, float(0.2), uniforms.time),
          triNoise3D(noisePos.yxz, float(0.2), uniforms.time),
        ),
      );
      sampleNorm.assign(normalize(normalWorld.add(distortionNormal)));
    });

    const dotNV = sampleNorm.dot(v).clamp();
    const angleFactor = pow(
      clamp(dotNV.oneMinus(), 0.0, 1.0),
      uniforms.blurAnglePower,
    );
    const baseLod = pow(clamp(uniforms.anisotropicBlur, 0.0, 1.0), 1.5).mul(
      log2(max(screenSize.x, screenSize.y)).mul(0.75),
    );

    const transmissionAccum = computeTransmissionColor(
      sampleNorm,
      v,
      thicknessVal,
      iorVal,
      position,
      modelMatrix,
      viewMatrix,
      projMatrix,
      baseLod,
      angleFactor,
    );

    const transmissionRay = getVolumeTransmissionRay(
      sampleNorm,
      v,
      thicknessVal,
      iorVal,
      modelMatrix,
    );
    const attenuatedColor = diffuse
      .mul(volumeAttenuation(length(transmissionRay), attColor, attDistance))
      .mul(transmissionAccum);

    const fab = DFGLUT({ dotNV, roughness: roughnessVal });
    const F = specColor.mul(fab.x).add(specF90.mul(fab.y));

    const rgb = F.oneMinus().mul(attenuatedColor);
    return vec4(rgb.x, rgb.y, rgb.z, float(1.0));
  });
}

export function buildTransmissionBackdropNode(uniforms) {
  const hybridVolumeRefraction = createHybridVolumeRefraction(uniforms);
  return hybridVolumeRefraction();
}
