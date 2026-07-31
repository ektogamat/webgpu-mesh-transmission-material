import { bubbleSettings } from "../bubbles/bubbleSettings";

function blockPointerBubbling(inspector) {
  const el = inspector?.domElement;
  if (!el) return;

  const stop = (event) => event.stopPropagation();

  el.addEventListener("pointerdown", stop);
  el.addEventListener("pointermove", stop);
  el.addEventListener("pointerup", stop);
  el.addEventListener("wheel", stop);
}

export function setupBubbleInspector(inspector) {
  if (!inspector?.createParameters) return;

  blockPointerBubbling(inspector);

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
