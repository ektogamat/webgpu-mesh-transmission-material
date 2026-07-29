# WebGPU Transmission Glass Material

A physically-inspired, real-time **glass / transmission material** for [three.js](https://threejs.org/) running on the **WebGPU** renderer, built entirely in **TSL** (Three.js Shading Language) as a `NodeMaterial`.

It reproduces the look of a thick, refractive, dispersive gelatinous solid — volumetric refraction, chromatic dispersion, internal reflection, colored absorption, clearcoat and a view-dependent internal blur — while staying **constant-cost per fragment** and running smoothly even when the object fills the screen.

The reference scene renders the *Gelatinous Cube* model with arrows and a skeleton suspended inside the jelly.

---

## Why this exists

The popular `MeshTransmissionMaterial` from `@react-three/drei` (and the classic `MeshPhysicalMaterial` transmission path) is written against the **WebGL** pipeline: it relies on classic GLSL chunks and an extra `WebGLRenderTarget` that re-renders the scene into an off-screen buffer for every transmissive object. On `WebGPURenderer` that path is not available, and the render-target approach is expensive.

This project rebuilds the effect from scratch on top of WebGPU using three.js **backdrop nodes**, so it:

- runs on `THREE.WebGPURenderer` where the drei material does not,
- needs **no custom render target** and **no second render of the scene**,
- has a **fixed, predictable shader cost** regardless of camera distance.

---

## Quick start

```bash
npm install
npm run dev      # start Vite dev server
npm run build    # production build
npm run preview  # preview the production build
```

Requires a browser with WebGPU enabled.

---

## Using the material

The material is exposed as a small React (R3F) component. Drop it inside any mesh:

```jsx
import GlassMaterial from "./GlassMaterial/GlassMaterial";

<mesh geometry={geometry}>
  <GlassMaterial materialName="MyGlass" />
</mesh>
```

All visual parameters live in a single object, [`src/glassSettings.js`](src/glassSettings.js), and are applied to the material every frame. In development they are also exposed:

- through the three.js **Inspector** panel (see [`src/setupGlassInspector.js`](src/setupGlassInspector.js)),
- on `globalThis.__glassSettings` in the browser console.

So you can tweak IOR, thickness, dispersion, blur, absorption, etc. live and watch the result update immediately.

> Note: the renderer must be a `WebGPURenderer`. See [`src/Canvas.js`](src/Canvas.js) for how it is created, together with the HDRI environment and tone mapping used by the demo.

---

## How it works

The material is a subclass of `MeshPhysicalNodeMaterial` that swaps in a custom lighting model and a custom **transmission backdrop node**. Three pieces work together:

```mermaid
flowchart TD
  A["GlassMaterial.js<br/>builds uniforms + material"] --> B["TransmissionPhysicalLightingModel.js<br/>injects backdropNode into the lighting context"]
  A --> C["transmissionNodes.js<br/>TSL: the actual refraction shader"]
  C --> B
```

### 1. The power of the backdrop node

Instead of re-rendering the scene into a separate target, the shader reads the framebuffer that three.js already produced, through two native TSL nodes:

- `viewportOpaqueMipTexture()` — the scene's **opaque** pass, captured before transparent objects are drawn, used when shading the **front** faces of the glass.
- `viewportMipTexture()` — the current framebuffer, used when shading the **back** faces so the glass can pick up its own already-rendered back side (this is what gives the internal reflection/refraction).

Both are produced by a single cheap `copyFramebufferToTexture` with an automatically generated mip chain — **no extra scene render, no `RenderTarget` to allocate or resize**. Because three.js renders transmissive materials in an ordered *opaque → backside → frontside* sequence, and because the material's `side` is part of the shader cache key, the back and front passes compile into two specialized shader variants and compose naturally.

This is the single biggest reason the material is fast: the "background" behind the glass is essentially free.

See [`src/GlassMaterial/TransmissionPhysicalLightingModel.js`](src/GlassMaterial/TransmissionPhysicalLightingModel.js), which plugs the custom node into the physical lighting context:

```js
context.backdrop = this.backdropNode;
context.backdropAlpha = transmission;
```

### 2. Constant-cost hybrid refraction

The core shader lives in [`src/GlassMaterial/transmissionNodes.js`](src/GlassMaterial/transmissionNodes.js). For each fragment it:

1. Builds a **volume refraction ray** from the surface normal, view vector, thickness and IOR (`getVolumeTransmissionRay`).
2. Projects the ray's exit point back into screen space to get the refracted UV (`projectRefractedUV`).
3. Samples the backdrop texture at that UV.

The front-facing pass splits the IOR into three slightly different values (R/G/B) to produce **chromatic dispersion** — the rainbow fringing inside the jelly — which costs three samples. The back-facing pass uses a single central sample. That is the whole budget:

| Pass | Color samples | Depth lookups |
|------|---------------|---------------|
| Back side | 1 | 1 |
| Front side (with dispersion) | 3 | 1 (shared across R/G/B) |

This cost does **not** change with camera distance or screen coverage.

### 3. Smooth internal blur (bicubic mip)

The "frosted" softness inside the glass is produced by sampling a higher mip level of the backdrop with **`textureBicubicLevel`** — the same mipped-bicubic reconstruction three.js uses for its own transmission — rather than a single point sample. This keeps the blur smooth instead of showing blocky mip texels, and the blur amount is driven by an explicit LOD, so it never depends on unstable screen-space derivatives.

### 4. View- and depth-aware ("directional") blur

A flat pane seen head-on should stay sharp; the blur should grow at grazing angles and where the refracted content sits far behind the surface. The shader recreates this by modulating the blur LOD with two signals that are **already available for free**:

- **View angle** — `dot(N, V)`, already computed for the Fresnel term.
- **Depth gap** — the distance between the glass surface depth and the scene depth at the refracted UV, already computed for the depth test.

Where both are small (head-on, content glued to the surface) the LOD collapses to zero and the expensive bicubic tap is skipped entirely, which also *saves* performance exactly where blur is not needed. This mirrors the depth-distance idea from three.js's `webgpu_backdrop_area` example, applied to the transmission LOD.

### 5. Artifact-free depth testing

Refracted rays can land on geometry that is actually *in front* of the glass. A hard "fall back to screen UV" test would stamp flat copies of the scene into the glass. Instead the shader computes a continuous **validity** weight (depth tolerance + screen-edge fade) and smoothly blends the refracted UV toward the unrefracted one, so transitions fade instead of popping.

### 6. Physical shading on top

Finally the sampled color is shaded like a real dielectric:

- **Beer–Lambert absorption** (`volumeAttenuation`) tints the transmitted light by distance travelled, using `attenuationColor` / `attenuationDistance`.
- **Fresnel / DFG** (`DFGLUT`) adds the correct view-dependent specular falloff.
- Optional animated **distortion** (`triNoise3D`) perturbs the normal for a wobbling-jelly effect; it is wrapped in a uniform branch so it costs nothing when `distortion === 0`.

---

## How this differs from other approaches

| Technique | Extra scene render | Per-fragment cost | WebGPU | Notes |
|-----------|-------------------|-------------------|--------|-------|
| **This material** | none | constant (1 / 3 taps) | yes | Native backdrop nodes + hybrid sampling |
| drei `MeshTransmissionMaterial` | one `WebGLRenderTarget` per material | variable | no (WebGL only) | GLSL chunks, off-screen buffer |
| Monte-Carlo blur loop | none | high & variable (fixed 16 × 3 taps, always) | yes | Many samples per pixel; fill-rate bound up close |
| Half-res reflection/hash-blur target | one downscaled target | high (40+ taps in a loop) | yes | Relies on a second target for its speed |

Key differences that make this version fast:

- **No second render target and no re-render of the scene** — the backdrop comes from the framebuffer three.js already produced.
- **No dynamic per-pixel loop** — the earlier Monte-Carlo approach ran a fixed 16-iteration × 3-ray loop for *every* fragment, so cost exploded as the glass filled the screen. The hybrid path is a small, fixed number of taps.
- **Blur is a mip LOD**, not a many-tap convolution — one bicubic fetch instead of dozens of samples, and it is skipped entirely where the directional/depth logic says the surface should be sharp.
- **Everything reuses data it already had** — the directional blur and the artifact-free depth test piggyback on the Fresnel dot product and the depth lookup that were computed anyway, adding math (ALU) but **zero** extra texture reads.

---

## Parameter reference

All of the following live in [`src/glassSettings.js`](src/glassSettings.js) and are editable live via the Inspector.

### Refraction & volume
| Parameter | Meaning |
|-----------|---------|
| `ior` | Index of refraction; how strongly the ray bends. |
| `thickness` / `backsideThickness` | Ray travel length for front / back faces. |
| `dispersion` | R/G/B IOR spread — strength of the rainbow fringing. |
| `attenuationColor` / `attenuationDistance` | Beer–Lambert absorption color and falloff distance. |
| `transmission` | Blend between opaque and fully transmissive. |
| `backside` | Enables the double-sided pass (internal reflection). |

### Internal blur
| Parameter | Meaning |
|-----------|---------|
| `anisotropicBlur` (`internalBlur`) | Overall blur strength / target mip. |
| `blurAnglePower` | How quickly blur grows at grazing angles. |
| `blurDepthFalloff` | Depth gap at which blur reaches full strength. |
| `refractionDepthTolerance` | Softness of the depth-test transition (higher = fewer artifacts). |

### Animated distortion
| Parameter | Meaning |
|-----------|---------|
| `distortion` | Amount of animated normal perturbation (0 = disabled, free). |
| `distortionScale` | Spatial frequency of the noise. |
| `temporalDistortion` | Animation speed. |

### Surface & extras
`roughness`, `metalness`, `specularIntensity`, `specularColor`, `clearcoat`, `clearcoatRoughness`, `iridescence*`, `sheen*`, `anisotropy`, plus environment controls (`envMapIntensity`, `backgroundBlurriness`, `backgroundIntensity`, `environmentIntensity`).

---

## Project structure

```
src/
  Canvas.js                    # WebGPURenderer + scene, HDRI env, tone mapping, Inspector
  GelatinousCube.js            # Loads the demo model, applies GlassMaterial to the jelly
  glassSettings.js             # Single source of truth for all material parameters
  setupGlassInspector.js       # Live GUI controls (dev only)
  SceneLighting.js             # Scene lights
  GlassMaterial/
    GlassMaterial.js                     # React component; builds uniforms + NodeMaterial
    TransmissionPhysicalLightingModel.js # Injects the backdrop node into the lighting model
    transmissionNodes.js                 # The TSL refraction/dispersion/blur shader
```

---

## Requirements

- A WebGPU-capable browser.
- three.js r185+ (`three/webgpu`, `three/tsl`), React 19, `@react-three/fiber` 9, `@react-three/drei` 10.

---

## Credits

- *Gelatinous Cube* model by [glenatron](https://sketchfab.com/glenatron), licensed **CC-BY-NC-4.0** ([source](https://sketchfab.com/3d-models/gelatinous-cube-e08385238f4d4b59b012233a9fbdca21)).
- Transmission and bicubic filtering techniques adapted from the native three.js WebGPU nodes and examples.
