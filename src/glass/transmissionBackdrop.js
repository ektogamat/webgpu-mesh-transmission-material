import * as THREE from "three/webgpu";
import { NodeUpdateType } from "three/webgpu";
import { texture } from "three/tsl";
import { glassSettings } from "./glassSettings";

const managers = new WeakMap();
const backdropFillColor = new THREE.Color(glassSettings.bg);

/** Layer used for geometry that should only appear in the transmission backdrop. */
export const TRANSMISSION_BACKDROP_LAYER = 1;

const TARGET_OPTIONS = {
  type: THREE.HalfFloatType,
  minFilter: THREE.LinearMipmapLinearFilter,
  magFilter: THREE.LinearFilter,
  generateMipmaps: true,
};

function getDrawingBufferSize(renderer) {
  const size = new THREE.Vector2();
  renderer.getDrawingBufferSize(size);
  return size;
}

function getScaledDimensions(renderer, scale) {
  const size = getDrawingBufferSize(renderer);
  return {
    width: Math.max(1, Math.round(size.x * scale)),
    height: Math.max(1, Math.round(size.y * scale)),
  };
}

function getBackdropDimensions(renderer) {
  return getScaledDimensions(
    renderer,
    glassSettings.backdropResolutionScale ?? 1,
  );
}

function getCleanDimensions(renderer) {
  const scale = glassSettings.backside
    ? (glassSettings.backsideResolutionScale ?? 0.5)
    : (glassSettings.backdropResolutionScale ?? 1);
  return getScaledDimensions(renderer, scale);
}

function createBackdropTarget(width, height, name) {
  const target = new THREE.RenderTarget(width, height, TARGET_OPTIONS);
  target.texture.name = name;
  return target;
}

function meshUsesGlassMaterial(mesh, materials) {
  if (!mesh.isMesh) return false;

  const meshMaterial = mesh.material;
  if (Array.isArray(meshMaterial)) {
    return meshMaterial.some((entry) => materials.has(entry));
  }

  return materials.has(meshMaterial);
}

class TransmissionBackdropManager {
  constructor(renderer) {
    this.renderer = renderer;
    this.materials = new Set();
    this.scene = null;
    this.camera = null;
    this.cleanTarget = null;
    this.backsideTarget = null;
    this.backdropTextureNode = null;
    this.lastCaptureTick = -1;
  }

  register(material, scene, camera) {
    material.isTransmissionGlassMaterial = true;
    this.materials.add(material);
    this.scene = scene;
    this.camera = camera;
    this.ensureResources();
  }

  unregister(material) {
    this.materials.delete(material);

    if (this.materials.size === 0) {
      this.dispose();
    }
  }

  ensureResources() {
    if (!this.cleanTarget) {
      const { width, height } = getCleanDimensions(this.renderer);
      this.cleanTarget = createBackdropTarget(
        width,
        height,
        "TransmissionBackdropClean",
      );
    }

    if (glassSettings.backside && !this.backsideTarget) {
      const { width, height } = getBackdropDimensions(this.renderer);
      this.backsideTarget = createBackdropTarget(
        width,
        height,
        "TransmissionBackdropBackside",
      );
    }

    if (!this.backsideTarget && this.backdropTextureNode) {
      this.backdropTextureNode.value = this.cleanTarget.texture;
    }

    if (!this.backdropTextureNode) {
      this.backdropTextureNode = texture(
        (this.backsideTarget ?? this.cleanTarget).texture,
      );
      this.backdropTextureNode.updateBeforeType = NodeUpdateType.NONE;
    }
  }

  resizeTargets() {
    const cleanSize = getCleanDimensions(this.renderer);
    if (
      this.cleanTarget &&
      (this.cleanTarget.width !== cleanSize.width ||
        this.cleanTarget.height !== cleanSize.height)
    ) {
      this.cleanTarget.setSize(cleanSize.width, cleanSize.height);
    }

    if (glassSettings.backside) {
      if (!this.backsideTarget) {
        const { width, height } = getBackdropDimensions(this.renderer);
        this.backsideTarget = createBackdropTarget(
          width,
          height,
          "TransmissionBackdropBackside",
        );
        if (this.backdropTextureNode) {
          this.backdropTextureNode.value = this.backsideTarget.texture;
        }
      } else {
        const backsideSize = getBackdropDimensions(this.renderer);
        if (
          this.backsideTarget.width !== backsideSize.width ||
          this.backsideTarget.height !== backsideSize.height
        ) {
          this.backsideTarget.setSize(backsideSize.width, backsideSize.height);
        }
      }
    } else if (this.backsideTarget) {
      this.backsideTarget.dispose();
      this.backsideTarget = null;
      if (this.backdropTextureNode && this.cleanTarget) {
        this.backdropTextureNode.value = this.cleanTarget.texture;
      }
    }
  }

  getTextureNode() {
    this.ensureResources();
    return this.backdropTextureNode;
  }

  getSize() {
    if (!this.cleanTarget) return null;
    return {
      clean: {
        width: this.cleanTarget.width,
        height: this.cleanTarget.height,
      },
      backside: this.backsideTarget
        ? {
            width: this.backsideTarget.width,
            height: this.backsideTarget.height,
          }
        : null,
      backsidePass: glassSettings.backside && this.backsideTarget != null,
    };
  }

  capture(frameTick) {
    if (this.materials.size === 0 || !this.scene || !this.camera) return;
    if (frameTick === this.lastCaptureTick) return;

    this.lastCaptureTick = frameTick;
    this.ensureResources();
    this.resizeTargets();

    const renderer = this.renderer;
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevBackground = this.scene.background;
    const prevToneMapping = renderer.toneMapping;
    const prevToneMappingExposure = renderer.toneMappingExposure;
    const prevLayerMask = this.camera.layers.mask;

    backdropFillColor.set(glassSettings.bg);

    const hiddenMeshes = [];
    this.scene.traverse((object) => {
      if (meshUsesGlassMaterial(object, this.materials) && object.visible) {
        hiddenMeshes.push(object);
        object.visible = false;
      }
    });

    try {
      this.scene.background = backdropFillColor;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1;

      // Pass 1: scene without glass -> cleanTarget
      this.camera.layers.enable(TRANSMISSION_BACKDROP_LAYER);
      renderer.setRenderTarget(this.cleanTarget);
      renderer.autoClear = true;
      renderer.render(this.scene, this.camera);

      for (const mesh of hiddenMeshes) {
        mesh.visible = true;
      }

      if (glassSettings.backside && this.backsideTarget) {
        // Pass 2: back faces refract cleanTarget -> backsideTarget
        this.backdropTextureNode.value = this.cleanTarget.texture;

        const materialStates = [];
        for (const material of this.materials) {
          const uniforms = material.transmissionUniforms;
          materialStates.push({
            material,
            thickness: uniforms?.thickness?.value ?? glassSettings.thickness,
          });
          material.side = THREE.BackSide;
          if (uniforms?.thickness) {
            uniforms.thickness.value = glassSettings.backsideThickness;
          }
        }

        renderer.setRenderTarget(this.backsideTarget);
        renderer.autoClear = true;
        renderer.render(this.scene, this.camera);

        for (const { material, thickness } of materialStates) {
          material.side = THREE.FrontSide;
          const uniforms = material.transmissionUniforms;
          if (uniforms?.thickness) {
            uniforms.thickness.value = thickness;
          }
        }

        this.backdropTextureNode.value = this.backsideTarget.texture;
      } else {
        this.backdropTextureNode.value = this.cleanTarget.texture;
      }
    } finally {
      this.camera.layers.mask = prevLayerMask;

      for (const mesh of hiddenMeshes) {
        mesh.visible = true;
      }

      this.scene.background = prevBackground;
      renderer.toneMapping = prevToneMapping;
      renderer.toneMappingExposure = prevToneMappingExposure;
      renderer.setRenderTarget(prevTarget);
      renderer.autoClear = prevAutoClear;
    }
  }

  dispose() {
    this.cleanTarget?.dispose();
    this.backsideTarget?.dispose();
    this.cleanTarget = null;
    this.backsideTarget = null;
    this.backdropTextureNode = null;
    managers.delete(this.renderer);
  }
}

function getManager(renderer) {
  let manager = managers.get(renderer);
  if (!manager) {
    manager = new TransmissionBackdropManager(renderer);
    managers.set(renderer, manager);
  }
  return manager;
}

export function registerTransmissionGlassMaterial(material, scene, camera, renderer) {
  getManager(renderer).register(material, scene, camera);
}

export function unregisterTransmissionGlassMaterial(material, renderer) {
  managers.get(renderer)?.unregister(material);
}

export function captureTransmissionBackdrop(renderer, scene, camera, frameTick) {
  const manager = managers.get(renderer);
  if (!manager) return;
  manager.scene = scene;
  manager.camera = camera;
  manager.capture(frameTick);
}

export function getTransmissionBackdropTextureNode(renderer) {
  return getManager(renderer).getTextureNode();
}

export function getTransmissionBackdropSize(renderer) {
  return managers.get(renderer)?.getSize() ?? null;
}

export function setTransmissionBackdropColor(hex) {
  backdropFillColor.set(hex);
}
