import { glassSettings } from "./glassSettings";
import { bubbleSettings } from "./bubbleSettings";

function blockPointerBubbling(inspector) {
  const el = inspector?.domElement;
  if (!el) return;

  const stop = (event) => event.stopPropagation();

  el.addEventListener("pointerdown", stop);
  el.addEventListener("pointermove", stop);
  el.addEventListener("pointerup", stop);
  el.addEventListener("wheel", stop);
}

export function setupGlassInspector(inspector) {
  if (!inspector?.createParameters) return;

  blockPointerBubbling(inspector);

  const glass = inspector.createParameters("Glass");

  glass.addColor(glassSettings, "color");
  glass.addColor(glassSettings, "bg");
  glass.add(glassSettings, "dispersion", 0, 20, 0.01);
  glass.add(glassSettings, "ior", 1, 2.5, 0.01);
  glass.add(glassSettings, "thickness", 0, 10, 0.1);
  glass.add(glassSettings, "backside");
  glass.add(glassSettings, "backsideThickness", 0, 10, 0.1);
  glass.add(glassSettings, "transmission", 0, 1, 0.01);
  glass.add(glassSettings, "samples", 1, 16, 1);
  glass.add(glassSettings, "anisotropicBlur", 0, 1, 0.01);
  glass.add(glassSettings, "distortion", 0, 1, 0.01);
  glass.add(glassSettings, "distortionScale", 0, 2, 0.01);
  glass.add(glassSettings, "temporalDistortion", 0, 1, 0.01);
  glass.add(glassSettings, "attenuationDistance", 0, 10, 0.01);
  glass.addColor(glassSettings, "attenuationColor");
  glass.add(glassSettings, "envMapIntensity", 0, 12, 0.1);

  const performance = glass.addFolder("Performance");
  performance.add(glassSettings, "backdropResolutionScale", 0.25, 1, 0.05);
  performance.add(glassSettings, "backsideResolutionScale", 0.25, 1, 0.05);
  performance.add(glassSettings, "forceSinglePass");

  const surface = glass.addFolder("Surface");
  surface.add(glassSettings, "roughness", 0, 1, 0.01);
  surface.add(glassSettings, "metalness", 0, 1, 0.01);
  surface.add(glassSettings, "specularIntensity", 0, 2, 0.01);
  surface.addColor(glassSettings, "specularColor");
  surface.add(glassSettings, "anisotropy", 0, 1, 0.01);
  surface.add(glassSettings, "anisotropyRotation", 0, Math.PI * 2, 0.01);

  const clearcoat = glass.addFolder("Clearcoat");
  clearcoat.add(glassSettings, "clearcoat", 0, 1, 0.01);
  clearcoat.add(glassSettings, "clearcoatRoughness", 0, 1, 0.01);

  const iridescence = glass.addFolder("Iridescence");
  iridescence.add(glassSettings, "iridescence", 0, 1, 0.01);
  iridescence.add(glassSettings, "iridescenceIOR", 1, 2.5, 0.01);
  iridescence.add(glassSettings, "iridescenceThicknessMin", 0, 1000, 1);
  iridescence.add(glassSettings, "iridescenceThicknessMax", 0, 1000, 1);

  const sheen = glass.addFolder("Sheen");
  sheen.add(glassSettings, "sheen", 0, 1, 0.01);
  sheen.add(glassSettings, "sheenRoughness", 0, 1, 0.01);
  sheen.addColor(glassSettings, "sheenColor");

  const bubbles = inspector.createParameters("Bubbles");
  bubbles.add(bubbleSettings, "sizeMin", 0.02, 0.3, 0.01);
  bubbles.add(bubbleSettings, "sizeMax", 0.05, 0.5, 0.01);
  bubbles.add(bubbleSettings, "speedMin", 0.05, 0.5, 0.01);
  bubbles.add(bubbleSettings, "speedMax", 0.1, 1, 0.01);
  bubbles.add(bubbleSettings, "spreadMin", 0, 1.5, 0.01);
  bubbles.add(bubbleSettings, "spreadMax", 0, 1.5, 0.01);
  bubbles.add(bubbleSettings, "wobble", 0, 1, 0.01);
  bubbles.add(bubbleSettings, "bottomY", -4, 0, 0.05);
  bubbles.add(bubbleSettings, "topY", 0, 4, 0.05);
  bubbles.add(bubbleSettings, "rimPower", 0.5, 6, 0.1);
  bubbles.add(bubbleSettings, "rimAlpha", 0, 1.5, 0.01);
  bubbles.add(bubbleSettings, "baseAlpha", 0, 0.3, 0.01);
  bubbles.add(bubbleSettings, "specIntensity", 0, 1, 0.01);
}
