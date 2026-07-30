import * as THREE from "three/webgpu";
import { NodeUpdateType } from "three/webgpu";
import { texture } from "three/tsl";
import { glassSettings } from "./glassSettings";

const managers = new WeakMap();
const backdropFillColor = new THREE.Color(glassSettings.bg);

function getBackdropDimensions(renderer) {
  const size = new THREE.Vector2();
  renderer.getDrawingBufferSize(size);
  const scale = glassSettings.backdropResolutionScale ?? 1;
  return {
    width: Math.max(1, Math.round(size.x * scale)),
    height: Math.max(1, Math.round(size.y * scale)),
  };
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
    this.backdropTarget = null;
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
    if (this.backdropTarget) return;

    const { width, height } = getBackdropDimensions(this.renderer);

    this.backdropTarget = new THREE.RenderTarget(width, height, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: true,
    });
    this.backdropTarget.texture.name = "TransmissionBackdrop";

    this.backdropTextureNode = texture(this.backdropTarget.texture);
    this.backdropTextureNode.updateBeforeType = NodeUpdateType.NONE;
  }

  getTextureNode() {
    this.ensureResources();
    return this.backdropTextureNode;
  }

  getSize() {
    if (!this.backdropTarget) return null;
    return { width: this.backdropTarget.width, height: this.backdropTarget.height };
  }

  capture(frameTick) {
    if (this.materials.size === 0 || !this.scene || !this.camera) return;
    if (frameTick === this.lastCaptureTick) return;

    this.lastCaptureTick = frameTick;
    this.ensureResources();

    const { width, height } = getBackdropDimensions(this.renderer);
    if (this.backdropTarget.width !== width || this.backdropTarget.height !== height) {
      this.backdropTarget.setSize(width, height);
    }

    const hiddenMeshes = [];
    this.scene.traverse((object) => {
      if (meshUsesGlassMaterial(object, this.materials) && object.visible) {
        hiddenMeshes.push(object);
        object.visible = false;
      }
    });

    const renderer = this.renderer;
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevBackground = this.scene.background;
    const prevToneMapping = renderer.toneMapping;
    const prevToneMappingExposure = renderer.toneMappingExposure;

    backdropFillColor.set(glassSettings.bg);

    try {
      this.scene.background = backdropFillColor;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.toneMappingExposure = 1;

      renderer.setRenderTarget(this.backdropTarget);
      renderer.autoClear = true;
      renderer.render(this.scene, this.camera);
    } finally {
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
    this.backdropTarget?.dispose();
    this.backdropTarget = null;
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
