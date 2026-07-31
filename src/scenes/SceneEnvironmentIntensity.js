import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import {
  glassSettings,
  subscribeGlassSettings,
} from "../glass/glassSettings";

// Owns scene.environmentIntensity from glass.envMapIntensity.
// Must mount after <Environment />: drei resets intensity to 1 on each layout pass.
export default function SceneEnvironmentIntensity() {
  const { scene } = useThree();

  useLayoutEffect(() => {
    scene.environmentIntensity = glassSettings.envMapIntensity;
  });

  useLayoutEffect(() => {
    return subscribeGlassSettings(() => {
      scene.environmentIntensity = glassSettings.envMapIntensity;
    });
  }, [scene]);

  return null;
}
