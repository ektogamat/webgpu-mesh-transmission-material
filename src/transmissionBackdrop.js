import * as THREE from "three/webgpu";
import { NodeUpdateType } from "three/webgpu";
import { texture } from "three/tsl";

export const TRANSMISSION_OBJECT_LAYER = 1;

let backdropTarget = null;
let backdropTextureNode = null;
let backdropScene = null;
let backdropCamera = null;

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

  // Layer 0 only — glass meshes live on TRANSMISSION_OBJECT_LAYER
  camera.layers.set(0);

  renderer.setRenderTarget(backdropTarget);
  renderer.autoClear = true;
  renderer.render(backdropScene, camera);

  camera.layers.mask = prevMask;
  renderer.setRenderTarget(prevTarget);
  renderer.autoClear = prevAutoClear;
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
