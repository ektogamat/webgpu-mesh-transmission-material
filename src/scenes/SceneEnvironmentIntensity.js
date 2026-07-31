import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import {
  glassSettings,
  subscribeGlassSettings,
} from "../glass/glassSettings";

export default function SceneEnvironmentIntensity() {
  const { scene } = useThree();

  useEffect(() => {
    const apply = () => {
      scene.environmentIntensity = glassSettings.envMapIntensity;
    };

    apply();
    return subscribeGlassSettings(apply);
  }, [scene]);

  return null;
}
