import * as THREE from "three/webgpu";
import { NodeUpdateType } from "three/webgpu";
import { texture } from "three/tsl";
import { glassSettings } from "./glassSettings";

export const TRANSMISSION_OBJECT_LAYER = 1;

let backdropTarget = null;
let backdropTextureNode = null;
let backdropScene = null;
let backdropCamera = null;
const backdropFillColor = new THREE.Color(glassSettings.bg);

export function setTransmissionBackdropColor(hex) {
  backdropFillColor.set(hex);
}

export function ensureTransmissionBackdrop(scene, camera, renderer) {
  if (!backdropTarget) {
    let width = 1;
    let height = 1;
    if (renderer) {
      const size = new THREE.Vector2();
      renderer.getDrawingBufferSize(size);
      width = Math.max(1, size.x);
      height = Math.max(1, size.y);
    }

    backdropTarget = new THREE.RenderTarget(width, height, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: true,
    });
    backdropTarget.texture.name = "TransmissionBackdrop";

    // Plain texture sample — never auto-re-renders the scene (unlike PassNode)
    backdropTextureNode = texture(backdropTarget.texture);
    backdropTextureNode.updateBeforeType = NodeUpdateType.NONE;
  }

  if (scene) backdropScene = scene;
  if (camera) backdropCamera = camera;

  return { target: backdropTarget, textureNode: backdropTextureNode };
}

export function updateTransmissionBackdrop(renderer) {
  if (!backdropTarget || !backdropScene || !backdropCamera) return;

  const size = new THREE.Vector2();
  renderer.getDrawingBufferSize(size);
  if (
    backdropTarget.width !== size.x ||
    backdropTarget.height !== size.y
  ) {
    backdropTarget.setSize(size.x, size.y);
  }

  const camera = backdropCamera;
  const prevMask = camera.layers.mask;
  const prevTarget = renderer.getRenderTarget();
  const prevAutoClear = renderer.autoClear;
  const prevBackground = backdropScene.background;
  const prevToneMapping = renderer.toneMapping;
  const prevToneMappingExposure = renderer.toneMappingExposure;

  backdropFillColor.set(glassSettings.bg);

  try {
    // Layer 0 only — glass meshes live on TRANSMISSION_OBJECT_LAYER
    camera.layers.set(0);

    // Match MeshTransmissionMaterial: flat fill + linear HDR during FBO capture
    backdropScene.background = backdropFillColor;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1;

    renderer.setRenderTarget(backdropTarget);
    renderer.autoClear = true;
    renderer.render(backdropScene, camera);
  } finally {
    backdropScene.background = prevBackground;
    renderer.toneMapping = prevToneMapping;
    renderer.toneMappingExposure = prevToneMappingExposure;
    camera.layers.mask = prevMask;
    renderer.setRenderTarget(prevTarget);
    renderer.autoClear = prevAutoClear;
  }
}

export function getTransmissionBackdropTextureNode() {
  return backdropTextureNode;
}

export function enableTransmissionObjectLayer(object) {
  object.traverse((child) => {
    child.layers.disable(0);
    child.layers.enable(TRANSMISSION_OBJECT_LAYER);
  });
}

export function enableTransmissionCameraLayer(camera) {
  camera.layers.enable(TRANSMISSION_OBJECT_LAYER);
}
