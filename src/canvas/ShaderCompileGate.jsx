import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/**
 * Precompiles whenever the active scene key changes. The parent should set
 * frameloop to "never" and paint the overlay BEFORE changing sceneKey, so this
 * work never races the first interactive render.
 */
export default function ShaderCompileGate({ sceneKey, onCompiled }) {
  const { gl, scene, camera, invalidate } = useThree();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // Yield so React can finish attaching newly mounted materials.
      await Promise.resolve();
      if (cancelled) return;

      try {
        await gl.compileAsync(scene, camera);
      } catch (error) {
        console.warn("ShaderCompileGate: compileAsync failed", error);
      }

      if (cancelled) return;

      invalidate();
      onCompiled?.(sceneKey);
    })();

    return () => {
      cancelled = true;
    };
  }, [sceneKey, gl, scene, camera, invalidate, onCompiled]);

  return null;
}
