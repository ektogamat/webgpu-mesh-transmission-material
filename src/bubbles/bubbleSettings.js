export const bubbleDefaults = Object.freeze({
  count: 0,
  emitters: [],
  bottomY: 0,
  topY: 4,
  sizeMin: 0.02,
  sizeMax: 0.08,
  speedMin: 0.1,
  speedMax: 0.2,
  spreadMin: 0.08,
  spreadMax: 0.28,
  wobble: 0.5,
  rimPower: 0.05,
  rimAlpha: 0.1,
  baseAlpha: 0.08,
  specIntensity: 0.1,
  lightDir: [0, 8, 0],
});

export const bubbleSettings = { ...bubbleDefaults };

const subscribers = new Set();
let version = 0;

export function getBubbleSettingsVersion() {
  return version;
}

export function subscribeBubbleSettings(callback) {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
}

export function notifyBubbleSettings() {
  version += 1;
  subscribers.forEach((cb) => cb());
}

if (import.meta.env.DEV) {
  globalThis.__bubbleSettings = bubbleSettings;
}
