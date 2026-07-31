export const bubbleDefaults = Object.freeze({
  count: 172,
  // Corners and mid-edges — kept away from the turtle (~0, -1) in the center.
  emitters: [
    [-2.5, -2.4],
    [2.5, -2.4],
    [-2.5, 2.3],
    [2.5, 2.3],
    [-2.6, 1.0],
    [2.6, 1.0],
  ],
  bottomY: -4,
  topY: 4,
  sizeMin: 0.06,
  sizeMax: 0.15,
  speedMin: 0.11,
  speedMax: 0.25,
  spreadMin: 0.89,
  spreadMax: 1.5,
  wobble: 1,
  rimPower: 0.5,
  rimAlpha: 1.5,
  baseAlpha: 0.19,
  specIntensity: 1,
  lightDir: [-5, 20, 9],
});

export const bubbleSettings = { ...bubbleDefaults };

if (import.meta.env.DEV) {
  globalThis.__bubbleSettings = bubbleSettings;
}
